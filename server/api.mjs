import { providers, defaultLeagueSources, listLeagueRoutes, validateLeagueRoutes, saveLeagueRoutes, preferredLeagueData, externalMatch, checkLeagueProvider } from "./league-providers.mjs";
import { defaultAppearance, studioSetting, saveStudioSetting, validateAppearance, validateSources, readCustomSource, validatePlayerEdit, withPlayerEdit, searchEspnPlayers, espnPlayer, sourceRequest } from "./admin-studio.mjs";
import { isNationalCompetition, nationalEvents, nationalMatchDetail, nationalMonthlyGames, nationalPlayer, nationalSnapshotAt, nationalStandings, nationalTeamCompetitions } from "./national-football.mjs";
import { isIntercontinentalCup, intercontinentalGames, intercontinentalDetail, intercontinentalStandings, intercontinentalHeadToHead } from "./intercontinental-cup.mjs";
import { isClubWorldWomen, clubWorldWomenGames, clubWorldWomenDetail, clubWorldWomenStandings, clubWorldWomenSnapshotAt } from "./club-world-volleyball.mjs";
import { getProviderSettings, runtimeProviderSettings, saveProviderSettings, validateProviderSettings } from "./provider-settings.mjs";
import { pushConfig, pushCronAuthorized, validatePushDevice, savePushDevice, removePushDevice, testPushDevice, runPushMonitor } from "./web-push.mjs";
import { publishAnnouncement, validateAnnouncement } from "./web-push.mjs";
import { f1Calendar, f1Result, f1Standings } from "./f1.mjs";
import { leagueStatisticsConfig, leagueRanking } from "./league-statistics.mjs";
import { findGeRoundsForDate, geRoundLoader } from "./ge-date-index.mjs";
import { normalizeGeSerieAFixtures } from "./ge-fixtures.mjs";
import { sameGeTeam } from "./ge-rounds.mjs";
import { resolveSources } from "./source-manager.mjs";
import { nbb365Url, normalizeNbb365Standings, normalizeNbb365Games, normalizeNbb365Summary } from "./365scores.mjs";
import { loadLnbHtml, parseLnbGames, parseLnbStandings } from "./lnb.mjs";
import { listAdminUsers, userListOptions } from "./admin-users.mjs";
import {
  enrichManualBroadcasts,
  listAdminActivity,
  listManualBroadcasts,
  recordAdminActivitySafely,
  removeManualBroadcast,
  saveManualBroadcast,
  listCbfReviews, saveCbfReview, validateCbfReview,
} from "./admin-operations.mjs";
import { userIdentity } from "./user-auth.mjs";
import {
  getPreferences,
  mutatePreferences,
  validatePreferenceAction,
  favoriteTeams,
} from "./user-preferences.mjs";
import { buildDailySummary, summarySports } from "./daily-summary.mjs";
import { tennisInsights } from "./tennis-insights.mjs";
import {
  tableMatches,
  tableDetail,
  tableRankings,
  isWomenTableLeague,
} from "./table-tennis.mjs";
import { volleyballProfiles, volleyballWomenProfiles } from "./volleyball-profiles.mjs";
import {
  tennisMatches,
  tennisDetail,
  atpRankings,
  wtaMatches,
  wtaDetail,
  wtaRankings,
  tennisJSON,
  normalizeTennis,
} from "./tennis.mjs";
import {
  cbvSchedule,
  normalizeVolley,
  volleyDetail,
  volleyStandings,
  volleyLeague,
} from "./volleyball.mjs";
import { enrichPlayerRatings } from "./player-ratings.mjs";
import { validProfileId } from "./team-identity.mjs";
import { fetchTeamCompetitions } from "./team-competitions.mjs";
import { fetchNews } from "./news.mjs";
import {
  readFeatured,
  saveFeatured,
  validKey,
  authorized,
  validateShowcase, showcaseForMatch,
} from "./featured.mjs";
import { matchMedia } from "./match-media.mjs";
import { fetchHeadToHead } from "./head-to-head.mjs";
import { enrichBroadcasts } from "./broadcast-schedule.mjs";
import { applyCbfBroadcasts } from "./cbf-broadcasts.mjs";
import { isCbfLowerDivision, cbfLowerDivisionGames, cbfLowerDivisionTimestamp,
  cbfLowerDivisionDetail, cbfLowerDivisionDetailedMatch, cbfLowerDivisionStandings, cbfLowerDivisionRanking,
  cbfLowerDivisionHeadToHead, cbfLowerDivisionTeamCompetitions } from "./cbf-lower-divisions.mjs";
import { cbfRegisteredPlayer, validPublicPlayerId } from "./cbf-player-register.mjs";
import { enrichPlayerProfile, playerCompetitions, playerLeagues, playerSeason, validPlayerId, readBrazilTeamPlayers, readBrazilPlayer,
  syncBrazilPlayerDay } from "./brazil-players.mjs";
import {
  deleteCuratedPlayer,
  importCuratedPlayer,
  importEspnRoster,
  listCuratedPlayers,
  readCuratedPlayerProfile,
  readCuratedPlayerRow,
  saveCuratedPlayer,
  validCuratedPlayerId,
} from "./players.mjs";
import {
  SPORTS,
  BRAZIL_STATE_LEAGUES,
  SOCCER_REGIONS,
  SOCCER_INTERNATIONAL_GROUPS,
  SOCCER_TEAM_LEAGUES,
  SOCCER_TOURNAMENT_FORMATS,
  SOCCER_DOMESTIC_TOURNAMENTS,
  WOMEN_LEAGUES,
  WOMEN_SOCCER_LEAGUES,
  leagueGender,
  leagueFor,
} from "./catalog.mjs";
import { startedDomesticTournaments } from "./domestic-tournaments.mjs";
import { ECUADOR_CUPS, fetchEcuadorCupStandings } from "./ecuador-cups.mjs";
import { listTeams, teamDetails, saveTeam, getTeam, deleteTeam } from "./teams.mjs";
import { leagueList, leagueOverrides, saveLeague, removeLeague, leagueLogo, primeCustomLeagues, leagueConfig } from "./admin-leagues.mjs";
import {
  buildDivisionDiscovery,
  countryForLeague,
  discoverLeagueCandidates,
  fetchEspnLeagueTeams,
  probeEspnLeague,
  validateDivisionName,
} from "./league-discovery.mjs";
import {
  refreshDivision,
  refreshSavedDivisions,
} from "./division-jobs.mjs";
import { listOtherSports, saveOtherSport, removeOtherSport } from "./other-sports.mjs";
import {
  fetchTeamCatalog,
  normalizeTeamSearch,
  fetchSportsDBSearch,
  normalizeSportsDBSearch,
} from "./team-search.mjs";
import { authBaseUrl, adminAuthorized } from "./admin-auth.mjs";
import { normalizeStandings } from "./standings.mjs";
import { KNOCKOUT_LEAGUES, fetchTournament, normalizeTournament } from "./tournaments.mjs";
import {
  SOCCER_365_COMPETITIONS,
  usesMonthly365Feed,
  SOCCER_365_PRIMARY_COMPETITIONS,
  competitionStandingsUrl,
  fetch365CompetitionGames,
  fetch365DailyGames,
  gameDetailUrl,
  normalize365Game,
  normalize365GameDetail,
  normalize365Knockout,
  normalize365Standings,
  normalize365Summary,
} from "./365scores.mjs";
import {
  enrichBrazilSerieARounds,
  fetchGeBrazilSeasonRounds,
} from "./ge-rounds.mjs";
import { cbfWomenRounds } from "./cbf-women.mjs";
import {
  dayInBrazil,
  validDate,
  normalizeEvent,
  normalizeSummary,
} from "./data.mjs";
import { createCache, clearAllCaches, CACHE_TAG } from "./cache.mjs";
import {
  CACHE_TTL,
  matchTtl,
  scoresTtl,
  leagueGamesTtl,
  teamTtl,
  responseTtl,
} from "./cache-policy.mjs";

import {
  handleLancePermissionRequest,
} from "./lance-permission-api.mjs";
import { handleManualLances } from "./manual-lances.mjs";

const cached = createCache();
const ESPN = "https://site.api.espn.com/apis/site/v2/sports";

export function adminDatabaseErrorMessage(error) {
  const message = error instanceof Error ? error.message : "";
  if (!process.env.DATABASE_URL || message === "Banco Neon não configurado.")
    return "DATABASE_URL não está disponível nesta função. Confira se está configurada para Production no Vercel e faça um novo deploy.";
  if (/permission denied|must be owner|not authorized/i.test(message))
    return "O banco está acessível, mas o usuário de DATABASE_URL não tem permissão para criar ou alterar as tabelas administrativas no schema public.";
  if (
    /password authentication failed|endpoint id is not specified|invalid connection string|ENOTFOUND|ECONNREFUSED|ETIMEDOUT|fetch failed/i.test(
      message,
    )
  )
    return "Não foi possível conectar ao Neon usando DATABASE_URL. Confira se a URL está válida e aponta para o banco e branch corretos no ambiente Production.";
  return "Não foi possível preparar ou gravar no Neon. Confira os logs da função Vercel para identificar o erro sem compartilhar a URL do banco.";
}

