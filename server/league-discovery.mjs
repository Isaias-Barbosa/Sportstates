/**
 * League/division discovery.
 *
 * The pure normalizers are exported so they can be tested without network
 * access. The async helpers put ESPN, TheSportsDB and 365Scores behind the same
 * candidate shape and probe an ESPN league before anything is written to Neon.
 */

const ESPN_SITE = "https://site.api.espn.com/apis/site/v2/sports";
const ESPN_CORE = "https://site.api.espn.com/apis/v2/sports";
const ESPN_SEARCH = "https://site.web.api.espn.com/apis/search/v2";
const SPORTSDB = "https://www.thesportsdb.com/api/v1/json/123";
const SCORES365 = "https://webws.365scores.com/web/search/";

export const DISCOVERY_PROVIDERS = ["espn", "thesportsdb", "365scores"];

const textKey = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const httpsImage = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
};

export function normalizeEspnLeagueCandidates(raw) {
  const groups = Array.isArray(raw?.results) ? raw.results : [];
  return groups
    .filter((group) => group?.type === "league")
    .flatMap((group) => (Array.isArray(group.contents) ? group.contents : []))
    .filter((entry) => entry?.defaultLeagueSlug && entry?.displayName)
    .map((entry) => ({
      provider: "espn",
      id: String(entry.defaultLeagueSlug),
      name: String(entry.displayName).trim(),
      subtitle: String(entry.subtitle || "").trim(),
      sport: String(entry.sport || "").trim(),
      logo: httpsImage(entry.image?.default || entry.image?.defaultDark || ""),
    }));
}

export function normalizeSportsDbCandidates(raw) {
  const list = Array.isArray(raw?.countries)
    ? raw.countries
    : Array.isArray(raw?.leagues)
      ? raw.leagues
      : [];
  return list
    .filter((entry) => entry?.idLeague && entry?.strLeague)
    .map((entry) => ({
      provider: "thesportsdb",
      id: String(entry.idLeague),
      name: String(entry.strLeague).trim(),
      subtitle: String(entry.strLeagueAlternate || "").trim(),
      sport: String(entry.strSport || "").trim(),
      division: Number.isFinite(Number(entry.intDivision))
        ? Number(entry.intDivision)
        : null,
      country: String(entry.strCountry || "").trim(),
      season: String(entry.strCurrentSeason || "").trim(),
      logo: httpsImage(entry.strBadge || ""),
    }));
}

export function normalize365Candidates(raw) {
  const list = Array.isArray(raw?.competitions) ? raw.competitions : [];
  return list
    .filter((entry) => entry?.id && entry?.name && Number(entry.sportId || 1) === 1)
    .map((entry) => ({
      provider: "365scores",
      id: String(entry.id),
      name: String(entry.name).trim(),
      subtitle: "",
      sport: "soccer",
      slug: String(entry.nameForURL || "").trim(),
      countryId: Number.isFinite(Number(entry.countryId))
        ? Number(entry.countryId)
        : null,
      logo: "",
    }));
}

export function scoreCandidate(query, candidate) {
  const term = textKey(query);
  const name = textKey(candidate.name);
  const subtitle = textKey(candidate.subtitle);
  let score = 0;
  if (term && name === term) score += 100;
  else if (term && name.startsWith(term)) score += 60;
  else if (term && name.includes(term)) score += 30;
  else if (term && subtitle.includes(term)) score += 15;
  if (candidate.provider === "espn") score += 10;
  if (candidate.provider === "365scores") score += 4;
  if (candidate.sport === "soccer") score += 2;
  if (candidate.logo) score += 1;
  return score;
}

