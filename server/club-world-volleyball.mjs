import { dayInBrazil } from "./data.mjs";
import { confirmedMatchWatch } from "./watch.mjs";

export const CLUB_WORLD_WOMEN_LEAGUE = "club-world-women";
export const CLUB_WORLD_WOMEN_NAME = "Mundial de Clubes Feminino";
export const clubWorldWomenSnapshotAt = "2026-12-08T12:00:00Z";
const REVIEWED_AT = "2026-12-08";
const VENUE = "Ginásio Wlamir Marques, São Paulo";
const SOURCE_URL =
  "https://www.volleyballworld.com/volleyball/competitions/club-world-championship-women/schedule";
const BROADCAST_SOURCE =
  "https://www.otempo.com.br/sports/volei/2026/12/7/mundial-de-clubes-de-volei-feminino-comeca-em-sp-veja-tabela-e-onde-assistir";

const VBTV = {
  id: "vbtv",
  name: "VBTV · Volleyball World",
  badge: "VBTV",
  url: "https://tv.volleyballworld.com/",
  access: "subscription",
  kind: "platform",
  sourceUrl: "https://tv.volleyballworld.com/",
  note:
    "Streaming oficial da Volleyball World. Confira a disponibilidade do torneio no Brasil e o plano necessário.",
};

const TEAMS = {
  osasco: {
    id: "osasco",
    name: "Osasco São Cristóvão Saúde",
    short: "OSA",
    logo: "https://assets.volleystation.com/website/teams/2253029/badge.png",
    group: "A",
  },
  eczacibasi: {
    id: "eczacibasi",
    name: "Eczacıbaşı Dynavit",
    short: "ECZ",
    logo: null,
    group: "A",
  },
  nec: {
    id: "nec-red-rockets",
    name: "NEC Red Rockets Kawasaki",
    short: "NEC",
    logo: null,
    group: "A",
  },
  alianza: {
    id: "alianza-lima",
    name: "Alianza Lima",
    short: "ALI",
    logo: null,
    group: "A",
  },
  sesi: {
    id: "sesi-bauru",
    name: "Sesi Bauru",
    short: "SES",
    logo: "https://assets.volleystation.com/website/teams/2253037/badge.png",
    group: "B",
  },
  vakifbank: {
    id: "vakifbank",
    name: "VakıfBank",
    short: "VAK",
    logo: null,
    group: "B",
  },
  zhetysu: {
    id: "zhetysu",
    name: "Zhetysu",
    short: "ZHE",
    logo: null,
    group: "B",
  },
  alAhly: {
    id: "al-ahly",
    name: "Al Ahly",
    short: "AHL",
    logo: null,
    group: "B",
  },
};
const PENDING = {
  "1a": { id: "", name: "1º do Grupo A", short: "", logo: null },
  "2a": { id: "", name: "2º do Grupo A", short: "", logo: null },
  "1b": { id: "", name: "1º do Grupo B", short: "", logo: null },
  "2b": { id: "", name: "2º do Grupo B", short: "", logo: null },
  "winner-sf1": { id: "", name: "Vencedor da semifinal 1", short: "", logo: null },
  "winner-sf2": { id: "", name: "Vencedor da semifinal 2", short: "", logo: null },
  "loser-sf1": { id: "", name: "Perdedor da semifinal 1", short: "", logo: null },
  "loser-sf2": { id: "", name: "Perdedor da semifinal 2", short: "", logo: null },
};

const DATE_0808 = "2026-12-08";
const DATE_0908 = "2026-12-09";
const DATE_1012 = "2026-12-10";
const DATE_1212 = "2026-12-12";
const DATE_1312 = "2026-12-13";

const SPORTV2 = "SporTV 2";
const GETV = "GE TV";
const VBTV_NAME = "VBTV";
const ALL_CHANNELS = [SPORTV2, GETV, VBTV_NAME];

