import { dayInBrazil, normalizeEvent, normalizeSummary } from "./data.mjs";
import { confirmedMatchWatch } from "./watch.mjs";
import { createCache } from "./cache.mjs";

const cached = createCache();
export const INTERCONTINENTAL_LEAGUE = "fifa.intercontinental";
export const INTERCONTINENTAL_NAME = "Mundial de Clubes FIFA";
export const intercontinentalSnapshotAt = "2026-12-08T12:00:00Z";
const REVIEWED_AT = "2026-12-08";
const BROADCAST_SOURCE =
  "https://ge.globo.com/futebol/futebol-internacional/noticia/2026/12/01/copa-intercontinental-veja-datas-e-possiveis-rivais-do-palmeiras.ghtml";
const FIXTURE_SOURCE =
  "https://www.fifa.com/en/articles/match-schedule-announced-qatar-2026";
const CAZE_SOURCE = "https://www.youtube.com/@CazeTV/streams";
const ESPN_SCOREBOARD =
  "https://site.api.espn.com/apis/site/v2/sports/soccer/fifa.intercontinental_cup/scoreboard?dates=2026&lang=pt&region=br";

export const isIntercontinentalCup = (league) =>
  league === INTERCONTINENTAL_LEAGUE;

const LOCAL_FIXTURES = [
  {
    id: "9000001",
    espnId: "401909659",
    phaseId: "africa-asia-pacific-playoff",
    phaseName: "Play-off África-Ásia-Pacífico",
    broadcasts: ["CazeTV"],
    broadcastSource: CAZE_SOURCE,
  },
  {
    id: "9000002",
    espnId: "401913270",
    phaseId: "africa-asia-pacific-cup",
    phaseName: "Copa África-Ásia-Pacífico",
    broadcasts: ["CazeTV"],
    broadcastSource: CAZE_SOURCE,
  },
  {
    id: "9000003",
    espnId: "401931552",
    phaseId: "derby-das-americas",
    phaseName: "Dérbi das Américas",
    broadcasts: ["Globo", "SporTV", "GE TV", "Globoplay", "CazeTV"],
    broadcastSource: BROADCAST_SOURCE,
  },
  {
    id: "9000004",
    espnId: "401931575",
    phaseId: "challenger-cup",
    phaseName: "Copa Challenger",
    broadcasts: ["CazeTV"],
    broadcastSource: CAZE_SOURCE,
  },
  {
    id: "9000005",
    espnId: "401931554",
    phaseId: "final",
    phaseName: "Final",
    broadcasts: ["Globo", "SporTV", "GE TV", "Globoplay", "CazeTV"],
    broadcastSource: BROADCAST_SOURCE,
  },
];

const PHASES = [
  ["africa-asia-pacific-playoff", "Play-off África-Ásia-Pacífico"],
  ["africa-asia-pacific-cup", "Copa África-Ásia-Pacífico"],
  ["derby-das-americas", "Dérbi das Américas"],
  ["challenger-cup", "Copa Challenger"],
  ["final", "Final"],
];