export function rankCandidates(query, candidates) {
  return candidates
    .map((candidate) => ({ ...candidate, score: scoreCandidate(query, candidate) }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        String(a.name).localeCompare(String(b.name), "pt-BR"),
    );
}

/**
 * Fuses provider lists. ESPN wins the canonical ID because its slug can be used
 * directly by the scoreboard and standings routes; other providers are kept as
 * confirmations/alternates for the admin to inspect.
 */
export function mergeDiscoveryCandidates(lists) {
  const merged = new Map();
  for (const candidate of lists.flat().filter(Boolean)) {
    const k = `${candidate.sport || ""}|${textKey(candidate.name)}`;
    const current = merged.get(k);
    if (!current) {
      merged.set(k, {
        ...candidate,
        providers: [candidate.provider],
        alternates: [],
      });
      continue;
    }
    current.providers = [
      ...new Set([...(current.providers || [current.provider]), candidate.provider]),
    ];
    if (candidate.provider === "espn" && current.provider !== "espn") {
      current.alternates.push({
        provider: current.provider,
        id: current.id,
        name: current.name,
      });
      Object.assign(current, {
        provider: "espn",
        id: candidate.id,
        name: candidate.name,
        subtitle: candidate.subtitle || current.subtitle,
        sport: candidate.sport || current.sport,
        logo: candidate.logo || current.logo,
        slug: candidate.id,
      });
    } else if (candidate.provider !== "espn" || current.provider !== "espn") {
      current.alternates.push({
        provider: candidate.provider,
        id: candidate.id,
        name: candidate.name,
      });
    }
  }
  return [...merged.values()];
}

export function probeUrls({ sport, slug, season }) {
  const safeSport = encodeURIComponent(sport);
  const safeSlug = encodeURIComponent(slug);
  return {
    teams: `${ESPN_SITE}/${safeSport}/${safeSlug}/teams?limit=1000&lang=pt&region=br`,
    fixtures: `${ESPN_SITE}/${safeSport}/${safeSlug}/scoreboard?dates=${encodeURIComponent(season)}&limit=1000&lang=pt&region=br`,
    standings: `${ESPN_CORE}/${safeSport}/${safeSlug}/standings?season=${encodeURIComponent(season)}&lang=pt&region=br`,
  };
}

const firstLeague = (raw) =>
  raw?.sports?.[0]?.leagues?.[0] || raw?.leagues?.[0] || null;

export function normalizeEspnProbe({ teams, fixtures, standings } = {}) {
  const league = firstLeague(teams) || firstLeague(fixtures);
  const teamList = Array.isArray(league?.teams)
    ? league.teams.map((entry) => entry?.team || entry).filter(Boolean)
    : [];
  const events = Array.isArray(fixtures?.events) ? fixtures.events : [];
  const rows = [];
  const walk = (node) => {
    if (Array.isArray(node?.standings?.entries))
      rows.push(...node.standings.entries);
    for (const child of node?.children || []) walk(child);
  };
  walk(standings);
  return {
    name: league?.name || league?.displayName || "",
    slug: league?.slug || "",
    teams: teamList.length,
    fixtures: events.length,
    standings: rows.length,
    teamSample: teamList
      .slice(0, 8)
      .map((team) => String(team.displayName || team.name || team.shortDisplayName || "").trim())
      .filter(Boolean),
    available: teamList.length > 0 || events.length > 0,
  };
}

export function validateDivisionName(value, { parentName } = {}) {
  const name = String(value || "").trim().replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 120)
    throw new Error("Informe um nome de divisão com 2 a 120 caracteres.");
  if (parentName && textKey(name) === textKey(parentName))
    throw new Error("O nome da divisão precisa ser diferente do nome da liga-mãe.");
  return name;
}

export function countryForLeague(sport, league) {
  if (sport !== "soccer") return "";
  const prefix = String(league || "").split(".")[0];
  return (
    {
      eng: "England",
      esp: "Spain",
      ita: "Italy",
      ger: "Germany",
      fra: "France",
      por: "Portugal",
      bra: "Brazil",
      arg: "Argentina",
      usa: "United States",
      mex: "Mexico",
      ned: "Netherlands",
      tur: "Turkey",
      ksa: "Saudi Arabia",
      jpn: "Japan",
      kor: "South Korea",
      aus: "Australia",
      sco: "Scotland",
      rus: "Russia",
    }[prefix] || ""
  );
}

const defaultLoadJson = async (url) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
};

const clock = () =>
  typeof performance !== "undefined" && typeof performance.now === "function"
    ? performance.now()
    : Date.now();
const elapsed = (started) => Math.max(0, Math.round(clock() - started));
const httpStatus = (error) => {
  const match = /HTTP\s+(\d{3})/i.exec(String(error?.message || ""));
  return match ? Number(match[1]) : null;
};

/** Loads a single ESPN endpoint while recording latency and status. */
async function timedEndpoint(endpoint, url, loadJson) {
  const started = clock();
  try {
    const value = await loadJson(url);
    return { endpoint, ok: true, ms: elapsed(started), value };
  } catch (error) {
    return {
      endpoint,
      ok: false,
      ms: elapsed(started),
      status: httpStatus(error),
      error: String(error?.message || "Falha na consulta").slice(0, 160),
    };
  }
}