const FIXTURES = [
  // 8 de dezembro · Grupo A e B
  groupMatch("8000001", `${DATE_0808}T13:00:00Z`, "nec", "eczacibasi", "Grupo A", [SPORTV2, VBTV_NAME]),
  groupMatch("8000002", `${DATE_0808}T16:30:00Z`, "vakifbank", "zhetysu", "Grupo B", [SPORTV2, VBTV_NAME]),
  groupMatch("8000003", `${DATE_0808}T20:00:00Z`, "sesi", "alAhly", "Grupo B", [SPORTV2, GETV, VBTV_NAME]),
  groupMatch("8000004", `${DATE_0808}T23:30:00Z`, "osasco", "alianza", "Grupo A", [SPORTV2, GETV, VBTV_NAME]),
  // 9 de dezembro
  groupMatch("8000005", `${DATE_0908}T13:00:00Z`, "vakifbank", "alAhly", "Grupo B", [SPORTV2, VBTV_NAME]),
  groupMatch("8000006", `${DATE_0908}T16:30:00Z`, "nec", "alianza", "Grupo A", [SPORTV2, VBTV_NAME]),
  groupMatch("8000007", `${DATE_0908}T20:00:00Z`, "sesi", "zhetysu", "Grupo B", [GETV, VBTV_NAME]),
  groupMatch("8000008", `${DATE_0908}T23:30:00Z`, "osasco", "eczacibasi", "Grupo A", [GETV, VBTV_NAME]),
  // 10 de dezembro
  groupMatch("8000009", `${DATE_1012}T13:00:00Z`, "alAhly", "zhetysu", "Grupo B", [SPORTV2, VBTV_NAME]),
  groupMatch("8000010", `${DATE_1012}T16:30:00Z`, "eczacibasi", "alianza", "Grupo A", [SPORTV2, VBTV_NAME]),
  groupMatch("8000011", `${DATE_1012}T20:00:00Z`, "vakifbank", "sesi", "Grupo B", [SPORTV2, GETV, VBTV_NAME]),
  groupMatch("8000012", `${DATE_1012}T23:30:00Z`, "osasco", "nec", "Grupo A", [GETV, VBTV_NAME]),
  // Fase final
  fixture("8000013", `${DATE_1212}T19:00:00Z`, "1b", "2a", "Semifinal", ALL_CHANNELS),
  fixture("8000014", `${DATE_1212}T23:00:00Z`, "1a", "2b", "Semifinal", ALL_CHANNELS),
  fixture("8000015", `${DATE_1312}T19:00:00Z`, "loser-sf1", "loser-sf2", "Disputa de terceiro lugar", [GETV, VBTV_NAME]),
  fixture("8000016", `${DATE_1312}T23:00:00Z`, "winner-sf1", "winner-sf2", "Final", ALL_CHANNELS),
];

function fixture(id, date, home, away, round, broadcasts, state = "scheduled") {
  return { id, date, home, away, round, broadcasts, state };
}

function groupMatch(id, date, home, away, group, broadcasts) {
  return fixture(
    id,
    date,
    home,
    away,
    `Fase de grupos · ${group}`,
    broadcasts,
  );
}

const teamFor = (key) => TEAMS[key] || PENDING[key] || PENDING["1a"];

function side(team) {
  return {
    id: team.id,
    name: team.name,
    short: team.short,
    logo: team.logo,
    score: null,
    penalties: null,
    winner: false,
  };
}

function matchFor(fixture) {
  const home = teamFor(fixture.home);
  const away = teamFor(fixture.away);
  const names = fixture.broadcasts;
  const match = {
    id: fixture.id,
    sport: "volleyball",
    league: CLUB_WORLD_WOMEN_LEAGUE,
    leagueName: CLUB_WORLD_WOMEN_NAME,
    date: fixture.date,
    name: `${home.name} x ${away.name}`,
    home: side(home),
    away: side(away),
    state: fixture.state,
    statusName:
      fixture.state === "finished" ? "STATUS_FINAL" : "STATUS_SCHEDULED",
    status: fixture.state === "finished" ? "Encerrado" : "Agendado",
    clock: "",
    period: 0,
    venue: VENUE,
    round: fixture.round,
    setScores: [],
    sourceUrl: SOURCE_URL,
    seasonType: 2,
  };
  return {
    ...match,
    watch: confirmedMatchWatch(names, BROADCAST_SOURCE, REVIEWED_AT, [VBTV]),
  };
}

