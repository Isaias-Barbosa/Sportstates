import { dayInBrazil, normalizeEvent, normalizeSummary } from "./data.mjs";
import { confirmedMatchWatch } from "./watch.mjs";

export const INTERCONTINENTAL_LEAGUE = "fifa.intercontinental";
export const INTERCONTINENTAL_NAME = "Mundial de Clubes FIFA";
export const intercontinentalSnapshotAt = "2026-12-08T12:00:00Z";
const REVIEWED_AT = "2026-12-08";
const BROADCAST_SOURCE =
  "https://ge.globo.com/futebol/futebol-internacional/noticia/2026/12/01/copa-intercontinental-veja-datas-e-possiveis-rivais-do-palmeiras.ghtml";
const FIXTURE_SOURCE =
  "https://www.fifa.com/en/articles/match-schedule-announced-qatar-2026";
const CAZE_SOURCE = "https://www.youtube.com/@CazeTV/streams";

const TEAMS = {
  palmeiras: {
    id: "2029",
    name: "Palmeiras",
    short: "PAL",
    logo: "https://a.espncdn.com/i/teamlogos/soccer/500/2029.png",
  },
  toluca: {
    id: "223",
    name: "Toluca",
    short: "TOL",
    logo: "https://a.espncdn.com/i/teamlogos/soccer/500/223.png",
  },
  psg: {
    id: "160",
    name: "Paris Saint-Germain",
    short: "PSG",
    logo: "https://a.espncdn.com/i/teamlogos/soccer/500/160.png",
  },
  sundowns: {
    id: "7084",
    name: "Mamelodi Sundowns",
    short: "SUN",
    logo: "https://a.espncdn.com/i/teamlogos/soccer/500/7084.png",
  },
  alAhli: {
    id: "8346",
    name: "Al Ahli",
    short: "AHL",
    logo: "https://a.espncdn.com/i/teamlogos/soccer/500/8346.png",
  },
  auckland: {
    id: "22344",
    name: "Auckland FC",
    short: "AUC",
    logo: "https://a.espncdn.com/i/teamlogos/soccer/500/22344.png",
  },
};
const TBD = { id: "", name: "A definir", short: "", logo: null };