async function fetchEspn() {
  const r = await cached(
    "soccer:intercontinental:espn:scoreboard:v1",
    (raw) => {
      const events = raw?.events || [];
      return events.some((e) => e?.status?.type?.state === "in") ? 15000 : 60000;
    },
    async () => {
      const res = await fetch(ESPN_SCOREBOARD, {
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw Error("Placar da Copa Intercontinental indisponível.");
      return res.json();
    },
    120000,
  );
  return r;
}

function localMetaForEspn(espnEvent) {
  const id = String(espnEvent?.id || "");
  const byId = LOCAL_FIXTURES.find((f) => f.espnId === id);
  if (byId) return byId;
  const comp = espnEvent?.competitions?.[0];
  const ids = new Set((comp?.competitors || []).map((c) => String(c?.team?.id || c?.id || "")));
  const date = String(espnEvent?.date || "").slice(0, 10);
  if (ids.has("2029") && ids.has("223")) return LOCAL_FIXTURES.find((f) => f.id === "9000003") || null;
  if (date === "2026-12-12") return LOCAL_FIXTURES.find((f) => f.id === "9000004") || null;
  if (ids.has("160")) return LOCAL_FIXTURES.find((f) => f.id === "9000005") || null;
  return null;
}

function mergeEvent(espnEvent, meta) {
  const match = normalizeEvent(
    { ...espnEvent, id: meta.id },
    "soccer",
    INTERCONTINENTAL_LEAGUE,
    INTERCONTINENTAL_NAME,
  );
  return {
    ...match,
    watch: confirmedMatchWatch(meta.broadcasts || [], meta.broadcastSource || BROADCAST_SOURCE, REVIEWED_AT),
    sourceUrl: FIXTURE_SOURCE,
    phaseId: meta.phaseId,
    phaseName: meta.phaseName,
    espnId: String(espnEvent?.id || meta.espnId || ""),
  };
}

async function mergedMatches() {
  const r = await fetchEspn();
  const events = Array.isArray(r.value?.events) ? r.value.events : [];
  const byLocalId = new Map();
  for (const event of events) {
    const meta = localMetaForEspn(event);
    if (!meta) continue;
    byLocalId.set(meta.id, mergeEvent(event, meta));
  }
  return { matches: [...byLocalId.values()], at: r.at, stale: r.stale };
}

export async function intercontinentalGames({ date, month } = {}) {
  const { matches, at, stale } = await mergedMatches();
  return {
    matches: matches.filter(
      (match) =>
        (!date || dayInBrazil(match.date) === date) &&
        (!month || dayInBrazil(match.date).startsWith(month)),
    ),
    at,
    stale,
  };
}

export async function intercontinentalRounds() {
  const { matches } = await mergedMatches();
  return PHASES.map(([id, name]) => ({
    id,
    name,
    fixtures: matches
      .filter((match) => match.phaseId === id)
      .sort((a, b) => String(a.date).localeCompare(String(b.date)))
      .map(roundFixture),
  }));
}

function roundFixture(match) {
  const home = match.home || {};
  const away = match.away || {};
  const finished = match.state === "finished";
  const score = (team) => (finished && team.score != null ? String(team.score) : null);
  return {
    id: match.id,
    date: match.date,
    timeConfirmed: true,
    home: {
      id: home.id || "",
      name: home.name || "A definir",
      logo: home.logo || null,
      score: score(home),
      penalties: home.penalties ?? null,
    },
    away: {
      id: away.id || "",
      name: away.name || "A definir",
      logo: away.logo || null,
      score: score(away),
      penalties: away.penalties ?? null,
    },
    state: match.state,
    statusName: match.statusName || (finished ? "STATUS_FULL_TIME" : "STATUS_SCHEDULED"),
    clock: match.clock || "",
    leg: null,
  };
}

export async function intercontinentalStandings() {
  const { matches, at, stale } = await mergedMatches();
  const byPhase = new Map();
  for (const match of matches) {
    const key = match.phaseId || "other";
    if (!byPhase.has(key)) byPhase.set(key, []);
    byPhase.get(key).push(match);
  }
  const live = matches.find((m) => m.state === "live");
  const next = matches.find((m) => m.state === "scheduled");
  return {
    sport: "soccer",
    league: INTERCONTINENTAL_LEAGUE,
    name: INTERCONTINENTAL_NAME,
    groups: [],
    rounds: PHASES.map(([id, name]) => ({
      id,
      name,
      fixtures: (byPhase.get(id) || []).sort((a, b) => String(a.date).localeCompare(String(b.date))).map(roundFixture),
    })),
    currentRound: live?.phaseId || next?.phaseId || "final",
    season: { year: 2026, name: "2026" },
    stale,
    fetchedAt: new Date(at).toISOString(),
    source: "ESPN · placar e fases; transmissões verificadas no Brasil",
    warnings: [],
  };
}

export async function intercontinentalDetail(id) {
  const { matches, at, stale } = await mergedMatches();
  const match = matches.find((m) => String(m.id) === String(id));
  if (!match) return null;
  const meta = LOCAL_FIXTURES.find((f) => f.id === String(id)) || localMetaForEspn({ id: match.espnId });
  const espnId = match.espnId || meta?.espnId;
  if (espnId) {
    try {
      const res = await fetch(
        `https://site.web.api.espn.com/apis/site/v2/sports/soccer/fifa.intercontinental_cup/summary?event=${encodeURIComponent(espnId)}&lang=pt&region=br`,
        { cache: "no-store", signal: AbortSignal.timeout(10000), headers: { Accept: "application/json" } },
      );
      if (res.ok) {
        const raw = await res.json();
        const detail = normalizeSummary(raw, "soccer", INTERCONTINENTAL_LEAGUE, INTERCONTINENTAL_NAME);
        return {
          ...detail,
          match: { ...detail.match, id: match.id, watch: match.watch, sourceUrl: FIXTURE_SOURCE, phaseId: match.phaseId, phaseName: match.phaseName, espnId },
          source: "ESPN · Copa Intercontinental FIFA; transmissões verificadas no Brasil",
          fetchedAt: new Date(at).toISOString(),
          stale,
        };
      }
    } catch {
      // fall back to merged scoreboard match below
    }
  }
  return {
    match,
    events: [],
    statistics: [],
    lineups: [],
    highlights: { winnerId: match.home?.winner ? match.home.id : match.away?.winner ? match.away.id : null, penalties: false, home: [], away: [] },
    warnings: [],
    source: "ESPN · Copa Intercontinental FIFA; transmissões verificadas no Brasil",
    fetchedAt: new Date(at).toISOString(),
    stale,
  };
}

export async function intercontinentalHeadToHead() {
  return {
    matches: [],
    partial: true,
    source: "ESPN · Copa Intercontinental FIFA",
  };
}