const MATCHES = new Map(FIXTURES.map((fixture) => [fixture.id, matchFor(fixture)]));

export const isClubWorldWomen = (league) =>
  league === CLUB_WORLD_WOMEN_LEAGUE;

export function clubWorldWomenGames({ date, month } = {}) {
  return [...MATCHES.values()].filter(
    (match) =>
      (!date || dayInBrazil(match.date) === date) &&
      (!month || dayInBrazil(match.date).startsWith(month)),
  );
}

export function clubWorldWomenDetail(id) {
  const match = MATCHES.get(String(id));
  if (!match) return null;
  return {
    match,
    events: [],
    statistics: [],
    lineups: [],
    highlights: {
      winnerId: null,
      penalties: false,
      home: [],
      away: [],
    },
    warnings: [
      "Calendário, grupos e transmissões organizados localmente a partir das fontes oficiais. Os parciais por set serão adicionados quando publicados.",
    ],
    source: "Volleyball World · calendário oficial e transmissões verificadas",
    fetchedAt: clubWorldWomenSnapshotAt,
    stale: false,
  };
}

const GROUPS = [
  ["A", ["osasco", "eczacibasi", "nec", "alianza"]],
  ["B", ["sesi", "vakifbank", "zhetysu", "alAhly"]],
];

export function clubWorldWomenStandings() {
  const rows = new Map();
  for (const [group, keys] of GROUPS)
    for (const key of keys)
      rows.set(key, {
        id: TEAMS[key].id,
        name: TEAMS[key].name,
        logo: TEAMS[key].logo,
        group,
        points: 0,
        gamesPlayed: 0,
        wins: 0,
        losses: 0,
        setsWon: 0,
        setsLost: 0,
      });
  for (const fixture of FIXTURES) {
    if (fixture.state !== "finished") continue;
    const home = rows.get(fixture.home);
    const away = rows.get(fixture.away);
    if (!home || !away) continue;
    const homeScore = Number(fixture.homeScore);
    const awayScore = Number(fixture.awayScore);
    if (!Number.isFinite(homeScore) || !Number.isFinite(awayScore)) continue;
    home.gamesPlayed += 1;
    away.gamesPlayed += 1;
    home.setsWon += homeScore;
    home.setsLost += awayScore;
    away.setsWon += awayScore;
    away.setsLost += homeScore;
    if (homeScore > awayScore) {
      home.wins += 1;
      away.losses += 1;
      home.points += awayScore === 2 ? 2 : 3;
      away.points += awayScore === 2 ? 1 : 0;
    } else {
      away.wins += 1;
      home.losses += 1;
      away.points += homeScore === 2 ? 2 : 3;
      home.points += homeScore === 2 ? 1 : 0;
    }
  }
  return {
    sport: "volleyball",
    league: CLUB_WORLD_WOMEN_LEAGUE,
    name: CLUB_WORLD_WOMEN_NAME,
    groups: GROUPS.map(([group, keys]) => ({
      name: `Grupo ${group}`,
      rows: keys
        .map((key) => rows.get(key))
        .sort(
          (a, b) =>
            b.points - a.points ||
            b.wins - a.wins ||
            b.setsWon - b.setsLost - (a.setsWon - a.setsLost),
        )
        .map((row) => {
          const { group: _, ...rest } = row;
          const setsBalance = rest.setsWon - rest.setsLost;
          return {
            ...rest,
            rank: "", // filled below
            stats: {
              points: String(rest.points),
              gamesPlayed: String(rest.gamesPlayed),
              wins: String(rest.wins),
              losses: String(rest.losses),
              setsWon: String(rest.setsWon),
              setsLost: String(rest.setsLost),
              setsBalance: String(setsBalance),
            },
          };
        })
        .map((row, index) => ({ ...row, rank: String(index + 1) })),
    })),
    rounds: [],
    season: { year: 2026, name: "2026" },
    stale: false,
    fetchedAt: clubWorldWomenSnapshotAt,
    source: "Volleyball World · classificação do Mundial de Clubes Feminino",
    warnings: [],
  };
}