async function json(url, headers = {}, timeout = 12000) {
  const response = await fetch(url, {
    cache: "no-store",
    headers: { Accept: "application/json", ...headers },
    signal: AbortSignal.timeout(timeout),
  });
  if (!response.ok) {
    const error = new Error(`Fonte indisponível (HTTP ${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

let geRetryAt = 0;

function cachedGeRound(year, round) {
  return cached(`ge:raw-round:v2:${year}:${round}`, 15 * 60_000, async () => {
    if (Date.now() < geRetryAt) throw new Error("GE temporariamente indisponível.");
    try {
      const games = await geRoundLoader(year, (url) => json(url, {}, 2500))(round);
      if (!Array.isArray(games)) throw new Error("Rodada GE inválida.");
      return games;
    } catch (error) {
      if (error.status !== 404) geRetryAt = Date.now() + 60_000;
      throw error;
    }
  }, 60 * 60_000);
}

function cached365Games(league, date) {
  if (usesMonthly365Feed(league)) return resolveSources({
    key: `dated:games:${league}:${date || dayInBrazil(new Date()).slice(0, 7)}`, cached,
    providers: [{ name: "365Scores", ttl: date?.length === 7 ? 300000 : 30000,
      load: async () => [await fetch365CompetitionGames(league, json, date || dayInBrazil(new Date()).slice(0, 7))] }],
  }).then(result => {
    if (!result.matches.length) throw new Error("Calendário da competição temporariamente indisponível.");
    return { value: result.matches[0], at: result.at, stale: result.stale };
  });
  return cached(
    `365scores:games:${league}`,
    CACHE_TTL.standings,
    () => fetch365CompetitionGames(league, json, date),
    300000,
  );
}

function cached365Detail(id) {
  return cached(
    `365scores:detail:${id}`,
    30000,
    () => json(gameDetailUrl(id)),
    300000,
  );
}

function cached365Daily() {
  return cached(
    "365scores:daily:brazil",
    30000,
    () => fetch365DailyGames(json),
    300000,
  );
}

async function enrich365Broadcasts(matches, games) {
  const gamesById = new Map(games.map((game) => [String(game.id), game]));
  const selected = matches.filter((match) => {
    const game = gamesById.get(match.id);
    return game?.hasTVNetworks || game?.tvNetworks?.length;
  });
  const details = await Promise.allSettled(
    selected.map(async (match) => {
      const result = await cached365Detail(match.id);
      return [match.id, normalize365GameDetail(result.value, match)];
    }),
  );
  const enriched = new Map(
    details
      .filter((result) => result.status === "fulfilled")
      .map((result) => result.value),
  );
  return {
    matches: matches.map((match) => enriched.get(match.id) || match),
    failed: details.some((result) => result.status === "rejected"),
  };
}

async function requestJson(req, limit = 4096) {
  let body = req.body;
  if (body == null) {
    body = "";
    for await (const chunk of req) {
      body += chunk;
      if (Buffer.byteLength(body) > limit)
        throw new Error("Dados muito grandes.");
    }
  }
  if (typeof body === "string") {
    if (Buffer.byteLength(body) > limit)
      throw new Error("Dados muito grandes.");
    body = JSON.parse(body);
  }
  if (!body || typeof body !== "object" || Array.isArray(body))
    throw new Error("Dados inválidos.");
  return body;
}

// O elenco de clube e o perfil de seleção são fontes complementares: o mesmo
// atleta pode ter estatísticas das duas competições e prêmios só na seleção.
function combinePlayerProfiles(clubProfile, nationalProfile) {
  if (!clubProfile) return nationalProfile;
  if (!nationalProfile) return clubProfile;
  const unique = (current, extra, same) => {
    const result = [...(current || [])];
    for (const item of extra || [])
      if (!result.some((existing) => same(existing, item))) result.push(item);
    return result;
  };
  return {
    ...clubProfile,
    nationality: clubProfile.nationality ?? nationalProfile.nationality,
    flag: clubProfile.flag ?? nationalProfile.flag,
    currentClub: clubProfile.currentClub ?? nationalProfile.currentClub ?? null,
    memberships: unique(
      clubProfile.memberships,
      nationalProfile.memberships,
      (a, b) => a.id === b.id && a.season === b.season,
    ),
    competitions: unique(
      clubProfile.competitions,
      nationalProfile.competitions,
      (a, b) =>
        a.league === b.league && (a.season ?? null) === (b.season ?? null),
    ),
    awards: unique(
      clubProfile.awards,
      nationalProfile.awards,
      (a, b) => a.name === b.name,
    ),
  };
}

// O cadastro curado no admin tem prioridade nos campos editoriais (foto,
// biografia, valor de mercado, vínculos), mas nunca apaga as competições e
// prêmios já reunidos pelos elencos importados.
function mergeCuratedProfile(base, curated) {
  if (!curated) return base;
  if (!base) return curated;
  const unique = (primary, extra, same) => {
    const result = [...(primary || [])];
    for (const item of extra || [])
      if (!result.some((existing) => same(existing, item))) result.push(item);
    return result;
  };
  const merged = { ...base, ...curated };
  merged.competitions = unique(curated.competitions, base.competitions, (a, b) =>
    a.league === b.league && (a.season ?? null) === (b.season ?? null),
  );
  merged.memberships = unique(curated.memberships, base.memberships, (a, b) =>
    a.id === b.id && (a.season ?? null) === (b.season ?? null),
  );
  merged.awards = unique(curated.awards, base.awards, (a, b) => a.name === b.name);
  merged.previousClubs = unique(
    curated.previousClubs,
    base.previousClubs,
    (a, b) => a.name === b.name,
  );
  merged.transfers = unique(
    curated.transfers,
    base.transfers,
    (a, b) => a.date === b.date && a.from === b.from && a.to === b.to,
  );
  merged.clubs = unique(curated.clubs, base.clubs, (a, b) => a.id === b.id);
  if (!curated.image) merged.image = base.image ?? null;
  if (!curated.currentClub) merged.currentClub = base.currentClub ?? null;
  if (!curated.nationality) merged.nationality = base.nationality;
  if (!curated.flag) merged.flag = base.flag;
  if (!curated.position) merged.position = base.position;
  if (!curated.fullName) merged.fullName = base.fullName;
  if (!curated.bio) merged.bio = base.bio;
  if (!curated.marketValue) merged.marketValue = base.marketValue ?? null;
  if (!merged.teamHonours?.length) merged.teamHonours = base.teamHonours ?? [];
  if (!merged.registrations?.length)
    merged.registrations = base.registrations ?? [];
  return merged;
}

export async function scoreboard(date, sport = "all") {
  if (sport !== "all" && !SPORTS.some((s) => s.id === sport))
    throw Error("Esporte inválido.");
  const selectedSports = SPORTS.filter(
    (s) => sport === "all" || s.id === sport,
  );
  if (!selectedSports.some((s) => s.leagues.length)) {
    const sources = selectedSports.map((selected) => ({
      sport: selected.id,
      competition: selected.name,
      provider: selected.id === "judo" ? "Fonte não integrada" : "Sem provedor",
      state: "unavailable",
      fetchedAt: null,
      warning: "Ainda não há fonte de placares integrada para este esporte.",
    }));
    return {
      matches: [],
      sports: selectedSports.map(({ leagues, ...s }) => ({
        ...s,
        competitions: [],
      })),
      date,
      source: "Catálogo Sportstates · sem fonte de placares",
      fetchedAt: new Date().toISOString(),
      stale: false,
      warnings: [
        "Judô está no catálogo, mas ainda não há fonte de placares integrada.",
      ],
      sources,
    };
  }
  // BRT day crosses two UTC dates. Fetch separately to avoid upstream range regressions.
  const next = new Date(`${date}T12:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  const dates = [date, next.toISOString().slice(0, 10)];
  const leaguePriorities = selectedSports.some(item => item.id === "soccer")
    ? await studioSetting("league-providers", {}).catch(() => ({})) : {};
  let customBySport = new Map();
  try {
    const saved = await leagueOverrides();
    for (const row of saved) {
      if (sport !== "all" && row.sport !== sport) continue;
      const list = customBySport.get(row.sport) || [];
      list.push(row);
      customBySport.set(row.sport, list);
    }
  } catch {
    customBySport = new Map();
  }
  const jobs = selectedSports.flatMap((s) => {
    const native = s.leagues.map(([league, name]) => [league, name]);
    const nativeIds = new Set(native.map(([id]) => id));
    const extra = (customBySport.get(s.id) || [])
      .filter((row) => !nativeIds.has(row.id))
      .map((row) => [row.id, row.name]);
    return [...native, ...extra].map(async ([league, name]) => {
      if (s.id === "soccer" && isIntercontinentalCup(league)) {
        try {
          const ic = await intercontinentalGames({ date });
          return {
            matches: ic.matches,
            failed: false,
            stale: ic.stale,
            sport: s.id,
            league,
            name,
            provider: "ESPN / FIFA",
            at: ic.at,
          };
        } catch {
          return {
            matches: [],
            failed: true,
            stale: false,
            sport: s.id,
            league,
            name,
            provider: "ESPN / FIFA",
            at: Date.now(),
          };
        }
      }
      if (s.id === "volleyball" && isClubWorldWomen(league))
        return {
          matches: clubWorldWomenGames({ date }),
          failed: false,
          stale: false,
          sport: s.id,
          league,
          name,
          provider: "Volleyball World · calendário local",
          at: Date.parse(clubWorldWomenSnapshotAt),
        };
      if (leaguePriorities[s.id + "/" + league]?.entries?.some(entry => entry.games)) {
        const priority = await preferredLeagueData({ sport: s.id, league, name }, "games", date.slice(0, 7), leaguePriorities);
        const matches = priority?.data.filter(event => dayInBrazil(event.date) === date)
          .map(event => normalizeEvent(event, s.id, league, name));
        if (matches?.length) return { matches, failed: Boolean(priority.warnings.length), stale: priority.stale,
          sport: s.id, league, name, provider: priority.source, at: Date.parse(priority.fetchedAt) };
      }
      if (s.id === "soccer" && league === "fifa.world" && date.startsWith("2026-")) return {
        matches: nationalMonthlyGames(league, date.slice(0, 7)).filter(match => dayInBrazil(match.date) === date),
        failed: false, stale: false, sport: s.id, league, name,
        provider: "ESPN · cadastro local", at: Date.parse(nationalSnapshotAt),
      };
      if (s.id === "soccer" && isCbfLowerDivision(league)) return {
        matches: cbfLowerDivisionGames(league, { date }), failed: !date.startsWith("2026-"),
        stale: false, sport: s.id, league, name, provider: "CBF · temporada 2026",
        at: Date.parse(cbfLowerDivisionTimestamp(league)),
      };
      if (s.id === "soccer" && SOCCER_365_PRIMARY_COMPETITIONS.has(league)) {
        try {
          const today = dayInBrazil(new Date());
          const result =
            date === today && !usesMonthly365Feed(league)
              ? await cached365Daily()
              : await cached365Games(league, date);
          const expectedId = SOCCER_365_COMPETITIONS[league];
          const games =
            date === today && !usesMonthly365Feed(league)
              ? result.value.filter(
                  (game) => Number(game.competitionId) === expectedId,
                )
              : result.value.games;
          const matches = games
            .map((game) => normalize365Game(game, league, name))
            .filter((match) => match && dayInBrazil(match.date) === date);
          const broadcasts = await enrich365Broadcasts(matches, games);
          // These women's competitions exist only on 365Scores; a fall-through
          // to the ESPN branch would issue a request for a slug that cannot exist.
          const only365 = WOMEN_LEAGUES.has(league);
          if (matches.length || usesMonthly365Feed(league) || only365) return {
            matches: broadcasts.matches.map((match) => ({
              ...match,
              liveUnverified: match.state === "live" && result.stale,
            })),
            failed:
              broadcasts.failed || ((date !== today || usesMonthly365Feed(league)) && result.value.partial),
            stale: result.stale,
            sport: s.id,
            league,
            name,
            provider: "365Scores",
            at: result.at,
          };
        } catch (error) {
          console.error(`Falha ao consultar 365Scores para ${name}:`, error);
          if (usesMonthly365Feed(league)) return { matches: [], failed: true, stale: false, sport: s.id, league, name, provider: "365Scores", at: Date.now() };
          // The ESPN branch below remains available after an upstream failure.
        }
      }
      // NBB has a dedicated feed. Share provider responses, retry alternate
      // routes only on empty/error, and cool down failing upstream endpoints.
      if (s.id === "basketball" && league === "nbb" && date === dayInBrazil(new Date())) {
        const result = await resolveSources({
          key: `scores:nbb:${date}`,
          cached,
          providers: ["games", "games/fixtures", "games/results"].map((kind) => ({
            name: `365Scores/${kind}`,
            ttl: 60000,
            load: async () => {
              const raw = await json(nbb365Url(kind));
              if (!Array.isArray(raw?.games)) throw new Error("Calendário NBB inválido");
              return raw.games.filter((game) =>
                Number(game.competitionId) === 5787 &&
                dayInBrazil(game.startTime || "") === date
              ).map((game) => normalize365Game(game, league, name))
                .filter(Boolean).map((match) => ({ ...match, sport: "basketball" }));
            },
          })),
        });
        if (result.matches.length) return {
          matches: result.matches, failed: result.warnings.length > 0,
          stale: result.stale, sport: s.id, league, name,
          provider: result.provider, at: result.at,
        };
        // ESPN remains the final independent source.
      }
      const parts = await Promise.allSettled(
        dates.map((d) =>
          s.id === "table-tennis"
            ? tableMatches(d, league)
            : s.id === "tennis"
              ? league === "wta" ? wtaMatches(d) : tennisMatches(d)
              : s.id === "volleyball"
                ? cbvSchedule(league).then((r) => ({
                    ...r,
                    value: r.value.map((m) => normalizeVolley(m, league)),
                  }))
                : cached(
                    `scores:fresh-v2:${s.id}/${league}/${d}`,
                    (matches) => scoresTtl(matches, d, dayInBrazil(new Date())),
                    async () => {
                      const raw = await json(
                        `${ESPN}/${s.id}/${league}/scoreboard?dates=${d.replaceAll("-", "")}&limit=1000&lang=pt&region=br`,
                      );
                      if (!Array.isArray(raw.events))
                        throw new Error("Resposta de placares inválida.");
                      return raw.events
                        .map((e) => normalizeEvent(e, s.id, league, name))
                        .filter(Boolean);
                    },
                    30000,
                  ),
        ),
      );
      const good = parts
        .filter((p) => p.status === "fulfilled")
        .map((p) => p.value);
      let geRecovered = false;
      const hasEspnData = good.length > 0;
      if (s.id === "soccer" && league === "bra.1" &&
          parts.some((part) => part.status === "rejected") &&
          (await runtimeProviderSettings()).geFallback) {
        const year = Number(date.slice(0, 4));
        const existing = good.flatMap((result) => result.value)
          .filter((match) => dayInBrazil(match.date) === date);
        const rounds = new Set(existing.map((match) => Number(match.round))
          .filter((round) => Number.isInteger(round) && round >= 1 && round <= 38));
        try {
          if (!rounds.size) {
            const index = await cached(
              `ge:date-index:v2:${date}`,
              (value) => value.length ? 15 * 60_000 : 60_000,
              () => findGeRoundsForDate(year, date, async (round) =>
                (await cachedGeRound(year, round)).value),
            );
            for (const round of index.value) rounds.add(round);
          }
          for (const round of rounds) {
            const ge = await cachedGeRound(year, round);
            const extra = normalizeGeSerieAFixtures(ge.value, { year, round, date })
              .filter((match) => {
                if (existing.some((other) =>
                  sameGeTeam(other.home, match.home) && sameGeTeam(other.away, match.away)))
                  return false;
                existing.push(match);
                return true;
              });
            if (extra.length) {
              good.push({ ...ge, value: extra });
              geRecovered = true;
            }
          }
        } catch (error) {
          console.warn("GE fallback indisponível:", error.message);
        }
      }
      if (!good.length && s.id === "soccer" && isNationalCompetition(league) && date.startsWith("2026-")) {
        const matches = nationalMonthlyGames(league, date.slice(0, 7))
          .filter(match => dayInBrazil(match.date) === date);
        return {
          matches, failed: true, stale: true, sport: s.id, league, name,
          provider: "ESPN · cadastro local", at: Date.parse(nationalSnapshotAt),
        };
      }
      return {
        matches: good
          .flatMap((r) =>
            r.value.map((m) => ({
              ...m,
              liveUnverified: m.state === "live" && r.stale,
            })),
          )
          .filter((e) => dayInBrazil(e.date) === date),
        failed: parts.some((p) => p.status === "rejected"),
        stale: good.some((r) => r.stale),
        sport: s.id,
        league,
        name,
        provider:
          s.id === "tennis"
            ? league === "wta" ? "WTA" : "ATP"
            : s.id === "table-tennis"
              ? "ITTF / WTT"
              : s.id === "volleyball"
                ? "CBV"
                : geRecovered ? (hasEspnData ? "ESPN / GE" : "GE") : "ESPN",
        at: good.length ? Math.min(...good.map((r) => r.at)) : null,
      };
    });
  });
  const results = await Promise.all(jobs);
  if (results.every((r) => r.at === null))
    throw new Error(
      "Não foi possível consultar os placares. Tente novamente em instantes.",
    );
  const matches = [
    ...new Map(
      results
        .flatMap((r) => r.matches)
        .map((m) => [`${m.sport}:${m.league}:${m.id}`, m]),
    ).values(),
  ].sort((a, b) => a.date.localeCompare(b.date));
  const scheduledBroadcasts = await enrichBroadcasts(matches);
  const manualBroadcasts = await enrichManualBroadcasts(scheduledBroadcasts);
  return {
    matches: manualBroadcasts.matches,
    sports: selectedSports.map(({ leagues, ...s }) => ({
      ...s,
      competitions: leagues.map((l) => l[1]),
    })),
    date,
    source: "ESPN · 365Scores · CBV · World Table Tennis" +
      (results.some((result) => result.provider?.includes("GE")) ? " · GE" : "") +
      (results.some((result) => result.provider?.includes("CBF")) ? " · CBF" : ""),
    fetchedAt: new Date(
      Math.min(...results.filter((r) => r.at).map((r) => r.at)),
    ).toISOString(),
    stale: results.some((r) => r.stale),
    sources: results.map((result) => {
      const state =
        result.at === null
          ? "unavailable"
          : result.failed
            ? "partial"
            : result.stale
              ? "stale"
              : "ok";
      return {
        sport: result.sport,
        league: result.league,
        competition: result.name,
        provider: result.provider,
        state,
        fetchedAt: result.at ? new Date(result.at).toISOString() : null,
        warning:
          state === "unavailable"
            ? "Fonte indisponível."
            : state === "partial"
              ? "Cobertura incompleta."
              : state === "stale"
                ? "Usando dados em cache; a fonte não respondeu."
                : null,
      };
    }),
    warnings: [
      ...results
        .filter((r) => r.failed || r.stale)
        .map(
          (r) =>
            `${r.name}: ${r.failed ? "cobertura incompleta" : "dados em cache; fonte indisponível"}`,
        ),
      ...(manualBroadcasts.warning ? [manualBroadcasts.warning] : []),
    ],
  };
}

// ─── Route handler ────────────────────────────────────────────────────────────
export async function route(url) {
  const q = url.searchParams;
  if (["/api/standings", "/api/league-games", "/api/team-search", "/api/teams", "/api/team", "/api/match", "/api/news", "/api/me/summary"].includes(url.pathname)) {
    await primeCustomLeagues().catch(() => {});
  }
  if (url.pathname === "/api/appearance")
    return [200, await studioSetting("appearance", defaultAppearance).catch(() => defaultAppearance)];
  if (url.pathname === "/api/other-sports") {
    try {
      const result = await cached("other-sports:published", 5 * 60_000, () =>
        listOtherSports({ publishedOnly: true }),
      );
      return [
        200,
        { sports: result.value, fetchedAt: new Date(result.at).toISOString() },
      ];
    } catch (error) {
      if (error?.code === "OTHER_SPORTS_MIGRATION")
        return [200, { sports: [], migrationPending: true }];
      throw error;
    }
  }
  if (url.pathname === "/api/player-search") {
    if ((q.get("q") || "").trim().length < 3 || (q.get("q") || "").length > 80)
      return [400, { error: "Informe um nome ou código de 3 a 80 caracteres." }];
    try { return [200, { players: await searchEspnPlayers(q.get("q")) }]; }
    catch { return [503, { error: "Busca ESPN temporariamente indisponível." }]; }
  }
  if (url.pathname === "/api/custom-content") {
    const target = q.get("target");
    const league = q.get("league");
    if (!["home", "standings"].includes(target)) return [400, { error: "Destino inválido." }];
    const configs = await studioSetting("sources", []).catch(() => []);
    const selected = configs.filter(c => c.enabled && c.target === target && (target === "home" || c.league === league));
    const results = await Promise.allSettled(selected.map(config => readCustomSource(config)));
    return [200, { sections: selected.flatMap((config, i) => {
      const result = results[i];
      return result.status === "fulfilled" ? [{ id: config.id, name: config.name, ...result.value }] : [];
    }), partial: results.some(result => result.status === "rejected"),
    stale: results.some(result => result.status === "fulfilled" && result.value.stale) }];
  }
  if (url.pathname === "/api/featured") {
    const date = q.get("date") || dayInBrazil(new Date());
    if (!validDate(date)) return [400, { error: "Data inválida." }];
    return [200, await readFeatured(date)];
  }
  if (url.pathname === "/api/admin-auth-config") {
    const url = authBaseUrl();
    return url
      ? [200, { url }]
      : [503, { error: "Neon Auth não configurado." }];
  }
  if (url.pathname === "/api/teams") {
    const result = await cached("teams:catalog-v3-cbf", CACHE_TTL.teams, () =>
      listTeams(),
    );
    return [
      200,
      { teams: result.value, fetchedAt: new Date(result.at).toISOString() },
    ];
  }
  if (url.pathname === "/api/team-competitions") {
    const id = q.get("id");
    if (!validProfileId(id)) return [400, { error: "Time inválido." }];
    const lowerDivision = cbfLowerDivisionTeamCompetitions(id);
    if (lowerDivision) return [200, lowerDivision];
    const team = await getTeam(id);
    if (!team) return [404, { error: "Time não encontrado." }];
    if (team.nationalCompetitions?.length) return [200, {
      teamId: id, competitions: nationalTeamCompetitions(team), partial: false,
      source: "ESPN · cadastro local", fetchedAt: nationalSnapshotAt, stale: false,
    }];
    if (
      team.sport === "soccer" &&
      WOMEN_SOCCER_LEAGUES.has(team.league) &&
      SOCCER_365_PRIMARY_COMPETITIONS.has(team.league)
    ) {
      const year = Number(dayInBrazil(new Date()).slice(0, 4));
      const config = leagueFor(team.sport, team.league);
      const result = await cached(
        `standings:365scores:${team.league}:${year}`,
        CACHE_TTL.standings,
        async () =>
          normalize365Standings(
            await json(competitionStandingsUrl(team.league)),
            team.league,
            config?.name || team.league,
            year,
          ),
        300000,
      );
      const row = result.value.groups
        .flatMap((group) => group.rows)
        .find((item) => item.id === team.id);
      return [
        200,
        {
          teamId: id,
          competitions: row
            ? [
                {
                  id: team.league,
                  sport: "soccer",
                  name: config?.name || team.league,
                  logo: row.logo,
                  kind: "league",
                  season: String(year),
                  year,
                  active: true,
                  status: "active",
                  rank: Number(row.rank) || null,
                  group: null,
                  points: row.stats.points,
                  played: row.stats.gamesPlayed,
                  phase: "Classificação da competição",
                  phaseContext: null,
                  lastPlayed: null,
                },
              ]
            : [],
          partial: !row,
          fetchedAt: new Date(result.at).toISOString(),
          source: result.value.source,
          stale: result.stale,
        },
      ];
    }
    if (team.sport === "volleyball") {
      const league = team.league === "superliga-women" ? "superliga-women" : "superliga-men";
      const table = await volleyStandings(league);
      const row = table.groups[0].rows.find(
        (r) => r.id === team.id.replace(`volleyball-${league}-`, ""),
      );
      return [
        200,
        {
          teamId: id,
          competitions: row
            ? [
                {
                  id: league,
                  sport: "volleyball",
                  name: volleyLeague(league).name,
                  logo: null,
                  kind: "league",
                  season: "Temporada atual",
                  year: null,
                  active: true,
                  status: "active",
                  rank: Number(row.rank),
                  group: null,
                  points: row.stats.points,
                  played: row.stats.gamesPlayed,
                  phase: "Classificação da competição",
                  phaseContext: null,
                  lastPlayed: null,
                },
              ]
            : [],
          partial: !row,
          fetchedAt: table.fetchedAt,
          source: table.source,
        },
      ];
    }

    if (!leagueFor(team.sport, team.league))
      return [
        200,
        {
          teamId: id,
          competitions: [],
          partial: true,
          fetchedAt: new Date().toISOString(),
          source: "ESPN",
        },
      ];
    const result = await cached(
      `team-competitions:${team.sport}:${team.league}:${id}`,
      CACHE_TTL.standings,
      () => fetchTeamCompetitions(team),
      300000,
    );
    return [200, { ...result.value, stale: result.stale }];
  }
  if (url.pathname === "/api/team-player-stats" || url.pathname === "/api/player") {
    const id = q.get("id");
    const isPlayer = url.pathname === "/api/player";
    const curated =
      isPlayer && validCuratedPlayerId(id)
        ? await readCuratedPlayerProfile(id).catch(() => null)
        : null;
    if (isPlayer && /^espn-\d{1,12}$/.test(id || "")) {
      // O elenco gravado completa o perfil do atleta, mas não pode esconder
      // estatísticas e prêmios que só existem no perfil da seleção.
      const clubProfile = await readBrazilPlayer(id.slice(5)).catch(() => null);
      const profile = mergeCuratedProfile(
        combinePlayerProfiles(clubProfile, nationalPlayer(id)),
        curated,
      );
      const player = await withPlayerEdit(profile, id);
      return player ? [200, player] : [404, { error: "Jogador ainda não cadastrado." }];
    }
    if (isPlayer && validCuratedPlayerId(id) && !curated)
      return [404, { error: "Jogador ainda não cadastrado." }];
    if (isPlayer && curated) {
      const player = await withPlayerEdit(curated, id);
      return [200, player];
    }
    if (!(isPlayer ? validPublicPlayerId(id) : validPlayerId(id)))
      return [400, { error: "Identificador inválido." }];
    const league = q.get("league");
    if (!isPlayer && !Object.hasOwn(playerLeagues, league))
      return [400, { error: "Competição inválida." }];
    try {
      if (isPlayer) {
        const player = await withPlayerEdit(await readBrazilPlayer(id), id);
        return player ? [200, player] : [404, { error: "Jogador ainda não cadastrado." }];
      }
      const season = playerSeason(league);
      return [200, await readBrazilTeamPlayers(league, id, season)];
    } catch (error) {
      if (process.env.VERCEL_ENV === "preview" && error.code === "42P01") {
        const registered = isPlayer ? cbfRegisteredPlayer(id) : null;
        if (registered) return [200, await withPlayerEdit(registered, id)];
        const production = new URL(url.pathname, "https://sportstates.vercel.app");
        production.searchParams.set("id", id);
        if (!isPlayer) production.searchParams.set("league", league);
        try {
          const response = await fetch(production, {
            redirect: "error",
            signal: AbortSignal.timeout(5000),
          });
          if (response.ok || response.status === 404) {
            const body = await response.json();
            return [response.status, response.ok && isPlayer ? await withPlayerEdit(enrichPlayerProfile(body, id), id) : body];
          }
        } catch {
          // The preview remains unavailable if the public endpoint is offline.
        }
      }
      if (isPlayer) {
        const registered = await withPlayerEdit(cbfRegisteredPlayer(id), id);
        if (registered) return [200, registered];
      }
      return [503, { error: "Estatísticas de jogadores temporariamente indisponíveis." }];
    }
  }
  if (url.pathname === "/api/team") {
    const id = q.get("id");
    if (!validProfileId(id)) return [400, { error: "Time inválido." }];
    const result = await cached(
      `${id.startsWith("volleyball-") ? "team:volleyball-roles-v2" : "team:cbf-profiles-v4"}:${id}`,
      teamTtl,
      () => teamDetails(id),
      300000,
    );
    return result.value
      ? [
          200,
          {
            ...result.value,
            stale: result.stale,
            fetchedAt: new Date(result.at).toISOString(),
          },
        ]
      : [404, { error: "Time não encontrado." }];
  }
  if (url.pathname === "/api/competitions") {
    const year = Number(dayInBrazil(new Date()).slice(0, 4));
    const tournamentStatus = await cached(
      `domestic-tournaments:${year}`,
      60 * 60 * 1000,
      () => startedDomesticTournaments(year, new Date(), json),
      60 * 60 * 1000,
    );
    let savedLeagues = [];
    try { savedLeagues = await leagueOverrides(); } catch { /* Catalog remains available if Neon is offline. */ }
    const overrideByKey = new Map(savedLeagues.map((league) => [`${league.sport}:${league.id}`, league]));
    const leagueItems = (sport) => {
      const native = sport.leagues.map(([id,name]) => [id, overrideByKey.get(`${sport.id}:${id}`)?.name || name]);
      const nativeIds = new Set(native.map(([id]) => id));
      return [...native, ...savedLeagues.filter((league) => league.sport === sport.id && !nativeIds.has(league.id)).map((league) => [league.id, league.name])];
    };
    const startedTournaments = new Set(tournamentStatus.value.started);
    const visibleLeagues = new Set(
      SOCCER_DOMESTIC_TOURNAMENTS.filter((id) => startedTournaments.has(id)),
    );
    const visible = (id) =>
      !SOCCER_DOMESTIC_TOURNAMENTS.includes(id) || visibleLeagues.has(id);
    const warnings = tournamentStatus.value.unavailable.map((id) => {
      const name = leagueFor("soccer", id)?.name || id;
      return `Não foi possível confirmar se ${name} já começou; a competição foi ocultada temporariamente.`;
    });
    return [
      200,
      {
        sports: SPORTS.filter((s) => s.id !== "judo").map((s) => ({
          ...s,
          leagues: leagueItems(s)
            .filter(([id]) => s.id !== "soccer" || visible(id))
            .map(([id, name]) => {
              const saved = overrideByKey.get(`${s.id}:${id}`);
              return {
              id,
              name,
              logo: saved?.has_upload
                ? `/api/league-logo?sport=${encodeURIComponent(s.id)}&id=${encodeURIComponent(id)}`
                : saved?.logo_url || `/api/league-logo?sport=${encodeURIComponent(s.id)}&id=${encodeURIComponent(id)}`,
              statistics: leagueStatisticsConfig(s.id, id) || undefined,
              hasKnockout: s.id === "soccer" && KNOCKOUT_LEAGUES.has(id),
              tournamentFormat:
                s.id === "soccer" ? SOCCER_TOURNAMENT_FORMATS[id] : undefined,
              tournamentStarted:
                s.id === "soccer" && startedTournaments.has(id),
              gender: leagueGender(s.id, id),
              provider: ECUADOR_CUPS[id] ? "fef" : undefined,
              tournamentSource: ECUADOR_CUPS[id]?.page,
              teamLeague:
                !["tennis", "table-tennis"].includes(s.id) &&
                (s.id !== "soccer" || SOCCER_TEAM_LEAGUES.has(id) || Boolean(saved?.parent_id)),
              parentId: saved?.parent_id || undefined,
              divisionLevel: saved?.division_level ?? undefined,
            };
            }),
        })),
        soccerRegions: SOCCER_REGIONS.map((region) => ({
          ...region,
          competitions: region.competitions.filter(visible),
        })),
        soccerInternationalGroups: SOCCER_INTERNATIONAL_GROUPS,
        womenLeagues: [...WOMEN_LEAGUES],
        warnings,
        stale: tournamentStatus.stale,
        fetchedAt: new Date(tournamentStatus.at).toISOString(),
      },
    ];
  }
  if (url.pathname === "/api/tennis-insights") {
    const id = q.get("id");
    const women = q.get("gender") === "women" || /^9\d{8,}$/.test(id || "");
    if (!(women ? /^9\d{8,15}$/ : /^\d{9,15}$/).test(id || ""))
      return [400, { error: "Partida de tênis inválida." }];
    const detail = women ? await wtaDetail(id) : await tennisDetail(id);
    return [200, await tennisInsights(detail.match)];
  }
  if (url.pathname === "/api/table-tennis-athletes")
    return [200, await tableRankings(q.get("gender") === "women")];
  if (url.pathname === "/api/tennis-athletes")
    return [200, q.get("gender") === "women" ? await wtaRankings() : await atpRankings()];
  if (url.pathname === "/api/f1-standings") {
    const season = Number(dayInBrazil(new Date()).slice(0, 4));
    const hour = 60 * 60_000;
    const [constructors, drivers] = await Promise.allSettled(
      ["constructor", "driver"].map((category) => cached(
        `f1:standings:v1:${season}:${category}`, hour,
        () => f1Standings(season, category, (url) => json(url, {}, 5000)),
        24 * hour,
      )),
    );
    if (constructors.status === "rejected" && drivers.status === "rejected")
      return [503, { error: "Classificações de Fórmula 1 temporariamente indisponíveis." }];
    const standings = (result) => result.status === "fulfilled"
      ? { ...result.value.value, stale: result.value.stale } : null;
    return [200, {
      season, source: "Jolpica F1", constructors: standings(constructors), drivers: standings(drivers),
    }];
  }
  if (url.pathname === "/api/f1") {
    const season = Number(dayInBrazil(new Date()).slice(0, 4));
    const round = q.get("round");
    if (round !== null && round !== "last" && !/^(?:[1-9]|[12]\d|30)$/.test(round))
      return [400, { error: "Etapa de Fórmula 1 inválida." }];
    const load = (url) => json(url, {}, 5000);
    const hour = 60 * 60_000;
    try {
      const result = await cached(
        `f1:v1:${season}:${round ?? "calendar"}`,
        (value) => value === null ? 60_000 : hour,
        () => round === null ? f1Calendar(season, load) : f1Result(season, round, load),
        24 * hour,
      );
      return [200, {
        season,
        ...(round === null ? { races: result.value } : { result: result.value }),
        stale: result.stale,
        source: "Jolpica F1",
      }];
    } catch {
      return [503, { error: "A fonte de Fórmula 1 está temporariamente indisponível." }];
    }
  }
  if (url.pathname === "/api/league-statistics") {
    const sport = q.get("sport");
    const league = q.get("league");
    const config = leagueStatisticsConfig(sport, league);
    if (!config) return [404, { error: "Estatísticas sem cobertura verificada." }];
    const metric = config.metrics.find(({ id }) => id === q.get("metric"));
    if (!metric) return [400, { error: "Ranking inválido para esta competição." }];
    if (sport === 'soccer' && isCbfLowerDivision(league)) return [200, cbfLowerDivisionRanking(league, metric.id)];
    try {
      return [200, await leagueRanking({
        sport, league, config, metric, cached, loadJson: (url) => json(url, {}, 4000),
      })];
    } catch {
      return [503, { error: "Estatísticas temporariamente indisponíveis." }];
    }
  }
  if (url.pathname === "/api/standings") {
    const config = leagueFor(q.get("sport"), q.get("league"));
    if (!config) return [400, { error: "Competição inválida." }];
    if (config.sport === "soccer" && isIntercontinentalCup(config.league)) {
      if (q.has("season") && q.get("season") !== "2026")
        return [400, { error: "O calendário disponível é da edição de 2026." }];
      try {
        return [200, await intercontinentalStandings()];
      } catch {
        return [503, { error: "Placar do Mundial de Clubes FIFA temporariamente indisponível." }];
      }
    }
    if (config.sport === "volleyball" && isClubWorldWomen(config.league))
      return [200, clubWorldWomenStandings()];
    const requestedProviderSeason = q.get("season");
    if (requestedProviderSeason === null || /^\d{4}$/.test(requestedProviderSeason) && Number(requestedProviderSeason) >= 2000 && Number(requestedProviderSeason) <= 2100) {
      const priority = await preferredLeagueData(config, "standings", requestedProviderSeason);
      if (priority) return [200, { ...config, source: priority.source, stale: priority.stale, fetchedAt: priority.fetchedAt, warnings: priority.warnings, groups: priority.data, rounds: [] }];
    }
    if (config.sport === "soccer" && isCbfLowerDivision(config.league))
      return q.has('season') && q.get('season') !== '2026'
        ? [400,{error:'Classificação da CBF disponível apenas para 2026.'}]
        : [200, cbfLowerDivisionStandings(config.league)];
    if (
      config.sport === "soccer" &&
      SOCCER_365_PRIMARY_COMPETITIONS.has(config.league)
    ) {
      const seasonParam = q.get("season");
      if (
        seasonParam !== null &&
        (!/^\d{4}$/.test(seasonParam) ||
          Number(seasonParam) < 2000 ||
          Number(seasonParam) > 2100)
      )
        return [400, { error: "Temporada inválida." }];
      const year = seasonParam
        ? Number(seasonParam)
        : Number(dayInBrazil(new Date()).slice(0, 4));
      const currentYear = Number(dayInBrazil(new Date()).slice(0, 4));
      if (year !== currentYear)
        return [
          400,
          {
            error:
              "O 365Scores disponibiliza a classificação da temporada atual para esta competição.",
          },
        ];
      const hasKnockout = KNOCKOUT_LEAGUES.has(config.league);
      const [table, tournament] = await Promise.allSettled([
        config.league === 'jpn.league_cup' ? Promise.resolve(null) : cached(
          `standings:365scores:${config.league}:${year}`,
          CACHE_TTL.standings,
          async () =>
            normalize365Standings(
              await json(competitionStandingsUrl(config.league)),
              config.league,
              config.name,
              year,
            ),
          300000,
        ),
        hasKnockout
          ? cached(
              `tournament:365scores:${config.league}:${year}`,
              CACHE_TTL.standings,
              async () => {
                const feed = await cached365Games(config.league);
                return {
                  ...normalize365Knockout(
                    feed.value.games,
                    config.league,
                    config.name,
                  ),
                  partial: feed.value.partial,
                };
              },
              300000,
            )
          : Promise.resolve(null),
      ]);
      const tableResult = table.status === "fulfilled" ? table.value : null;
      const tournamentResult =
        tournament.status === "fulfilled" ? tournament.value : null;
      const tableData = tableResult?.value || null;
      const cupData = tournamentResult?.value || null;
      if (!tableData && !cupData)
        return [
          502,
          {
            error:
              "Não foi possível consultar a classificação no 365Scores. Tente novamente.",
          },
        ];
      const fetched = [table, tournament].filter(
        (result) => result.status === "fulfilled" && result.value?.value,
      );
      const warnings = [];
      if (hasKnockout && !cupData)
        warnings.push("Não foi possível atualizar as fases eliminatórias.");
      if (!tableData && cupData)
        warnings.push(
          "A fonte não disponibilizou tabela de pontos; exibindo as fases eliminatórias.",
        );
      if (cupData?.partial)
        warnings.push("A fonte retornou uma lista parcial de partidas.");
      let rounds = cupData?.rounds || [];
      let currentRound = cupData?.currentRound || null;
      let season = cupData?.season || tableData?.season || null;
      let source = "365Scores · feed público não oficial";
      if (config.league === "bra.feminino") {
        try {
          const cbf = await cbfWomenRounds();
          if (cbf.value.rounds.length) {
            rounds = cbf.value.rounds;
            currentRound = cbf.value.currentRound;
            season = cbf.value.season;
            source = "365Scores · classificação; CBF · quatro fases oficiais";
          }
        } catch {
          warnings.push("Não foi possível atualizar as fases oficiais da CBF.");
        }
      }
      return [
        200,
        {
          ...config,
          provider: config.league === "bra.feminino" && rounds.length ? "cbf" : config.provider,
          groups: tableData?.groups || [],
          rounds,
          season,
          currentRound,
          source,
          warnings,
          fetchedAt: new Date(
            Math.min(...fetched.map((result) => result.value.at)),
          ).toISOString(),
          stale: fetched.some((result) => result.value.stale),
        },
      ];
    }
    const nbbSources = config.sport === "basketball" && config.league === "nbb"
      ? await runtimeProviderSettings()
      : null;
    if (nbbSources?.nbb365) {
      try {
        const result = await cached(
          "standings:365:nbb:v1", CACHE_TTL.standings,
          async () => normalizeNbb365Standings(await json(nbb365Url("standings"))),
          300000,
        );
        return [200, { ...config, groups: result.value, rounds: [],
          stale: result.stale, fetchedAt: new Date(result.at).toISOString(),
          source: "365Scores · NBB", warnings: [] }];
      } catch (error) {
        console.warn("365Scores NBB classificação indisponível:", error.message);
      }
    }
    if (nbbSources?.nbbLnb) {
      try {
        const result = await cached(
          "standings:lnb:nbb:2026-27:v3", CACHE_TTL.standings,
          async () => parseLnbStandings(await loadLnbHtml("/?season=80")),
          300000,
        );
        return [200, { ...config, groups: result.value, rounds: [],
          stale: result.stale, fetchedAt: new Date(result.at).toISOString(),
          source: "LNB · classificação oficial", warnings: [] }];
      } catch {
        // The official page may change markup; retain ESPN as a fallback.
      }
    }
    if (ECUADOR_CUPS[config.league])
      return [200, await fetchEcuadorCupStandings(config.league, json)];
    if (config.sport === "volleyball") return [200, await volleyStandings(config.league)];
    if (["tennis", "table-tennis"].includes(config.sport)) {
      const women =
        config.league === "wta" || isWomenTableLeague(config.league);
      const data =
        config.sport === "table-tennis"
          ? await tableRankings(women)
          : women
            ? await wtaRankings()
            : await atpRankings();
      return [
        200,
        {
          ...config,
          groups: [
            {
              name:
                config.sport === "table-tennis"
                  ? `Ranking mundial ITTF · Simples ${women ? "feminino" : "masculino"}`
                  : women
                    ? "Ranking WTA · Simples feminino"
                    : "Ranking ATP · Simples masculino",
              rows: data.players.map((p) => ({
                id: p.id,
                name: p.name,
                logo: p.flag,
                rank: String(p.rank),
                stats: {
                  points: String(p.points),
                  previous: String(p.previous),
                  age: String(p.age || "—"),
                },
              })),
            },
          ],
          rounds: [],
          fetchedAt: data.fetchedAt,
          stale: data.stale,
          source: data.source,
          warnings: [],
          rankingUpdatedAt: data.updatedAt,
        },
      ];
    }

    if (config.sport === "soccer" && config.league === "fifa.friendly")
      return [200, { ...config, groups: [], rounds: [], source: "Amistosos sem tabela de pontos", warnings: [] }];
    const stateCompetition =
      config.sport === "soccer" && BRAZIL_STATE_LEAGUES.has(config.league);
    const seasonParam = q.get("season");
    if (
      seasonParam !== null &&
      (!/^\d{4}$/.test(seasonParam) ||
        Number(seasonParam) < 2000 ||
        Number(seasonParam) > 2100)
    )
      return [400, { error: "Temporada inválida." }];
    const requestedYear = seasonParam
      ? Number(seasonParam)
      : config.sport === "soccer" && isNationalCompetition(config.league)
        ? 2026
      : stateCompetition
        ? Number(dayInBrazil(new Date()).slice(0, 4))
        : undefined;
    const seasonQuery = requestedYear ? `&season=${requestedYear}` : "";
    const hasKnockout =
      config.sport === "soccer" && KNOCKOUT_LEAGUES.has(config.league);
    const [table, tournament] = await Promise.allSettled([
      config.league === "fifa.world" && requestedYear === 2026
        ? Promise.resolve({ value: nationalStandings(config.league), at: Date.parse(nationalSnapshotAt) })
        : cached(
        `standings:${config.sport}:${config.league}:${requestedYear || "current"}`,
        CACHE_TTL.standings,
        async () => {
          const raw = await json(
            `https://site.api.espn.com/apis/v2/sports/${config.sport}/${config.league}/standings?lang=pt&region=br${seasonQuery}`,
          );
          if (stateCompetition && Number(raw.season?.year) !== requestedYear)
            throw new Error("Temporada indisponível.");
          return normalizeStandings(raw);
        },
        300000,
      ),
      config.league === "fifa.world" && (!requestedYear || requestedYear === 2026)
        ? Promise.resolve({ at: Date.parse(nationalSnapshotAt), value: normalizeTournament(
            { season: { year: 2026, displayName: "Copa do Mundo 2026" } }, nationalEvents(config.league),
          ) })
        : hasKnockout
        ? cached(
            `tournament:${config.league}:${requestedYear || "current"}`,
            CACHE_TTL.standings,
            () => fetchTournament(config.league, json, requestedYear),
            300000,
          )
        : Promise.resolve(null),
    ]);
    const snapshotGroups = requestedYear === 2026 && isNationalCompetition(config.league)
      ? nationalStandings(config.league) : [];
    const tableData = table.status === "fulfilled" ? table.value
      : snapshotGroups.length ? { value: snapshotGroups, stale: true, at: Date.parse(nationalSnapshotAt) } : null;
    const cupData = tournament.status === "fulfilled" ? tournament.value : null;
    if (!tableData && !cupData)
      throw new Error(
        stateCompetition
          ? `Não foi possível consultar este estadual em ${requestedYear}. A fonte pode ainda não ter disponibilizado os dados.`
          : "Não foi possível consultar a competição. Tente novamente.",
      );
    const warnings = [];
    if (hasKnockout && !cupData)
      warnings.push("Não foi possível atualizar as fases eliminatórias.");
    if (cupData?.value.partial)
      warnings.push(
        "A fonte retornou uma lista parcial de jogos desta temporada.",
      );
    if (
      (!tableData || (stateCompetition && !tableData.value.length)) &&
      cupData
    )
      warnings.push(
        `A fonte não disponibilizou a tabela de pontos${requestedYear ? ` de ${requestedYear}` : ""}; exibindo as fases eliminatórias disponíveis.`,
      );
    return [
      200,
      {
        ...config,
        groups: tableData?.value || [],
        rounds: cupData?.value.rounds || [],
        season:
          cupData?.value.season ||
          (requestedYear
            ? { year: requestedYear, name: `${requestedYear} ${config.name}` }
            : null),
        currentRound: cupData?.value.currentRound || null,
        warnings,
        fetchedAt: new Date(
          Math.min(...[tableData, cupData].filter(Boolean).map((r) => r.at)),
        ).toISOString(),
        stale: !!(tableData?.stale || cupData?.stale),
        source: "ESPN · feed público não oficial",
      },
    ];
  }
  if (url.pathname === "/api/news") return [200, await fetchNews()];
  if (url.pathname === "/api/league-games") {
    const config = leagueFor(q.get("sport"), q.get("league"));
    const month = q.get("month") || dayInBrazil(new Date()).slice(0, 7);
    if (!config || !/^(20\d{2})-(0[1-9]|1[0-2])$/.test(month))
      return [400, { error: "Competição ou mês inválido. Use AAAA-MM." }];
    if (config.sport === "soccer" && isIntercontinentalCup(config.league)) {
      if (!month.startsWith("2026-"))
        return [503, { error: "A cobertura disponível é da edição de 2026." }];
      try {
        const ic = await intercontinentalGames({ month });
        return [
          200,
          {
            ...config,
            month,
            matches: ic.matches,
            partial: false,
            stale: ic.stale,
            fetchedAt: new Date(ic.at).toISOString(),
            source: "ESPN / FIFA · Copa Intercontinental 2026",
          },
        ];
      } catch {
        return [503, { error: "Calendário do Mundial de Clubes FIFA temporariamente indisponível." }];
      }
    }
    if (config.sport === "volleyball" && isClubWorldWomen(config.league)) {
      if (!month.startsWith("2026-"))
        return [
          503,
          { error: "A cobertura disponível é da edição de 2026." },
        ];
      return [
        200,
        {
          ...config,
          month,
          matches: clubWorldWomenGames({ month }),
          partial: false,
          stale: false,
          fetchedAt: clubWorldWomenSnapshotAt,
          source:
            "Volleyball World · calendário oficial de 2026 e transmissões verificadas",
        },
      ];
    }
    const priority = await preferredLeagueData(config, "games", month);
    if (priority) {
      const matches = priority.data.map(event => normalizeEvent(event, config.sport, config.league, config.name));
      const { matches: enriched } = await enrichManualBroadcasts(applyCbfBroadcasts(matches));
      return [200, { ...config, month, matches: enriched, source: priority.source, stale: priority.stale,
        partial: Boolean(priority.warnings.length), fetchedAt: priority.fetchedAt, warnings: priority.warnings }];
    }
    if (config.sport === "soccer" && isCbfLowerDivision(config.league)) {
      if (!month.startsWith("2026-")) return [503, { error: "A cobertura da CBF disponível é da temporada 2026." }];
      return [200, { ...config, month, matches: cbfLowerDivisionGames(config.league, { month }),
        partial: false, stale: false, fetchedAt: cbfLowerDivisionTimestamp(config.league),
        source: "CBF · calendário e resultados oficiais de 2026" }];
    }
    if (
      config.sport === "soccer" &&
      SOCCER_365_PRIMARY_COMPETITIONS.has(config.league)
    ) {
      let result;
      try {
        result = await cached(
        `league-games:365scores:${config.league}:${month}`,
        (body) => leagueGamesTtl(body, month, dayInBrazil(new Date())),
        async () => {
          const feed = usesMonthly365Feed(config.league)
            ? (await cached365Games(config.league, month)).value
            : await fetch365CompetitionGames(config.league, json);
          const matches = feed.games
            .map((game) => normalize365Game(game, config.league, config.name))
            .filter(
              (match) => match && dayInBrazil(match.date).startsWith(month),
            );
          const broadcasts = await enrich365Broadcasts(matches, feed.games);
          return {
            matches: broadcasts.matches.sort((a, b) =>
              a.date.localeCompare(b.date),
            ),
            partial: feed.partial || broadcasts.failed,
          };
        },
        300000,
      );
      } catch (error) {
        result = null;
      }
      if (result && (result.value.matches.length || usesMonthly365Feed(config.league))) return [
        200,
        {
          ...config,
          ...result.value,
          month,
          stale: result.stale,
          fetchedAt: new Date(result.at).toISOString(),
          source: "365Scores · feed público não oficial",
          warnings: result.value.matches.length
            ? []
            : [`Nenhuma partida publicada pela 365Scores para ${config.name} em ${month}.`],
        },
      ];
      if (usesMonthly365Feed(config.league)) return [503, { error: "Calendário da competição temporariamente indisponível." }];
      // 365Scores may omit archived fixtures. Fall through to ESPN for a
      // second independent source rather than returning an empty calendar.
    }
    const nbbSources = config.sport === "basketball" && config.league === "nbb"
      ? await runtimeProviderSettings()
      : null;
    if (nbbSources?.nbb365) {
      try {
        const result = await cached(
          `league-games:365:nbb:v1:${month}`,
          (body) => leagueGamesTtl(body, month, dayInBrazil(new Date())),
          async () => {
            const attempts = await Promise.allSettled(
              ["games/results", "games/fixtures", "games"].map(async (kind) => {
                const payload = await json(nbb365Url(kind));
                return normalizeNbb365Games(payload, month).matches;
              }),
            );
            const matches = [...new Map(
              attempts.filter((item) => item.status === "fulfilled")
                .flatMap((item) => item.value)
                .map((match) => [match.id, match]),
            ).values()].sort((a, b) => a.date.localeCompare(b.date));
            if (!matches.length) throw new Error("365Scores não retornou jogos da NBB para o mês.");
            return { matches, partial: attempts.some((item) => item.status === "rejected") };
          },
          300000,
        );
        return [200, { ...config, ...result.value, month,
          stale: result.stale, fetchedAt: new Date(result.at).toISOString(),
          source: "365Scores · NBB" }];
      } catch (error) {
        console.warn("365Scores NBB jogos indisponíveis:", error.message);
      }
    }
    if (nbbSources?.nbbLnb) {
      try {
        const result = await cached(
          `league-games:lnb:nbb:2026-27:v3:${month}`,
          (body) => leagueGamesTtl(body, month, dayInBrazil(new Date())),
          async () => parseLnbGames(await loadLnbHtml("/tabela-de-jogos/"), month),
          300000,
        );
        return [200, { ...config, ...result.value, month,
          stale: result.stale, fetchedAt: new Date(result.at).toISOString(),
          source: "LNB · calendário oficial" }];
      } catch {
        // Use ESPN for months unavailable in the official HTML feed.
      }
    }
    // Do not turn an unavailable upstream provider into a 502 on the NBB page.
    // The frontend can display an empty month with an actionable warning.
    if (config.sport === "basketball" && config.league === "nbb") {
      return [200, { ...config, month, matches: [], partial: true,
        warnings: ["As fontes de partidas da NBB estão temporariamente indisponíveis."],
        source: [nbbSources?.nbb365 && "365Scores", nbbSources?.nbbLnb && "LNB"].filter(Boolean).join(" · "), fetchedAt: new Date().toISOString() }];
    }
    if (["volleyball", "tennis", "table-tennis"].includes(config.sport)) {
      const r =
        config.sport === "table-tennis"
          ? await tableMatches(month, config.league)
          : config.sport === "volleyball"
            ? await cbvSchedule(config.league).then((r) => ({
                ...r,
                value: r.value.map((m) => normalizeVolley(m, config.league)),
              }))
            : await cached(
                `tennis:${config.league === "wta" ? "wta" : "atp"}:month:v1:${month}`,
                60000,
                async () =>
                  normalizeTennis(
                    await tennisJSON(
                      `https://site.api.espn.com/apis/site/v2/sports/tennis/${config.league === "wta" ? "wta" : "atp"}/scoreboard?dates=${month.replaceAll("-", "")}&lang=pt&region=br`,
                    ),
                    config.league === "wta" ? "wta" : "atp",
                  ),
                300000,
              );
      return [
        200,
        {
          ...config,
          month,
          matches: r.value
            .filter((m) => dayInBrazil(m.date).startsWith(month))
            .sort((a, b) => a.date.localeCompare(b.date)),
          partial: false,
          stale: r.stale,
          fetchedAt: new Date(r.at).toISOString(),
          source:
            config.sport === "table-tennis"
              ? `World Table Tennis · fonte oficial${isWomenTableLeague(config.league) ? " · feminino" : ""}`
              : config.sport === "volleyball"
                ? volleyLeague(config.league).source
                : config.league === "wta"
                  ? "ESPN · WTA feminino"
                  : "ESPN · ATP masculino",
        },
      ];
    }
    if (config.sport === "soccer" && isNationalCompetition(config.league) &&
        month.startsWith("2026-") &&
        (config.league === "fifa.world" || month < dayInBrazil(new Date()).slice(0, 7))) {
      return [200, { ...config, month, matches: nationalMonthlyGames(config.league, month),
        fetchedAt: nationalSnapshotAt, stale: false, partial: false, source: "ESPN · cadastro local" }];
    }
    const first = `${month}-01`;
    const next = new Date(`${first}T12:00:00Z`);
    next.setUTCMonth(next.getUTCMonth() + 1);
    const end = next.toISOString().slice(0, 10);
    const result = await cached(
      `league-games:${config.sport}:${config.league}:${month}`,
      (body) => leagueGamesTtl(body, month, dayInBrazil(new Date())),
      async () => {
        // ESPN accepts YYYYMM; date ranges fail for some leagues. The first UTC
        // day of next month also contains the final evening in Brasília.
        const parts = await Promise.allSettled(
          [month.replaceAll("-", ""), end.replaceAll("-", "")].map(
            async (dates) => {
              const raw = await json(
                `${ESPN}/${config.sport}/${config.league}/scoreboard?dates=${dates}&limit=1000&lang=pt&region=br`,
              );
              if (!Array.isArray(raw.events))
                throw new Error("Resposta de jogos inválida.");
              return raw.events;
            },
          ),
        );
        const good = parts
          .filter((p) => p.status === "fulfilled")
          .map((p) => p.value);
        if (!good.length)
          throw new Error(
            "Não foi possível consultar os jogos desta competição.",
          );
        const matches = good
          .flat()
          .map((e) =>
            normalizeEvent(e, config.sport, config.league, config.name),
          )
          .filter(
            (m) =>
              m &&
              Number.isFinite(Date.parse(m.date)) &&
              dayInBrazil(m.date).startsWith(month),
          );
        return {
          matches: [...new Map(matches.map((m) => [m.id, m])).values()].sort(
            (a, b) => a.date.localeCompare(b.date),
          ),
          partial:
            parts.some((p) => p.status === "rejected") ||
            good.some((events) => events.length >= 1000),
        };
      },
      300000,
    ).catch(error => {
      if (!month.startsWith("2026-") || !isNationalCompetition(config.league)) throw error;
      const matches = nationalMonthlyGames(config.league, month);
      return { value: { matches, partial: true }, stale: true, at: Date.parse(nationalSnapshotAt) };
    });
    let matches = applyCbfBroadcasts(result.value.matches);
    let roundsUnavailable = false;
    if (config.sport === "soccer" && config.league === "bra.1") {
      const year = Number(month.slice(0, 4));
      const currentYear = Number(dayInBrazil(new Date()).slice(0, 4));
      if (year < 2020 || year > currentYear) {
        roundsUnavailable = matches.some((match) => !match.round);
      } else {
        try {
          const schedule = await cached(
            `ge:bra.1:season-rounds:${year}`,
            (value) =>
              value.failures.length ? CACHE_TTL.standings : 30 * 60 * 1000,
            () => fetchGeBrazilSeasonRounds(year, json),
            300000,
          );
          matches = enrichBrazilSerieARounds(matches, schedule.value.rounds);
          roundsUnavailable =
            schedule.value.failures.length > 0 ||
            matches.some((match) => !match.round);
        } catch (error) {
          roundsUnavailable = true;
          console.error("GE Brasileirão round fallback failed:", error);
        }
      }
    }
    return [
      200,
      {
        ...config,
        ...result.value,
        matches,
        roundsUnavailable,
        month,
        stale: result.stale,
        fetchedAt: new Date(result.at).toISOString(),
        source: "ESPN · feed público não oficial",
      },
    ];
  }
  if (url.pathname === "/api/ge-fixtures") {
    const year = Number(q.get("year"));
    const round = Number(q.get("round"));
    const date = q.get("date");
    if (!Number.isInteger(year) || year < 2020 || year > 2100 ||
        !Number.isInteger(round) || round < 1 || round > 38 ||
        (date !== null && !validDate(date)))
      return [400, { error: "Informe ano, rodada (1–38) e data válida, se utilizada." }];
    try {
      const result = await cachedGeRound(year, round);
      return [200, {
        sport: "soccer", league: "bra.1", year, round,
        matches: normalizeGeSerieAFixtures(result.value, { year, round, date }),
        source: "GE", stale: result.stale,
        fetchedAt: new Date(result.at).toISOString(),
      }];
    } catch (error) {
      return [503, { error: "Calendário GE indisponível.", detail: error.message }];
    }
  }
  if (url.pathname === "/api/scores") {
    const date = q.get("date") || dayInBrazil(new Date());
    if (!validDate(date))
      return [400, { error: "Data inválida. Use AAAA-MM-DD." }];
    const sport = q.get("sport") || "all";
    if (sport !== "all" && !SPORTS.some((s) => s.id === sport))
      return [400, { error: "Esporte inválido." }];
    return [200, await scoreboard(date, sport)];
  }
  if (url.pathname === "/api/head-to-head") {
    const config = leagueFor(q.get("sport"), q.get("league"));
    const id = q.get("id");
    if (!config || config.sport !== "soccer" || !/^\d{1,15}$/.test(id || ""))
      return [400, { error: "Partida de futebol inválida." }];
    if (isCbfLowerDivision(config.league)) {
      const history = cbfLowerDivisionHeadToHead(config.league, id);
      return history ? [200, history] : [404, { error: "Partida não encontrada." }];
    }
    if (isIntercontinentalCup(config.league))
      return [200, intercontinentalHeadToHead(config.league, id)];
    const detailUrl = new URL("http://localhost/api/match");
    detailUrl.searchParams.set("sport", config.sport);
    detailUrl.searchParams.set("league", config.league);
    detailUrl.searchParams.set("id", id);
    const [status, detail] = await route(detailUrl);
    if (status !== 200 || !detail?.match) return [status, detail];
    const result = await cached(
      "h2h:espn:v1:" + config.league + ":" + id,
      3600000,
      () => fetchHeadToHead(detail.match),
      600000
    );
    return [200, { ...result.value, stale: result.stale }];
  }
  if (["/api/match", "/api/media"].includes(url.pathname)) {
    const config = leagueFor(q.get("sport"), q.get("league"));
    const id = q.get("id");
    if (config && /^(af|fd)-\d{1,15}$/.test(id || "")) {
      try {
        const detail = await externalMatch(config, id);
        if (!detail) return [404, { error: "Partida fora da cobertura configurada." }];
        if (url.pathname === "/api/media")
          return [200, { highlights: [], replays: [], related: [], searchLinks: [], partial: false, source: detail.source }];
        const { matches } = await enrichManualBroadcasts([detail.match]);
        return [200, { ...detail, match: matches[0] }];
      } catch { return [503, { error: "Fonte da partida temporariamente indisponível." }]; }
    }
    if (!config || !/^\d{1,16}$/.test(id || ""))
      return [400, { error: "Partida ou competição inválida." }];
    if (config.sport === "soccer" && isIntercontinentalCup(config.league)) {
      let detail;
      try {
        detail = await intercontinentalDetail(id);
      } catch {
        return [503, { error: "Partida do Mundial de Clubes FIFA temporariamente indisponível." }];
      }
      if (!detail) return [404, { error: "Partida não encontrada." }];
      return url.pathname === "/api/media"
        ? [200, { highlights: [], replays: [], related: [], searchLinks: [], partial: false, message: "Vídeos não disponíveis nesta fonte.", source: "FIFA" }]
        : [200, detail];
    }
    if (config.sport === "volleyball" && isClubWorldWomen(config.league)) {
      const detail = clubWorldWomenDetail(id);
      if (!detail) return [404, { error: "Partida não encontrada." }];
      return url.pathname === "/api/media"
        ? [200, { highlights: [], replays: [], related: [], searchLinks: [], partial: false, message: "Vídeos não disponíveis nesta fonte.", source: "Volleyball World" }]
        : [200, detail];
    }
    if (config.sport === "tennis" && config.league === "wta" && !/^9\d{8,15}$/.test(id))
      return [400, { error: "Partida ou competição inválida." }];
    if (config.sport === "basketball" && config.league === "nbb") {
      const result = await resolveSources({
        key: `match:nbb:${id}`, cached,
        providers: [{ name: "365Scores", ttl: 30000, load: async () => {
          const detailUrl = new URL(gameDetailUrl(id));
          detailUrl.searchParams.set("sports", "2");
          return [normalizeNbb365Summary(await json(detailUrl.href), id)];
        } }],
      });
      const detail = result.matches[0];
      if (!detail) return [503, { error: "Não foi possível consultar esta partida do NBB. Tente novamente em alguns minutos." }];
      if (url.pathname === "/api/media") return [200, { highlights: [], replays: [], related: [], searchLinks: [], partial: true, message: "Vídeos não disponíveis nesta fonte do NBB.", source: detail.source }];
      const manual = await enrichManualBroadcasts([detail.match]);
      return [200, { ...detail, match: manual.matches[0], stale: result.stale, fetchedAt: new Date(result.at).toISOString(), warnings: [...detail.warnings, ...result.warnings, ...(manual.warning ? [manual.warning] : [])] }];
    }
    if (config.sport === "soccer" && isCbfLowerDivision(config.league)) {
      const detail = cbfLowerDivisionDetail(config.league, id);
      if (!detail) return [404, { error: "Partida não encontrada." }];
      return url.pathname === "/api/media"
        ? [200, { highlights: [], replays: [], related: [], searchLinks: [], partial: false, message: "Vídeos não disponíveis nesta fonte.", source: "CBF" }]
        : [200, await cbfLowerDivisionDetailedMatch(config.league, id)];
    }
    if (["tennis", "volleyball", "table-tennis"].includes(config.sport)) {
      if (url.pathname === "/api/media" && config.sport === "tennis") {
        const detail = config.league === "wta" ? await wtaDetail(id) : await tennisDetail(id);
        return [200, await matchMedia(detail.match, [])];
      }
      if (url.pathname === "/api/media")
        return [
          200,
          {
            highlights: [],
            replays: [],
            related: [],
            searchLinks: [],
            partial: false,
            message:
              "Lances em vídeo ainda não são fornecidos para esta competição. Consulte a fonte oficial da partida.",
            source: "Cobertura por sets",
          },
        ];
      const detail =
        config.sport === "table-tennis"
          ? await tableDetail(id, config.league)
          : config.sport === "tennis"
            ? config.league === "wta" ? await wtaDetail(id) : await tennisDetail(id)
            : await volleyDetail(id, config.league);
      const manual = await enrichManualBroadcasts([detail.match]);
      return [200, { ...detail, match: manual.matches[0] }];
    }
    if (
      config.sport === "soccer" &&
      SOCCER_365_PRIMARY_COMPETITIONS.has(config.league)
    ) {
      const result = await cached(
        `match:365scores:${config.league}:${id}`,
        (raw) => matchTtl(normalize365Summary(raw, config.league, config.name)),
        () => json(gameDetailUrl(id)),
        300000,
      );
      const detail = normalize365Summary(
        result.value,
        config.league,
        config.name,
      );
      if (url.pathname === "/api/media")
        return [200, await matchMedia(detail.match, detail.events)];
      const appliedManual = await enrichManualBroadcasts([detail.match]);
      return [
        200,
        {
          ...detail,
          match: appliedManual.matches[0],
          ...(appliedManual.warning
            ? { warnings: [appliedManual.warning] }
            : {}),
          stale: result.stale,
          fetchedAt: new Date(result.at).toISOString(),
          source: "365Scores · feed público não oficial",
        },
      ];
    }
    const result = await cached(
      `match:player-lances-v2:${config.sport}:${config.league}:${id}`,
      matchTtl,
      async () =>
        normalizeSummary(
          await json(
            `${ESPN}/${config.sport}/${config.league}/summary?event=${id}&lang=pt&region=br`,
          ),
          config.sport,
          config.league,
          config.name,
        ),
      300000,
    ).catch(error => {
      if (config.sport !== "soccer" || !isNationalCompetition(config.league)) throw error;
      const detail = nationalMatchDetail(config.league, id);
      if (!detail) throw error;
      return { value: detail, stale: true, at: Date.parse(nationalSnapshotAt), fromSnapshot: true };
    });
    if (url.pathname === "/api/media")
      return [
        200,
        await matchMedia(
          result.value.match,
          result.value.match.sport === "soccer" && result.value.highlights
            ? [...result.value.highlights.home, ...result.value.highlights.away]
                .filter((e) => e.kind === "goal")
                .map((e) => ({ ...e, scorer: e.player }))
            : result.value.events,
          result.value.associatedVideos,
        ),
      ];
    const [rated, broadcasts] = await Promise.all([
      enrichPlayerRatings(result.value),
      enrichBroadcasts([result.value.match]),
    ]);
    const manual = await enrichManualBroadcasts(broadcasts);
    return [
      200,
      {
        ...rated,
        match: manual.matches[0],
        ...(manual.warning
          ? { warnings: [...(rated.warnings || []), manual.warning] }
          : {}),
        stale: result.stale,
        fetchedAt: new Date(result.at).toISOString(),
        source: result.fromSnapshot ? "ESPN · cadastro local" : "ESPN · feed público não oficial",
      },
    ];
  }



  return [404, { error: "Rota não encontrada." }];
}


export async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("X-Content-Type-Options", "nosniff");
  const requestUrl = new URL(req.url, "http://localhost");
  if (
    requestUrl.pathname === "/api/index" &&
    requestUrl.searchParams.has("path")
  )
    requestUrl.pathname = "/api/" + requestUrl.searchParams.get("path");

  if (requestUrl.pathname === "/api/player-stats/sync") {
    res.setHeader("Cache-Control", "private, no-store");
    const reply = (status, body) => {
      res.statusCode = status;
      return res.end(JSON.stringify(body));
    };
    if (!pushCronAuthorized(req.headers?.authorization))
      return reply(401, { error: "Acesso restrito ao sincronizador." });
    if (process.env.VERCEL_ENV === "preview")
      return reply(503, { error: "Sincronização desativada no ambiente de preview." });
    if (req.method !== "GET") return reply(405, { error: "Use GET." });
    const league = requestUrl.searchParams.get("league");
    if (!Object.hasOwn(playerCompetitions, league)) return reply(400, { error: "Competição inválida." });
    const now = Date.now();
    const days = [dayInBrazil(new Date(now)), dayInBrazil(new Date(now - 86_400_000))];
    try {
      const results = [];
      const offset = Math.floor(now / 60_000);
      for (const date of days) results.push({ date, ...await syncBrazilPlayerDay(league, date, { limit: 2, offset }) });
      return reply(200, { league, results });
    } catch {
      return reply(503, { error: "Sincronização indisponível." });
    }
  }
  if (requestUrl.pathname === "/api/admin/announcements") {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Vercel-CDN-Cache-Control", "no-store");
    res.setHeader("Vary", "Authorization");
    const reply = (status, body) => {
      res.statusCode = status;
      return res.end(JSON.stringify(body));
    };
    if (!(await adminAuthorized(req.headers?.authorization)))
      return reply(401, { error: "Acesso restrito." });
    if (req.method !== "POST") return reply(405, { error: "Use POST." });
    let announcement;
    try {
      announcement = validateAnnouncement(await requestJson(req));
    } catch (error) {
      return reply(400, { error: error.message });
    }
    if (process.env.VERCEL_ENV === "preview" || !pushConfig())
      return reply(503, { error: "O envio de informes está disponível apenas no ambiente de produção com Web Push configurado." });
    try {
      return reply(200, await publishAnnouncement(announcement));
    } catch {
      return reply(503, { error: "Não foi possível publicar o informe. Tente novamente." });
    }
  }

  if (["/api/push/config", "/api/push/monitor", "/api/me/push"].includes(requestUrl.pathname)) {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Vercel-CDN-Cache-Control", "no-store");
    const reply = (status, body) => {
      res.statusCode = status;
      return res.end(JSON.stringify(body));
    };
    const config = pushConfig();
    if (requestUrl.pathname === "/api/push/config")
      return req.method === "GET"
        ? reply(200, { publicKey: config?.publicKey ?? null })
        : reply(405, { error: "Use GET." });
    if (requestUrl.pathname === "/api/push/monitor") {
      if (!pushCronAuthorized(req.headers?.authorization))
        return reply(401, { error: "Acesso restrito ao monitor." });
      if (!["GET", "POST"].includes(req.method)) return reply(405, { error: "Use GET ou POST." });
      if (!config) return reply(503, { error: "Web Push indisponível." });
      try {
        await primeCustomLeagues().catch(() => {});
        return reply(200, await runPushMonitor((key) => {
          const [sport, league, id] = key.split("/");
          const url = new URL("http://localhost/api/match");
          url.search = new URLSearchParams({ sport, league, id }).toString();
          return route(url);
        }, config));
      } catch {
        return reply(503, { error: "O monitor de notificações está indisponível." });
      }
    }
    const user = await userIdentity(req.headers?.authorization);
    if (!user) return reply(401, { error: "Entre na sua conta para continuar." });
    if (req.method !== "POST") return reply(405, { error: "Use POST." });
    let body, device;
    try {
      body = await requestJson(req, 8192);
      if (body.action === "save") device = validatePushDevice(body);
      else if (!["remove", "test"].includes(body.action) || typeof body.endpoint !== "string")
        throw new Error("Ação inválida.");
    } catch (error) {
      return reply(400, { error: error.message });
    }
    try {
      if (body.action === "remove") {
        await removePushDevice(user.id, body.endpoint);
        return reply(200, { ok: true });
      }
      if (!config) return reply(503, { error: "Notificações em segundo plano ainda indisponíveis." });
      if (body.action === "test") {
        return await testPushDevice(user.id, body.endpoint, config)
          ? reply(200, { ok: true })
          : reply(409, { error: "Ative o dispositivo ou aguarde um minuto para repetir o teste." });
      }
      return await savePushDevice(user.id, device)
        ? reply(200, { ok: true })
        : reply(409, { error: "Este dispositivo já está associado a outra conta ou o limite de dispositivos foi atingido." });
    } catch {
      return reply(503, { error: "Não foi possível atualizar as notificações deste dispositivo." });
    }
  }

     // NOVO: Verificar permissões para gerenciar lances
  if (requestUrl.pathname === "/api/lances/permissions") {
    await handleLancePermissionRequest(req, res);
    return;
  }
  
  if (requestUrl.pathname === "/api/lances" || requestUrl.pathname === "/api/lances/media") {
    try {
      return await handleManualLances(req, res, requestUrl, async (key) => {
        const [sport, league, id] = key.split("/");
        const detailUrl = new URL("http://localhost/api/match");
        detailUrl.searchParams.set("sport", sport);
        detailUrl.searchParams.set("league", league);
        detailUrl.searchParams.set("id", id);
        return route(detailUrl);
      });
    } catch (error) {
      console.error("[manual-lances]", error);
      res.statusCode = 503;
      res.setHeader("Cache-Control", "no-store");
      return res.end(JSON.stringify({ error: "Não foi possível acessar os lances no Neon." }));
    }
  }
  if (["/api/me", "/api/me/summary"].includes(requestUrl.pathname)) {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Vercel-CDN-Cache-Control", "no-store");
    res.setHeader("Vary", "Authorization");
    const user = await userIdentity(req.headers?.authorization);
    if (!user) {
      res.statusCode = 401;
      return res.end(
        JSON.stringify({
          error: "Entre na sua conta para acessar este conteúdo.",
        }),
      );
    }
    const summary = requestUrl.pathname.endsWith("/summary");
    if (!["GET", ...(summary ? [] : ["POST"])].includes(req.method)) {
      res.statusCode = 405;
      res.setHeader("Allow", summary ? "GET" : "GET, POST");
      return res.end(JSON.stringify({ error: "Método não permitido." }));
    }
    try {
      if (req.method === "POST") {
        if (
          !String(req.headers?.["content-type"] || "").startsWith(
            "application/json",
          )
        ) {
          res.statusCode = 415;
          return res.end(JSON.stringify({ error: "Envie JSON." }));
        }
        let body = req.body;
        if (body == null) {
          body = "";
          for await (const chunk of req) {
            body += chunk;
            if (Buffer.byteLength(body) > 12000)
              throw Error("Dados muito grandes.");
          }
        }
        if (typeof body === "string") {
          if (Buffer.byteLength(body) > 12000)
            throw Error("Dados muito grandes.");
          body = JSON.parse(body);
        }
        if (Buffer.byteLength(JSON.stringify(body)) > 12000)
          throw Error("Dados muito grandes.");
        const action = validatePreferenceAction(body);
        if (
          action.action === "favorite" &&
          action.kind === "team" &&
          action.selected
        ) {
          const team = await getTeam(action.id);
          if (!team) throw Error("Time não encontrado.");
          if (!team.league)
            throw Error("Este time ainda não tem liga cadastrada.");
          action.teamScope = `${team.sport}/${team.league}`;
        }
        const result = await mutatePreferences(user.id, action);
        res.statusCode = 200;
        return res.end(
          JSON.stringify({
            ...result,
            teams: await favoriteTeams(result.preferences),
          }),
        );
      }
      const row = await getPreferences(user.id),
        teams = await favoriteTeams(row.preferences);
      if (!summary) {
        res.statusCode = 200;
        return res.end(JSON.stringify({ user, ...row, teams }));
      }
      const date = dayInBrazil(new Date()),
        prior = new Date(date + "T12:00:00Z");
      prior.setUTCDate(prior.getUTCDate() - 1);
      const favoritesOnly = requestUrl.searchParams.get("scope") === "favorites";
      const selected = summarySports(row.preferences, teams).filter((id) =>
        SPORTS.some((s) => s.id === id),
      );
      const [scores, news] = await Promise.all([
        Promise.allSettled(
          selected.flatMap((sport) =>
            [date, prior.toISOString().slice(0, 10)].map((day) =>
              scoreboard(day, sport),
            ),
          ),
        ),
        favoritesOnly
          ? Promise.resolve({ articles: [] })
          : selected.length
            ? fetchNews().catch(() => ({ articles: [], unavailable: true }))
            : Promise.resolve({ articles: [] }),
      ]);
      const good = scores
        .filter((r) => r.status === "fulfilled")
        .map((r) => r.value);
      const result = buildDailySummary({
        date,
        preferences: row.preferences,
        teams,
        today: good.filter((r) => r.date === date).flatMap((r) => r.matches),
        yesterday: good
          .filter((r) => r.date !== date)
          .flatMap((r) => r.matches),
        articles: news.articles,
        partial:
          scores.some((r) => r.status === "rejected") ||
          good.some((r) => r.stale || r.warnings.length) ||
          !!news.unavailable,
      });
      res.statusCode = 200;
      return res.end(JSON.stringify(result));
    } catch (error) {
      const validation =
        error instanceof SyntaxError ||
        /inválid|Limite|não encontrado|Dados muito grandes|Ação|Configuração/.test(
          error.message,
        );
      res.statusCode = validation ? 400 : 503;
      return res.end(
        JSON.stringify({
          error: validation
            ? error.message
            : "Não foi possível carregar ou salvar sua conta. Tente novamente.",
        }),
      );
    }
  }
  if (requestUrl.pathname === "/api/admin/league-providers") {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Vercel-CDN-Cache-Control", "no-store");
    const reply = (status, value) => { res.statusCode = status; return res.end(JSON.stringify(value)); };
    if (!(await adminAuthorized(req.headers?.authorization)))
      return reply(req.headers?.authorization ? 403 : 401, { error: "Acesso administrativo necessário." });
    try {
      if (req.method === "GET") {
        const settings = await listLeagueRoutes();
        const catalog = Object.entries(providers).map(([id, { name, env, docs }]) => ({ id, name, env, docs, configured: Boolean(process.env[env]) }));
        return reply(200, { settings, catalog, writable: Boolean(process.env.DATABASE_URL) });
      }
      if (req.method !== "PUT" && req.method !== "POST") return reply(405, { error: "Método não permitido." });
      if (req.method === "PUT" && !process.env.DATABASE_URL) return reply(503, { error: "Configure o Neon para salvar." });
      let input;
      try {
        input = validateLeagueRoutes(await requestJson(req));
        if (req.method === "POST") return reply(200, await checkLeagueProvider(input));
      } catch (error) {
        return reply(400, { error: error.message });
      }
      await saveLeagueRoutes(input);
      await recordAdminActivitySafely("configuration", "Prioridade de fontes atualizada para " + input.key + ".");
      try { await clearAllCaches(); } catch {}
      return reply(200, { settings: await listLeagueRoutes() });
    } catch (error) {
      console.error("Falha na configuração de fontes por liga:", error.code ?? error.name);
      return reply(503, { error: "Não foi possível acessar a configuração de fontes no Neon." });
    }
  }
  const studioRoutes = {
    "/api/admin/appearance": "appearance",
    "/api/admin/custom-sources": "sources",
    "/api/admin/player-editor": "player",
  };
  const studio = Object.hasOwn(studioRoutes, requestUrl.pathname) ? studioRoutes[requestUrl.pathname] : null;
  if (studio) {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Vercel-CDN-Cache-Control", "no-store");
    res.setHeader("Vary", "Authorization");
    const reply = (status, body) => {
      res.statusCode = status;
      return res.end(JSON.stringify(body));
    };
    if (!(await adminAuthorized(req.headers?.authorization)))
      return reply(req.headers?.authorization ? 403 : 401, { error: "Acesso administrativo necessário." });
    const writable = Boolean(process.env.DATABASE_URL);
    const params = requestUrl.searchParams;
    const playerId = params.get("id");
    if (req.method === "GET") {
      try {
        if (studio === "player") {
          if (params.has("q")) return reply(200, { players: await searchEspnPlayers(params.get("q")) });
          if (!/^(?:espn-|cbf-)?\d{1,12}$/.test(playerId || "")) return reply(400, { error: "Identificador do jogador inválido." });
          const publicUrl = new URL("/api/player", requestUrl);
          publicUrl.searchParams.set("id", playerId);
          const [status, player] = await route(publicUrl);
          if (status !== 200) return reply(status, player);
          return reply(200, { player, writable });
        }
        const fallback = studio === "appearance" ? defaultAppearance : [];
        return reply(200, { settings: await studioSetting(studio, fallback, true), writable });
      } catch (error) {
        console.error("Falha ao consultar administração:", studio, error.code ?? error.name);
        return reply(503, { error: adminDatabaseErrorMessage(error) });
      }
    }
    const testing = req.method === "POST" && studio === "sources";
    if (!testing && req.method !== "PUT") return reply(405, { error: "Método não permitido." });
    if (!writable && !testing) return reply(503, { error: "Configure o Neon para salvar." });
    let key = studio, settings;
    try {
      const input = await requestJson(req, 40_000);
      if (studio === "appearance") settings = validateAppearance(input);
      if (studio === "sources") {
        settings = validateSources(input);
        if (testing) {
          if (settings.length !== 1) throw Error("Selecione uma fonte para testar.");
          return reply(200, await readCustomSource(settings[0], true));
        }
        settings.filter(config => config.enabled).forEach(sourceRequest);
      }
      if (studio === "player") {
        settings = validatePlayerEdit(input);
        if (settings.espnId) settings.espnProfile = await espnPlayer(settings.espnId);
        if (input.id.startsWith("espn-") && settings.espnId !== input.id.slice(5))
          throw Error("O código de um perfil ESPN deve corresponder ao identificador do perfil.");
        key = "player:" + input.id;
      }
    } catch (error) {
      return reply(400, { error: testing ? "Falha no teste. Confira origem autorizada, credencial, URL e caminhos JSON." : error.message });
    }
    try {
      await saveStudioSetting(key, settings);
      await recordAdminActivitySafely("configuration", studio === "player" ? "Perfil de jogador atualizado." : studio === "appearance" ? "Exibição do portal atualizada." : "Fontes personalizadas atualizadas.");
      return reply(200, { settings, writable });
    } catch { return reply(503, { error: "Não foi possível gravar as configurações no Neon." }); }
  }
  if (["/api/admin/session", "/api/admin/providers"].includes(requestUrl.pathname)) {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Vercel-CDN-Cache-Control", "no-store");
    res.setHeader("Vary", "Authorization");
    const session = requestUrl.pathname === "/api/admin/session";
    if (!(await adminAuthorized(req.headers?.authorization, { allowRecovery: !session }))) {
      res.statusCode = req.headers?.authorization ? 403 : 401;
      return res.end(JSON.stringify({ error: "Acesso administrativo necessário." }));
    }
    if (req.method !== "GET" && (session || req.method !== "PUT")) {
      res.statusCode = 405;
      res.setHeader("Allow", session ? "GET" : "GET, PUT");
      return res.end(JSON.stringify({ error: "Método não permitido." }));
    }
    if (session) return res.end(JSON.stringify({ authorized: true }));
    let settings;
    if (req.method === "PUT") {
      if (!process.env.DATABASE_URL) {
        res.statusCode = 503;
        return res.end(JSON.stringify({ error: "Configure o Neon para salvar as opções." }));
      }
      try {
        settings = validateProviderSettings(await requestJson(req));
      } catch (error) {
        res.statusCode = 400;
        return res.end(JSON.stringify({ error: error.message }));
      }
    }
    try {
      if (!settings)
        return res.end(JSON.stringify({
          settings: await getProviderSettings({ fresh: true }),
          writable: Boolean(process.env.DATABASE_URL),
        }));
      await saveProviderSettings(settings);
      const warning = await recordAdminActivitySafely("providers",
        `Fontes atualizadas. ge: ${settings.geFallback ? "ativo" : "inativo"}, NBB 365Scores: ${settings.nbb365 ? "ativo" : "inativo"}, NBB LNB: ${settings.nbbLnb ? "ativa" : "inativa"}.`);
      return res.end(JSON.stringify({ settings, writable: true, warning }));
    } catch (error) {
      console.error("Falha ao acessar configuração das fontes:", error);
      res.statusCode = 503;
      return res.end(JSON.stringify({ error: "Não foi possível acessar a configuração das fontes." }));
    }
  }
  if (
    requestUrl.pathname === "/api/admin/overview" ||
    requestUrl.pathname === "/api/admin/broadcasts" ||
    requestUrl.pathname === "/api/admin/cbf-reviews"
  ) {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Vercel-CDN-Cache-Control", "no-store");
    res.setHeader("Vary", "Authorization");
    if (!(await adminAuthorized(req.headers?.authorization))) {
      res.statusCode = 401;
      return res.end(
        JSON.stringify({ error: "Acesso administrativo necessário." }),
      );
    }
    if (requestUrl.pathname === "/api/admin/cbf-reviews") {
      if (req.method !== "GET" && req.method !== "POST") {
        res.statusCode = 405;
        res.setHeader("Allow", "GET, POST");
        return res.end(JSON.stringify({ error: "Use GET ou POST." }));
      }
      let reference, review;
      try {
        if (req.method === "POST") review = validateCbfReview(await requestJson(req));
        else {
          reference = Number(requestUrl.searchParams.get("reference"));
          if (!Number.isInteger(reference) || reference < 1 || reference > 380)
            throw new Error("Informe uma referência de 1 a 380.");
        }
      } catch (error) {
        res.statusCode = 400;
        return res.end(JSON.stringify({ error: error.message }));
      }
      try {
        if (req.method === "GET")
          return res.end(JSON.stringify({ reviews: await listCbfReviews(reference) }));
        const saved = await saveCbfReview(review);
        res.statusCode = saved ? 200 : 409;
        return res.end(JSON.stringify(saved ? { review: saved } : {
          error: "Já existe uma revisão diferente para esta referência e publicação.",
        }));
      } catch (error) {
        console.error("Falha ao acessar revisões da CBF:", error.message);
        res.statusCode = 503;
        return res.end(JSON.stringify({ error: "Não foi possível acessar as revisões no Neon." }));
      }
    }
    if (requestUrl.pathname === "/api/admin/overview") {
      if (req.method !== "GET") {
        res.statusCode = 405;
        res.setHeader("Allow", "GET");
        return res.end(
          JSON.stringify({ error: "Use GET para consultar o painel." }),
        );
      }
      try {
        const [users, activity, teams, leagues] = await Promise.allSettled([
          listAdminUsers({ q: "", page: 1, status: "all", limit: 1 }),
          listAdminActivity(15),
          listTeams(),
          leagueList(),
        ]);
        res.statusCode = 200;
        return res.end(
          JSON.stringify({
            users: users.status === "fulfilled" ? users.value.total : null,
            activity: activity.status === "fulfilled" ? activity.value : [],
            teams: teams.status === "fulfilled" ? teams.value.length : null,
            leagues: leagues.status === "fulfilled" ? leagues.value.length : null,
            partial: [users, activity, teams, leagues].some((result) => result.status === "rejected"),
          }),
        );
      } catch (error) {
        console.error("Falha ao carregar o painel administrativo:", error);
        res.statusCode = 503;
        return res.end(
          JSON.stringify({
            error: !process.env.DATABASE_URL
              ? "DATABASE_URL não está configurada nesta função do servidor."
              : /permission denied|must be owner|not authorized/i.test(
                    error instanceof Error ? error.message : "",
                  )
                ? "O banco está acessível, mas o usuário configurado não pode criar ou consultar as tabelas administrativas."
                : "Não foi possível preparar ou consultar as tabelas administrativas. Verifique o banco Neon e tente novamente.",
          }),
        );
      }
    }
    if (req.method === "GET") {
      const date =
        requestUrl.searchParams.get("date") || dayInBrazil(new Date());
      if (!validDate(date)) {
        res.statusCode = 400;
        return res.end(JSON.stringify({ error: "Data inválida." }));
      }
      let scores;
      try {
        scores = await scoreboard(date);
      } catch (error) {
        console.error(
          "Falha ao carregar partidas para o painel administrativo:",
          error,
        );
        res.statusCode = 503;
        return res.end(
          JSON.stringify({
            error:
              "Não foi possível carregar as partidas para consultar as transmissões.",
          }),
        );
      }
      try {
        const broadcasts = await listManualBroadcasts(scores.matches);
        res.statusCode = 200;
        return res.end(JSON.stringify({ date, broadcasts }));
      } catch (error) {
        console.error(
          "Falha ao consultar transmissões administrativas:",
          error,
        );
        res.statusCode = 503;
        return res.end(
          JSON.stringify({ error: adminDatabaseErrorMessage(error) }),
        );
      }
    }
    if (req.method !== "PUT" && req.method !== "DELETE") {
      res.statusCode = 405;
      res.setHeader("Allow", "GET, PUT, DELETE");
      return res.end(
        JSON.stringify({
          error: "Use PUT ou DELETE para editar transmissões.",
        }),
      );
    }
    try {
      const body = await requestJson(req);
      if (req.method === "DELETE") {
        const warning = await removeManualBroadcast(body.key);
        const warnings = warning ? [warning] : [];
        try {
          await clearAllCaches();
        } catch {
          warnings.push(
            "Transmissão removida, mas o cache não foi limpo. Atualize novamente em instantes.",
          );
        }
        res.statusCode = 200;
        return res.end(JSON.stringify({ ok: true, warnings }));
      }
      if (!validDate(body.date)) {
        res.statusCode = 400;
        return res.end(JSON.stringify({ error: "Data inválida." }));
      }
      const scores = await scoreboard(body.date);
      const match = scores.matches.find(
        (item) => `${item.sport}/${item.league}/${item.id}` === body.key,
      );
      if (!match || match.state === "finished") {
        res.statusCode = 400;
        return res.end(
          JSON.stringify({
            error: "A partida não está disponível para edição nesta data.",
          }),
        );
      }
      let warning;
      try {
        warning = await saveManualBroadcast(match, body);
      } catch (error) {
        console.error("Falha ao salvar transmissão no Neon:", error);
        res.statusCode = 503;
        return res.end(
          JSON.stringify({ error: adminDatabaseErrorMessage(error) }),
        );
      }
      const warnings = warning ? [warning] : [];
      try {
        await clearAllCaches();
      } catch {
        warnings.push(
          "Transmissão salva, mas o cache não foi limpo. Atualize novamente em instantes.",
        );
      }
      res.statusCode = 200;
      return res.end(JSON.stringify({ ok: true, warnings }));
    } catch (error) {
      console.error("Falha ao salvar transmissão administrativa:", error);
      const validation =
        error instanceof SyntaxError ||
        /inválid|HTTPS|muito grandes|Informe a partida/.test(error.message);
      res.statusCode = validation ? 400 : 503;
      return res.end(
        JSON.stringify({
          error: validation
            ? error.message
            : "Não foi possível salvar a transmissão.",
        }),
      );
    }
  }
  if (requestUrl.pathname === "/api/admin/users") {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Vercel-CDN-Cache-Control", "no-store");
    res.setHeader("Vary", "Authorization");
    if (!(await adminAuthorized(req.headers?.authorization))) {
      res.statusCode = 401;
      return res.end(
        JSON.stringify({ error: "Acesso administrativo necessário." }),
      );
    }
    if (req.method !== "GET") {
      res.statusCode = 405;
      res.setHeader("Allow", "GET");
      return res.end(
        JSON.stringify({ error: "Use GET para consultar usuários." }),
      );
    }
    try {
      return res.end(
        JSON.stringify(
          await listAdminUsers(userListOptions(requestUrl.searchParams)),
        ),
      );
    } catch {
      res.statusCode = 503;
      return res.end(
        JSON.stringify({
          error:
            "Não foi possível consultar os usuários do Neon Auth. Tente novamente.",
        }),
      );
    }
  }
  if (requestUrl.pathname === "/api/admin/cache") {
    res.setHeader("Cache-Control", "no-store");
    if (req.method !== "POST") {
      res.statusCode = 405;
      res.setHeader("Allow", "POST");
      return res.end(
        JSON.stringify({ error: "Use POST para limpar o cache." }),
      );
    }
    if (!(await adminAuthorized(req.headers?.authorization))) {
      res.statusCode = 401;
      return res.end(
        JSON.stringify({ error: "Acesso administrativo necessário." }),
      );
    }
    try {
      const result = await clearAllCaches();
      const warning = await recordAdminActivitySafely(
        "cache_cleared",
        "Cache de dados limpo.",
      );
      res.statusCode = 200;
      return res.end(JSON.stringify({ ...result, warning }));
    } catch {
      res.statusCode = 502;
      return res.end(
        JSON.stringify({
          error: "Não foi possível limpar todo o cache. Tente novamente.",
        }),
      );
    }
  }
  if (requestUrl.pathname === "/api/admin/team-search") {
    res.setHeader("Cache-Control", "no-store");
    if (req.method !== "GET") {
      res.statusCode = 405;
      res.setHeader("Allow", "GET");
      return res.end(JSON.stringify({ error: "Método não permitido." }));
    }
    if (!(await adminAuthorized(req.headers?.authorization))) {
      res.statusCode = 401;
      return res.end(
        JSON.stringify({ error: "Acesso administrativo necessário." }),
      );
    }
    const sport = requestUrl.searchParams.get("sport"),
      league = requestUrl.searchParams.get("league"),
      q = (requestUrl.searchParams.get("q") || "").trim();
    if (!leagueFor(sport, league) || q.length < 2 || q.length > 80) {
      res.statusCode = 400;
      return res.end(
        JSON.stringify({
          error: "Selecione a liga e digite entre 2 e 80 caracteres.",
        }),
      );
    }
    if (sport === "volleyball") {
      const text = (v) =>
        String(v)
          .normalize("NFD")
          .replace(/\p{Diacritic}/gu, "")
          .toLowerCase();
      const catalog = league === "superliga-women"
        ? volleyballWomenProfiles.clubs
        : league === "superliga-men"
          ? volleyballProfiles.clubs
          : [...volleyballProfiles.clubs, ...volleyballWomenProfiles.clubs];
      const teams = catalog
        .filter((t) => text(t.name + " " + t.city).includes(text(q)))
        .map((t) => ({ ...t, source: "CBV" }));
      res.statusCode = 200;
      return res.end(JSON.stringify({ teams, source: "CBV", stale: false }));
    }
    const failures = [];
    try {
      const result = await cached(
        `team-catalog:${sport}:${league}`,
        3600000,
        () => fetchTeamCatalog(sport, league),
        3600000,
      );
      const teams = normalizeTeamSearch(result.value, {
        sport,
        league,
        query: q,
      }).map((team) => ({ ...team, source: "ESPN" }));
      if (teams.length) {
        res.statusCode = 200;
        return res.end(
          JSON.stringify({ teams, source: "ESPN", stale: result.stale }),
        );
      }
    } catch {
      failures.push("ESPN");
    }
    try {
      const result = await cached(
        `sportsdb-search:${sport}:${q.toLowerCase()}`,
        3600000,
        () => fetchSportsDBSearch(q),
        3600000,
      );
      const teams = normalizeSportsDBSearch(result.value, {
        sport,
        league,
        query: q,
      });
      res.statusCode = 200;
      return res.end(
        JSON.stringify({
          teams,
          source: "TheSportsDB",
          stale: result.stale,
          unavailable: failures,
        }),
      );
    } catch {
      failures.push("TheSportsDB");
    }
    res.statusCode = 502;
    return res.end(
      JSON.stringify({
        error:
          "Não foi possível consultar ESPN e TheSportsDB. Tente novamente.",
      }),
    );
  }
  if (requestUrl.pathname === "/api/league-logo") {
    try {
      const result = await leagueLogo(requestUrl.searchParams.get("sport"), requestUrl.searchParams.get("id"));
      if (!result) {
        const sport = requestUrl.searchParams.get("sport");
        const id = requestUrl.searchParams.get("id");
        if (!SPORTS.some((s) => s.id === sport && s.leagues.some(([league]) => league === id))) {
          res.statusCode = 404; return res.end(JSON.stringify({error:"Logo não encontrada."}));
        }
        try {
          const espnSport = sport === "football" ? "football" : sport;
          if (usesMonthly365Feed(id)) throw new Error("Competição sem feed ESPN.");
          const upstream = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${encodeURIComponent(espnSport)}/${encodeURIComponent(id)}/scoreboard?limit=1`, { signal: AbortSignal.timeout(3500) });
          if (upstream.ok) {
            const data = await upstream.json();
            const candidate = data.leagues?.[0]?.logos?.find((logo) => logo.href)?.href;
            if (candidate) {
              const parsed = new URL(candidate);
              if (parsed.protocol === "https:" && /(^|\\.)espncdn\\.com$/.test(parsed.hostname)) {
                res.statusCode = 302;
                res.setHeader("Location",candidate);
                res.setHeader("Cache-Control","public, max-age=86400");
                return res.end();
              }
            }
          }
        } catch {}
        res.statusCode = 404; return res.end(JSON.stringify({error:"Logo não disponível na API."}));
      }
      res.statusCode = 200;
      res.setHeader("Content-Type", result.mime);
      res.setHeader("Cache-Control", "public, max-age=300");
      return res.end(Buffer.from(result.data,"base64"));
    } catch {
      res.statusCode = 404;
      return res.end(JSON.stringify({ error: "Logo indisponível." }));
    }
  }
  if (requestUrl.pathname === "/api/admin/league-discovery") {
    res.setHeader("Cache-Control", "no-store");
    if (!(await adminAuthorized(req.headers?.authorization))) {
      res.statusCode = 401;
      return res.end(JSON.stringify({ error: "Acesso administrativo não autorizado." }));
    }
    if (req.method !== "GET") {
      res.statusCode = 405; res.setHeader("Allow", "GET");
      return res.end(JSON.stringify({ error: "Método não permitido." }));
    }
    try {
      const name = String(requestUrl.searchParams.get("name") || "");
      const sport = String(requestUrl.searchParams.get("sport") || "soccer");
      const parent = String(requestUrl.searchParams.get("parent") || "");
      const season = Number(requestUrl.searchParams.get("season")) || new Date().getUTCFullYear();
      const country = requestUrl.searchParams.get("country") || countryForLeague(sport, parent);
      const result = await discoverLeagueCandidates({ query: name, sport, country, season });
      return res.end(JSON.stringify(result));
    } catch (error) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ error: String(error?.message || "Falha na busca.").slice(0, 200) }));
    }
  }
  if (requestUrl.pathname === "/api/admin/league-discovery-probe") {
    res.setHeader("Cache-Control", "no-store");
    if (!(await adminAuthorized(req.headers?.authorization))) {
      res.statusCode = 401;
      return res.end(JSON.stringify({ error: "Acesso administrativo não autorizado." }));
    }
    if (req.method !== "GET") {
      res.statusCode = 405; res.setHeader("Allow", "GET");
      return res.end(JSON.stringify({ error: "Método não permitido." }));
    }
    try {
      const sport = String(requestUrl.searchParams.get("sport") || "soccer");
      const slug = String(requestUrl.searchParams.get("slug") || "");
      const season = Number(requestUrl.searchParams.get("season")) || new Date().getUTCFullYear();
      const probe = await probeEspnLeague({ sport, slug, season });
      return res.end(JSON.stringify(probe));
    } catch (error) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ error: String(error?.message || "Falha ao consultar liga.").slice(0, 200) }));
    }
  }
  if (requestUrl.pathname === "/api/admin/league-divisions") {
    res.setHeader("Cache-Control", "no-store");
    if (!(await adminAuthorized(req.headers?.authorization))) {
      res.statusCode = 401;
      return res.end(JSON.stringify({ error: "Acesso administrativo não autorizado." }));
    }
    if (req.method !== "POST") {
      res.statusCode = 405; res.setHeader("Allow", "POST");
      return res.end(JSON.stringify({ error: "Método não permitido." }));
    }
    try {
      const body = await requestJson(req, 60000);
      const sport = String(body.sport || "soccer");
      const parentId = String(body.parentId || "");
      const season = Number(body.season) || new Date().getUTCFullYear();
      const candidate = body.candidate && typeof body.candidate === "object" ? body.candidate : null;
      const probe = body.probe && typeof body.probe === "object" ? body.probe : null;
      const parent = await leagueConfig(sport, parentId);
      if (!parent) throw new Error("Liga-mãe não encontrada.");
      const name = validateDivisionName(body.name, { parentName: parent.name });
      if (!candidate?.id) throw new Error("Selecione uma liga encontrada na busca.");
      const slug = String(candidate.provider === "espn" ? candidate.id : candidate.slug || probe?.slug || "");
      if (!/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(slug))
        throw new Error("A liga selecionada não tem um código ESPN válido para importar jogos.");
      if (candidate.sport && candidate.sport !== sport)
        throw new Error("A liga encontrada pertence a outro esporte.");

      // Re-probe server-side to avoid trusting only client-provided counts.
      const verifiedProbe = await probeEspnLeague({ sport, slug, season }).catch(() => probe || {});
      const teamList = [];
      const warnings = [];
      if (body.importTeams !== false) {
        try {
          teamList.push(...(await fetchEspnLeagueTeams({ sport, slug, season })));
        } catch (error) {
          warnings.push(`Times não importados automaticamente: ${String(error?.message || "falha na consulta").slice(0, 120)}`);
        }
      }
      const discovery = buildDivisionDiscovery({ candidate: { ...candidate, id: slug, provider: "espn", sport }, probe: verifiedProbe, season });
      discovery.teamIds = teamList.slice(0, 120).map((team) => team.id);
      discovery.teamSnapshot = teamList.slice(0, 120).map((team) => ({ id: team.id, name: team.name }));
      const logoUrl = typeof (candidate.logo || body.logo_url) === "string" ? String(candidate.logo || body.logo_url) : "";
      let safeLogo = "";
      try { const u = new URL(logoUrl); if (u.protocol === "https:" && !u.username && !u.password) safeLogo = u.href; } catch {}
      await saveLeague({
        sport,
        id: slug,
        name,
        logo_url: safeLogo,
        parent_id: parentId,
        division_level: Number(body.division_level) || 1,
        discovery,
      });

      const imported = { teams: 0, fixtures: 0, broadcasts: "guide", routes: 0 };
      for (const team of teamList.slice(0, 80)) {
        try {
          const existing = await getTeam(team.id).catch(() => null);
          if (existing && String(existing.league || "") && String(existing.league) !== slug) continue;
          await saveTeam({
            id: team.id,
            name: team.name,
            sport,
            league: slug,
            logo: team.logo || "",
            provider: "espn",
            provider_team_id: team.id,
            description: "",
            city: "",
            stadium: "",
            website: "",
            colors: [],
            honours: [],
          });
          imported.teams += 1;
        } catch {
          // A single conflicting team must not block the division creation.
        }
      }
      if (Array.isArray(body.routes) && body.routes.length) {
        try {
          const { key, rule } = validateLeagueRoutes({
            sport,
            league: slug,
            season: Number(body.routesSeason) || season,
            entries: body.routes,
          });
          await saveLeagueRoutes({ key, rule });
          imported.routes = rule.entries.length;
          discovery.routing = { season: rule.season, entries: rule.entries };
          await saveLeague({
            sport,
            id: slug,
            name,
            logo_url: safeLogo,
            parent_id: parentId,
            division_level: Number(body.division_level) || 1,
            discovery,
          });
        } catch (error) {
          warnings.push(`Fontes adicionais não configuradas: ${String(error?.message || "dados inválidos").slice(0, 140)}`);
        }
      }
      imported.fixtures = Number(verifiedProbe?.fixtures) || 0;
      if (!verifiedProbe?.available) warnings.push("A ESPN respondeu, mas não confirmou times/jogos para esta divisão agora. O cadastro foi criado e pode ser ajustado.");
      if (verifiedProbe?.warnings?.length) warnings.push(...verifiedProbe.warnings);

      await recordAdminActivitySafely("league_division_created", `Divisão criada: ${sport}/${slug} (${name})`);
      try { await clearAllCaches(); } catch {}
      return res.end(JSON.stringify({
        ok: true,
        league: { sport, id: slug, name, parentId },
        discovery,
        imported,
        warnings,
        message: "Divisão criada. Jogos e classificação usam o código ESPN quando disponíveis; transmissões usam o guia da liga-mãe até haver confirmação específica.",
      }));
    } catch (error) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ error: String(error?.message || "Não foi possível criar a divisão.").slice(0, 220) }));
    }
  }
  if (requestUrl.pathname === "/api/cron/divisions") {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Vercel-CDN-Cache-Control", "no-store");
    const reply = (status, body) => {
      res.statusCode = status;
      return res.end(JSON.stringify(body));
    };
    if (!pushCronAuthorized(req.headers?.authorization))
      return reply(401, { error: "Acesso restrito ao atualizador de divisões." });
    if (process.env.VERCEL_ENV === "preview")
      return reply(503, { error: "Atualização desativada no ambiente de preview." });
    if (!["GET", "POST"].includes(req.method))
      return reply(405, { error: "Use GET ou POST." });
    if (!process.env.DATABASE_URL)
      return reply(503, { error: "Banco Neon não configurado." });
    try {
      const season = Number(requestUrl.searchParams.get("season")) || undefined;
      // Keep each run inside the serverless budget; the oldest divisions rotate
      // first, so a larger catalog still gets refreshed over successive days.
      const requested = Number(requestUrl.searchParams.get("limit"));
      const limit = Number.isFinite(requested) && requested > 0
        ? Math.min(Math.floor(requested), 20)
        : 8;
      const report = await refreshSavedDivisions({ season, limit });
      return reply(200, report);
    } catch (error) {
      return reply(503, {
        error: String(error?.message || "Não foi possível atualizar as divisões.").slice(0, 200),
      });
    }
  }
  if (requestUrl.pathname === "/api/admin/league-divisions/refresh") {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Vercel-CDN-Cache-Control", "no-store");
    if (!(await adminAuthorized(req.headers?.authorization))) {
      res.statusCode = 401;
      return res.end(JSON.stringify({ error: "Acesso administrativo não autorizado." }));
    }
    if (req.method !== "POST") {
      res.statusCode = 405;
      res.setHeader("Allow", "POST");
      return res.end(JSON.stringify({ error: "Método não permitido." }));
    }
    try {
      const body = await requestJson(req, 60000);
      const sport = String(body.sport || "soccer");
      const id = String(body.id || "");
      if (!id) throw new Error("Informe a divisão que deve ser reimportada.");
      const season = Number(body.season) || undefined;
      const result = await refreshDivision({ sport, id, season });
      await recordAdminActivitySafely(
        "league_division_refreshed",
        `Divisão atualizada: ${sport}/${id}`,
      );
      try { await clearAllCaches(); } catch {}
      const { previous, current, ...refresh } = result;
      return res.end(JSON.stringify({
        ok: refresh.status !== "error",
        refresh,
        message:
          refresh.status === "error"
            ? "A fonte não respondeu; os dados anteriores foram preservados."
            : "Divisão atualizada a partir da fonte confiável.",
      }));
    } catch (error) {
      res.statusCode = 400;
      return res.end(JSON.stringify({
        error: String(error?.message || "Não foi possível atualizar a divisão.").slice(0, 220),
      }));
    }
  }
  if (requestUrl.pathname === "/api/admin/leagues") {
    res.setHeader("Cache-Control","no-store");
    if (!(await adminAuthorized(req.headers?.authorization))) {
      res.statusCode = 401;
      return res.end(JSON.stringify({ error: "Acesso administrativo não autorizado." }));
    }
    try {
      if (req.method === "GET") {
        const leagues = await leagueList();
        const settings = await listLeagueRoutes().catch(() => null);
        const flags = await runtimeProviderSettings();
        return res.end(JSON.stringify({ leagues: leagues.map(league => {
          const defaults = defaultLeagueSources(league.sport, league.id);
          if (league.id === "nbb") {
            defaults.games = defaults.games.filter(source => source === "365Scores" ? flags.nbb365 : flags.nbbLnb);
            defaults.standings = defaults.games;
          }
          const active = settings?.[league.sport + "/" + league.id]?.entries ?? [];
          return { ...league, externalStandings: !KNOCKOUT_LEAGUES.has(league.id) && league.id !== "fifa.friendly", sources: Object.fromEntries(["games", "standings"].map(type => [type,
            [...active.filter(entry => entry[type] && process.env[providers[entry.id]?.env]).map(entry => providers[entry.id].name), ...defaults[type]]])) };
        }), sourcesUnavailable: settings === null }));
      }
      if (req.method === "DELETE") {
        const sport = requestUrl.searchParams.get("sport");
        const id = requestUrl.searchParams.get("id");
        const removed = await removeLeague(sport,id);
        if (!removed) { res.statusCode=404; return res.end(JSON.stringify({error:"Liga não encontrada."})); }
        await recordAdminActivitySafely("league_deleted",`Liga excluída: ${sport}/${id}`);
        try { await clearAllCaches(); } catch {}
        return res.end(JSON.stringify({ok:true}));
      }
      if (req.method !== "PUT") {
        res.statusCode=405; res.setHeader("Allow","GET, PUT, DELETE");
        return res.end(JSON.stringify({error:"Método não permitido."}));
      }
      let body = req.body;
      if (body == null) {
        let raw = "";
        for await (const chunk of req) {
          raw += chunk;
          if (raw.length > 390000) throw new Error("Imagem muito grande.");
        }
        body = raw;
      }
      if (typeof body === "string") body = JSON.parse(body);
      if (!body || typeof body !== "object" || Array.isArray(body) || JSON.stringify(body).length > 390000)
        throw new Error("Dados inválidos ou muito grandes.");
      const saved = await saveLeague(body);
      await recordAdminActivitySafely("league_saved",`Liga salva: ${saved.sport}/${saved.id}`);
      try { await clearAllCaches(); } catch {}
      return res.end(JSON.stringify({ok:true}));
    } catch (error) {
      const message = String(error?.message || "");
      res.statusCode = /relation "sport_leagues" does not exist/.test(message) ? 503 : 400;
      return res.end(JSON.stringify({error:res.statusCode===503?"Execute a migração scripts/setup-leagues.sql no Neon antes de cadastrar ligas.":message.slice(0,200)}));
    }
  }
  if (requestUrl.pathname === "/api/admin/other-sports") {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Vercel-CDN-Cache-Control", "no-store");
    if (!(await adminAuthorized(req.headers?.authorization))) {
      res.statusCode = 401;
      return res.end(JSON.stringify({ error: "Acesso administrativo não autorizado." }));
    }
    try {
      if (req.method === "GET") {
        const sports = await listOtherSports();
        return res.end(JSON.stringify({ sports }));
      }
      if (req.method === "DELETE") {
        const id = requestUrl.searchParams.get("id");
        if (!id) {
          res.statusCode = 400;
          return res.end(JSON.stringify({ error: "Informe o ID do esporte." }));
        }
        const removed = await removeOtherSport(id);
        if (!removed) {
          res.statusCode = 404;
          return res.end(JSON.stringify({ error: "Esporte não encontrado." }));
        }
        const auditWarning = await recordAdminActivitySafely(
          "other_sport_deleted",
          `Outro esporte excluído: ${id}`,
        );
        let warning = "";
        try {
          await clearAllCaches();
        } catch {
          warning = "Esporte excluído, mas não foi possível limpar todo o cache.";
        }
        return res.end(JSON.stringify({ ok: true, deletedId: id, warning, auditWarning }));
      }
      if (req.method !== "PUT") {
        res.statusCode = 405;
        res.setHeader("Allow", "GET, PUT, DELETE");
        return res.end(JSON.stringify({ error: "Método não permitido." }));
      }
      let body = req.body;
      if (body == null) {
        let raw = "";
        for await (const chunk of req) {
          raw += chunk;
          if (raw.length > 32000) throw new Error("Dados muito grandes.");
        }
        body = raw;
      }
      if (typeof body === "string") {
        if (body.length > 32000) throw new Error("Dados muito grandes.");
        body = JSON.parse(body);
      }
      if (!body || typeof body !== "object" || Array.isArray(body))
        throw new Error("Dados inválidos.");
      const saved = await saveOtherSport(body);
      const auditWarning = await recordAdminActivitySafely(
        "other_sport_saved",
        `Outro esporte ${saved.published ? "publicado" : "salvo como rascunho"}: ${String(saved.name).slice(0, 100)} (${saved.id})`,
        saved.id,
      );
      let warning = "";
      try {
        await clearAllCaches();
      } catch {
        warning = "Esporte salvo, mas não foi possível limpar todo o cache.";
      }
      return res.end(JSON.stringify({ ok: true, sport: saved, warning, auditWarning }));
    } catch (error) {
      const message = String(error?.message || "");
      const missing =
        error?.code === "OTHER_SPORTS_MIGRATION" ||
        /relation "sport_other_sports" does not exist/.test(message);
      if (missing) {
        res.statusCode = 503;
        return res.end(
          JSON.stringify({
            error:
              "Execute a migração scripts/setup-other-sports.sql no Neon antes de cadastrar outros esportes.",
          }),
        );
      }
      if (!process.env.DATABASE_URL || message === "Banco Neon não configurado.") {
        res.statusCode = 503;
        return res.end(JSON.stringify({ error: "Banco Neon não configurado." }));
      }
      if (error?.validation) {
        res.statusCode = 400;
        return res.end(JSON.stringify({ error: message }));
      }
      console.error("Falha nos outros esportes:", error.code ?? error.name);
      res.statusCode = 502;
      return res.end(
        JSON.stringify({
          error: "Não foi possível salvar ou consultar os outros esportes.",
        }),
      );
    }
  }
  if (requestUrl.pathname === "/api/admin/players") {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Vercel-CDN-Cache-Control", "no-store");
    res.setHeader("Vary", "Authorization");
    const reply = (status, body) => {
      res.statusCode = status;
      return res.end(JSON.stringify(body));
    };
    if (!(await adminAuthorized(req.headers?.authorization)))
      return reply(req.headers?.authorization ? 403 : 401, {
        error: "Acesso administrativo necessário.",
      });
    if (!process.env.DATABASE_URL)
      return reply(503, {
        error: "Configure o Neon para gerenciar o cadastro de jogadores.",
      });
    try {
      if (req.method === "GET") {
        const id = requestUrl.searchParams.get("id");
        if (id) {
          const player = await readCuratedPlayerRow(id);
          if (!player)
            return reply(404, { error: "Jogador ainda não cadastrado." });
          return reply(200, { player, writable: true });
        }
        const players = await listCuratedPlayers({
          team: requestUrl.searchParams.get("team") ?? "",
          q: requestUrl.searchParams.get("q") ?? "",
        });
        const teams = [
          ...new Set(players.map((player) => player.teamName).filter(Boolean)),
        ].sort((a, b) => a.localeCompare(b, "pt-BR"));
        return reply(200, { players, teams, writable: true });
      }
      if (req.method === "POST") {
        const input = await requestJson(req, 20_000);
        if (input.action === "roster") {
          const result = await importEspnRoster(input.teamId, input.league);
          await clearAllCaches();
          await recordAdminActivitySafely(
            "configuration",
            `Elenco de ${result.team} importado (${result.imported} jogadores).`,
          );
          return reply(200, { ...result, writable: true });
        }
        const result = await importCuratedPlayer(input);
        await clearAllCaches();
        await recordAdminActivitySafely(
          "configuration",
          `Jogador ${result.player.name} importado para o cadastro.`,
        );
        return reply(200, { ...result, writable: true });
      }
      if (req.method === "DELETE") {
        const removed = await deleteCuratedPlayer(
          requestUrl.searchParams.get("id"),
        );
        if (!removed)
          return reply(404, { error: "Jogador ainda não cadastrado." });
        await clearAllCaches();
        await recordAdminActivitySafely(
          "configuration",
          `Jogador ${removed.name} removido do cadastro.`,
        );
        return reply(200, { removed, writable: true });
      }
      if (req.method !== "PUT")
        return reply(405, { error: "Use GET, POST, PUT ou DELETE." });
      const saved = await saveCuratedPlayer(await requestJson(req, 20_000), {
        replace: true,
      });
      await clearAllCaches();
      await recordAdminActivitySafely(
        "configuration",
        `Cadastro de ${saved.name} atualizado.`,
      );
      return reply(200, { player: saved, writable: true });
    } catch (error) {
      if (error?.provider)
        return reply(502, { error: error.message });
      if (error?.code === "42P01")
        return reply(503, {
          error:
            "Execute a migração scripts/setup-players.sql no Neon antes de cadastrar jogadores.",
        });
      if (error?.validation)
        return reply(400, { error: error.message });
      console.error("Falha no cadastro de jogadores:", error.code ?? error.name);
      return reply(400, {
        error:
          error instanceof Error
            ? error.message
            : "Não foi possível salvar o cadastro do jogador.",
      });
    }
  }
  if (requestUrl.pathname === "/api/admin/teams") {
    res.setHeader("Cache-Control", "no-store");
    if (
      !process.env.ADMIN_ACCESS_KEY ||
      process.env.ADMIN_ACCESS_KEY.length < 32
    ) {
      res.statusCode = 503;
      return res.end(
        JSON.stringify({
          error: "Acesso administrativo ainda não configurado.",
        }),
      );
    }
    if (!(await adminAuthorized(req.headers?.authorization))) {
      res.statusCode = 401;
      return res.end(JSON.stringify({ error: "Chave de acesso inválida." }));
    }
    try {
      if (req.method === "GET") {
        const teams = await listTeams();
        res.statusCode = 200;
        return res.end(JSON.stringify({ teams }));
      }
      if (req.method === "DELETE") {
        const id = requestUrl.searchParams.get("id");
        if (!id) {
          res.statusCode = 400;
          return res.end(JSON.stringify({ error: "Informe o ID do time." }));
        }
        const deleted = await deleteTeam(id);
        if (!deleted) {
          res.statusCode = 404;
          return res.end(JSON.stringify({ error: "Time não encontrado." }));
        }
        const auditWarning = await recordAdminActivitySafely(
          "team_deleted",
          `Time excluído: ${String(deleted.name).slice(0, 100)} (${deleted.id})`,
        );
        let warning = "";
        try {
          await clearAllCaches();
        } catch {
          warning = "Time excluído, mas não foi possível limpar todo o cache.";
        }
        res.statusCode = 200;
        return res.end(JSON.stringify({ ok: true, deletedId: deleted.id, warning, auditWarning }));
      }
      if (req.method !== "PUT") {
        res.statusCode = 405;
        res.setHeader("Allow", "GET, PUT, DELETE");
        return res.end(JSON.stringify({ error: "Método não permitido." }));
      }
      let body = req.body;
      if (body == null) {
        let str = "";
        for await (const chunk of req) {
          str += chunk;
          if (str.length > 32000) throw new Error("Dados muito grandes.");
        }
        body = str;
      }
      if (typeof body === "string") {
        if (body.length > 32000) throw new Error("Dados muito grandes.");
        body = JSON.parse(body);
      }
      if (!body || typeof body !== "object" || Array.isArray(body))
        throw new Error("Dados inválidos.");
      if (JSON.stringify(body).length > 32000)
        throw new Error("Dados muito grandes.");
      await saveTeam(body);
      const auditWarning = await recordAdminActivitySafely(
        "team_saved",
        `Perfil do time atualizado: ${String(body.name || "Time").slice(0, 100)}`,
      );
      try {
        await clearAllCaches();
      } catch {
        res.statusCode = 200;
        return res.end(
          JSON.stringify({
            ok: true,
            warning:
              "Time salvo, mas não foi possível limpar todo o cache. Use o botão Limpar cache para tentar novamente.",
            auditWarning,
          }),
        );
      }
      res.statusCode = 200;
      return res.end(JSON.stringify({ ok: true, auditWarning }));
    } catch (error) {
      res.statusCode =
        error.message === "Banco Neon não configurado." ? 503 : 400;
      return res.end(
        JSON.stringify({
          error: !process.env.DATABASE_URL
            ? "Banco Neon não configurado."
            : error.message ===
                  "Este ID já pertence a um time de outro esporte." ||
                error.message.startsWith("Confira os títulos:") ||
                error.message === "Os links devem usar HTTPS." ||
                error.message === "Informe URLs válidas." ||
                error.message === "Dados muito grandes."
              ? error.message
              : "Não foi possível salvar ou consultar os times. Confira os dados e a configuração do banco.",
        }),
      );
    }
  }
  if (requestUrl.pathname === "/api/admin/featured") {
    res.setHeader("Cache-Control", "no-store");
    if (
      !process.env.ADMIN_ACCESS_KEY ||
      process.env.ADMIN_ACCESS_KEY.length < 32
    ) {
      res.statusCode = 503;
      return res.end(
        JSON.stringify({
          error: "Acesso administrativo ainda não configurado.",
        }),
      );
    }
    if (!(await adminAuthorized(req.headers?.authorization))) {
      res.statusCode = 401;
      return res.end(JSON.stringify({ error: "Chave de acesso inválida." }));
    }
    try {
      if (req.method === "GET") {
        res.statusCode = 200;
        return res.end(JSON.stringify({ ok: true }));
      }
      if (req.method !== "PUT") {
        res.statusCode = 405;
        res.setHeader("Allow", "GET, PUT");
        return res.end(JSON.stringify({ error: "Método não permitido." }));
      }
      let payload = req.body;
      if (payload == null) {
        let body = "";
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 4096) throw new Error("Dados muito grandes.");
        }
        payload = body;
      }
      if (typeof payload === "string") {
        if (payload.length > 4096) throw new Error("Dados muito grandes.");
        payload = JSON.parse(payload);
      }
      const { date, key } = payload;
      if (!validDate(date) || (key !== null && !validKey(key))) {
        res.statusCode = 400;
        return res.end(JSON.stringify({ error: "Data ou partida inválida." }));
      }
      let showcase;
      try { showcase=validateShowcase(payload.showcase); }
      catch(error){res.statusCode=400;return res.end(JSON.stringify({error:error.message}));}
      if(showcase && key===null){res.statusCode=400;return res.end(JSON.stringify({error:'Escolha a partida da vitrine antes de salvar o vídeo.'}));}
      if (key !== null) {
        const results = await scoreboard(date);
        const match=results.matches.find((m) => `${m.sport}/${m.league}/${m.id}`===key);
        if (
          !match
        ) {
          res.statusCode = 400;
          return res.end(
            JSON.stringify({ error: "A partida não consta nesta data." }),
          );
        }
        if(showcase)showcase=showcaseForMatch(showcase,match);
      }
      await saveFeatured(date, key, showcase);
      const warning = await recordAdminActivitySafely(
        "featured_saved",
        key ? "Jogo do Dia atualizado." : "Destaque do dia removido.",
        key,
      );
      res.statusCode = 200;
      return res.end(JSON.stringify({ date, key, showcase, warning }));
    } catch (error) {
      res.statusCode = 502;
      return res.end(
        JSON.stringify({ error: "Não foi possível salvar o destaque." }),
      );
    }
  }
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.statusCode = 405;
    res.end(JSON.stringify({ error: "Apenas leitura (GET)." }));
    return;
  }
  try {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/api/index" && url.searchParams.has("path"))
      url.pathname = "/api/" + url.searchParams.get("path");
    const [status, body] = await route(url);
    res.statusCode = status;
    const ttl =
      status === 200 && !req.headers?.authorization
        ? responseTtl(url, body)
        : 0;
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Vercel-CDN-Cache-Control", "no-store");
    if (ttl > 0) {
      res.setHeader("Vercel-CDN-Cache-Control", `public, max-age=${ttl}`);
      res.setHeader("Vercel-Cache-Tag", CACHE_TAG);
    }
    res.end(JSON.stringify(body));
  } catch (error) {
    res.statusCode = 502;
    res.setHeader("Cache-Control", "no-store");
    res.end(
      JSON.stringify({ error: error.message || "Falha ao consultar a fonte." }),
    );
  }
}