const FIXTURES = [
  {
    id: "9000001",
    date: "2026-08-26T15:00:00Z",
    phaseId: "africa-asia-pacific-playoff",
    phaseName: "Play-off África-Ásia-Pacífico",
    home: "alAhli",
    away: "auckland",
    homeScore: 1,
    awayScore: 0,
    state: "finished",
    venue: "King Abdullah Sports City, Jidá",
    broadcasts: ["CazéTV"],
    broadcastSource: CAZE_SOURCE,
  },
  {
    id: "9000002",
    date: "2026-09-19T16:00:00Z",
    phaseId: "africa-asia-pacific-cup",
    phaseName: "Copa África-Ásia-Pacífico",
    home: "sundowns",
    away: "alAhli",
    homeScore: 2,
    awayScore: 1,
    state: "finished",
    venue: "Loftus Versfeld, Pretória",
    broadcasts: ["CazéTV"],
    broadcastSource: CAZE_SOURCE,
  },
  {
    id: "9000003",
    date: "2026-12-09T17:00:00Z",
    phaseId: "derby-das-americas",
    phaseName: "Dérbi das Américas",
    home: "palmeiras",
    away: "toluca",
    state: "scheduled",
    venue: "Estádio Jassim Bin Hamad, Doha",
    broadcasts: ["Globo", "SporTV", "GE TV", "Globoplay", "CazéTV"],
    broadcastSource: BROADCAST_SOURCE,
  },
  {
    id: "9000004",
    date: "2026-12-12T17:00:00Z",
    phaseId: "challenger-cup",
    phaseName: "Copa Challenger",
    home: "sundowns",
    away: "tbd",
    note: "Vencedor de Palmeiras x Toluca",
    state: "scheduled",
    venue: "Estádio Jassim Bin Hamad, Doha",
    broadcasts: ["CazéTV"],
    broadcastSource: CAZE_SOURCE,
  },
  {
    id: "9000005",
    date: "2026-12-16T16:00:00Z",
    phaseId: "final",
    phaseName: "Final",
    home: "psg",
    away: "tbd",
    note: "Vencedor da Copa Challenger",
    state: "scheduled",
    venue: "Estádio Ahmad Bin Ali, Al Rayyan",
    broadcasts: ["Globo", "SporTV", "GE TV", "Globoplay", "CazéTV"],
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

const teamFor = (key) => (key === "tbd" ? TBD : TEAMS[key] || TBD);

function competitor(side, key, score, finished) {
  const team = teamFor(key);
  return {
    homeAway: side,
    team: {
      id: team.id,
      displayName: team.name,
      abbreviation: team.short,
      logo: team.logo,
    },
    score: finished && score != null ? String(score) : null,
    winner: false,
  };
}

function eventFor(fixture) {
  const finished = fixture.state === "finished";
  const home = teamFor(fixture.home);
  const away = teamFor(fixture.away);
  const competitors = [
    competitor("home", fixture.home, fixture.homeScore, finished),
    competitor("away", fixture.away, fixture.awayScore, finished),
  ];
  if (finished) {
    const homeWon = Number(fixture.homeScore) > Number(fixture.awayScore);
    competitors[0].winner = homeWon;
    competitors[1].winner = !homeWon;
  }
  return {
    id: fixture.id,
    date: fixture.date,
    name: `${home.name} x ${away.name}`,
    season: {
      year: 2026,
      slug: fixture.phaseId,
      type: { name: fixture.phaseName },
    },
    competitions: [
      {
        date: fixture.date,
        competitors,
        venue: { fullName: fixture.venue },
        status: {
          type: {
            state: finished ? "post" : "pre",
            completed: finished,
            name: finished ? "STATUS_FULL_TIME" : "STATUS_SCHEDULED",
            description: finished ? "Encerrado" : "Agendado",
            shortDetail: finished ? "Encerrado" : "Agendado",
          },
          displayClock: "",
          period: 0,
        },
        broadcasts: [
          { country: "BR", names: fixture.broadcasts || [] },
        ],
        timeValid: true,
      },
    ],
    sourceUrl: FIXTURE_SOURCE,
  };
}

const MATCHES = new Map(
  FIXTURES.map((fixture) => {
    const match = normalizeEvent(
      eventFor(fixture),
      "soccer",
      INTERCONTINENTAL_LEAGUE,
      INTERCONTINENTAL_NAME,
    );
    return [
      fixture.id,
      {
        ...match,
        watch: confirmedMatchWatch(
          fixture.broadcasts || [],
          fixture.broadcastSource || BROADCAST_SOURCE,
          REVIEWED_AT,
        ),
        sourceUrl: FIXTURE_SOURCE,
      },
    ];
  }),
);

export const isIntercontinentalCup = (league) =>
  league === INTERCONTINENTAL_LEAGUE;

export function intercontinentalGames({ date, month } = {}) {
  return [...MATCHES.values()].filter(
    (match) =>
      (!date || dayInBrazil(match.date) === date) &&
      (!month || dayInBrazil(match.date).startsWith(month)),
  );
}

function roundFixture(fixture) {
  const home = teamFor(fixture.home);
  const away = teamFor(fixture.away);
  const finished = fixture.state === "finished";
  return {
    id: fixture.id,
    date: fixture.date,
    timeConfirmed: true,
    home: {
      id: home.id,
      name: home.name,
      logo: home.logo,
      score: finished && fixture.homeScore != null ? String(fixture.homeScore) : null,
      penalties: null,
    },
    away: {
      id: away.id,
      name: away.id ? away.name : fixture.note || away.name,
      logo: away.logo,
      score: finished && fixture.awayScore != null ? String(fixture.awayScore) : null,
      penalties: null,
    },
    state: fixture.state,
    statusName: finished ? "STATUS_FULL_TIME" : "STATUS_SCHEDULED",
    clock: "",
    leg: null,
  };
}

export function intercontinentalRounds() {
  return PHASES.map(([id, name]) => ({
    id,
    name,
    fixtures: FIXTURES.filter((fixture) => fixture.phaseId === id).map(
      roundFixture,
    ),
  }));
}

export function intercontinentalStandings() {
  return {
    sport: "soccer",
    league: INTERCONTINENTAL_LEAGUE,
    name: INTERCONTINENTAL_NAME,
    groups: [],
    rounds: intercontinentalRounds(),
    currentRound: "derby-das-americas",
    season: { year: 2026, name: "2026" },
    stale: false,
    fetchedAt: intercontinentalSnapshotAt,
    source: "FIFA · calendário oficial e transmissões verificadas",
    warnings: [],
  };
}

export function intercontinentalDetail(id) {
  const fixture = FIXTURES.find((item) => item.id === String(id));
  const match = MATCHES.get(String(id));
  if (!fixture || !match) return null;
  const detail = normalizeSummary(
    { header: eventFor(fixture) },
    "soccer",
    INTERCONTINENTAL_LEAGUE,
    INTERCONTINENTAL_NAME,
  );
  return {
    ...detail,
    match,
    warnings: [
      "Calendário, mando de campo e transmissões organizados localmente a partir das fontes oficiais. Lances e escalações dependem da publicação da FIFA.",
    ],
    source: "FIFA · calendário oficial e transmissões verificadas",
    fetchedAt: intercontinentalSnapshotAt,
    stale: false,
  };
}

export function intercontinentalHeadToHead() {
  return {
    matches: [],
    partial: true,
    source: "FIFA · calendário do Mundial de Clubes 2026",
  };
}