export async function discoverLeagueCandidates({
  query,
  sport = "soccer",
  country = "",
  season = new Date().getUTCFullYear(),
  loadJson = defaultLoadJson,
} = {}) {
  const term = String(query || "").trim();
  if (term.length < 2) throw new Error("Informe ao menos 2 caracteres para buscar.");
  const sources = [];
  const run = async (provider, url, normalize) => {
    const started = clock();
    try {
      const raw = await loadJson(url);
      const candidates = normalize(raw).filter(
        (candidate) => !sport || !candidate.sport || candidate.sport === sport,
      );
      sources.push({
        provider,
        ok: true,
        count: candidates.length,
        ms: elapsed(started),
        endpoint: "search",
      });
      return candidates;
    } catch (error) {
      sources.push({
        provider,
        ok: false,
        count: 0,
        ms: elapsed(started),
        endpoint: "search",
        status: httpStatus(error),
        error: String(error?.message || "Falha na consulta").slice(0, 160),
      });
      return [];
    }
  };
  const espnUrl = new URL(ESPN_SEARCH);
  espnUrl.search = new URLSearchParams({ query: term, limit: "20" }).toString();
  const jobs = [
    run("espn", espnUrl.toString(), normalizeEspnLeagueCandidates),
    run(
      "365scores",
      `${SCORES365}?query=${encodeURIComponent(term)}&sports=1&langId=31&appTypeId=5`,
      normalize365Candidates,
    ),
  ];
  if (country)
    jobs.push(
      run(
        "thesportsdb",
        `${SPORTSDB}/search_all_leagues.php?c=${encodeURIComponent(country)}&s=${encodeURIComponent(
          sport === "soccer" ? "Soccer" : sport,
        )}`,
        normalizeSportsDbCandidates,
      ),
    );
  const lists = await Promise.all(jobs);
  const results = rankCandidates(term, mergeDiscoveryCandidates(lists)).slice(0, 30);
  return {
    query: term,
    sport,
    country: country || null,
    season,
    sources,
    results,
  };
}

export async function probeEspnLeague({
  sport,
  slug,
  season = new Date().getUTCFullYear(),
  loadJson = defaultLoadJson,
} = {}) {
  if (!sport || !/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(String(slug || "")))
    throw new Error("Liga inválida para consulta.");
  const urls = probeUrls({ sport, slug, season });
  const [teams, fixtures, standings] = await Promise.all([
    timedEndpoint("teams", urls.teams, loadJson),
    timedEndpoint("fixtures", urls.fixtures, loadJson),
    timedEndpoint("standings", urls.standings, loadJson),
  ]);
  const probe = normalizeEspnProbe({
    teams: teams.ok ? teams.value : null,
    fixtures: fixtures.ok ? fixtures.value : null,
    standings: standings.ok ? standings.value : null,
  });
  const sources = [teams, fixtures, standings].map(
    ({ endpoint, ok, ms, status, error }) => ({
      provider: "espn",
      endpoint,
      ok,
      ms,
      ...(status ? { status } : {}),
      ...(error ? { error } : {}),
    }),
  );
  const warnings = [teams, fixtures, standings]
    .filter((result) => !result.ok)
    .map(({ endpoint }) => `Não foi possível consultar ${endpoint} no ESPN.`);
  return { ...probe, warnings, sources, season, sport, slug };
}

/** Returns the team list from the ESPN teams endpoint with logos. */
export async function fetchEspnLeagueTeams({
  sport,
  slug,
  season = new Date().getUTCFullYear(),
  loadJson = defaultLoadJson,
} = {}) {
  if (!sport || !/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(String(slug || "")))
    throw new Error("Liga inválida para importar times.");
  const raw = await loadJson(probeUrls({ sport, slug, season }).teams);
  const league = firstLeague(raw);
  return (Array.isArray(league?.teams) ? league.teams : [])
    .map((entry) => entry?.team || entry)
    .filter(Boolean)
    .map((team) => ({
      id: String(team.id || "").trim(),
      name: String(
        team.displayName || team.name || team.shortDisplayName || "",
      ).trim(),
      abbreviation: String(team.abbreviation || "").trim(),
      logo: httpsImage(
        team.logos?.find((logo) => /default/i.test(logo?.rel || ""))?.href ||
          team.logos?.[0]?.href ||
          team.logo ||
          "",
      ),
    }))
    .filter((team) => team.id && team.name);
}

export function buildDivisionDiscovery({ candidate, probe, season } = {}) {
  if (!candidate) throw new Error("Escolha uma liga encontrada na busca.");
  return {
    provider: candidate.provider || "espn",
    providerId: candidate.id || "",
    slug: candidate.provider === "espn" ? candidate.id : candidate.slug || "",
    sport: candidate.sport || probe?.sport || "soccer",
    name: candidate.name || "",
    subtitle: candidate.subtitle || "",
    logo: candidate.logo || "",
    season: Number(season) || new Date().getUTCFullYear(),
    teams: Number(probe?.teams) || 0,
    fixtures: Number(probe?.fixtures) || 0,
    standings: Number(probe?.standings) || 0,
    teamSample: Array.isArray(probe?.teamSample) ? probe.teamSample.slice(0, 8) : [],
    available: Boolean(probe?.available),
    sources: Array.isArray(probe?.sources) ? probe.sources.slice(0, 12) : [],
    confirmedAt: new Date().toISOString(),
  };
}
