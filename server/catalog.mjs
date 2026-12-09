import { nationalCompetitions } from "./national-competitions.mjs";
import { TABLE_COMPETITIONS, TABLE_COMPETITIONS_WOMEN } from "./table-tennis.mjs";
export const BRAZIL_STATE_LEAGUES = new Set([
  "bra.camp.carioca",
  "bra.camp.paulista",
  "bra.camp.gaucho",
  "bra.camp.mineiro",
  "bra.camp.baiano",
  "bra.camp.paraense",
  "bra.camp.goiano",
  "bra.camp.capixaba",
  "bra.camp.sergipano",
  "bra.camp.pernambucano",
  "bra.camp.catarinense",
  "bra.camp.cearense",
  "bra.camp.matogrossense",
  "bra.camp.paraibano",
  "bra.camp.maranhense",
  "bra.camp.paranaense",
  "bra.camp.potiguar",
  "bra.camp.alagoano",
  "bra.camp.piauiense",
  "bra.camp.sul_matogrossense",
  "bra.camp.brasiliense",
  "bra.camp.amazonense",
  "bra.camp.acreano",
  "bra.camp.rondoniense",
  "bra.camp.amapaense",
  "bra.camp.roraimense",
  "bra.camp.tocantinense",
]);

export const SPORTS = [
  {
    id: "soccer",
    name: "Futebol",
    icon: "⚽",
    leagues: [
      ["bra.1", "Brasileirão Série A"],
      ["bra.2", "Brasileirão Série B"],
      ["bra.3", "Brasileirão Série C"],
      ["bra.4", "Brasileirão Série D"],
      ["bra.copa_do_brazil", "Copa do Brasil"],
      ["bra.copa_do_nordeste", "Copa do Nordeste"],
      ["bra.copa_verde", "Copa Verde"],
      ["bra.copa_paulista", "Copa Paulista"],
      ["bra.copa_alagoas", "Copa Alagoas"],
      ["bra.copa_santa_catarina", "Copa Santa Catarina"],
      ["bra.copa_fares_lopes", "Taça Fares Lopes"],
      ["bra.copa_rio", "Copa Rio"],
      ["bra.copa_espirito_santo", "Copa Espírito Santo"],
      ["bra.copa_fgf", "Copa FGF"],
      ["bra.copa_governo_sergipe", "Copa Governo de Sergipe"],
      ["bra.copa_sul_sudeste", "Copa Sul-Sudeste"],
      ["bra.copa_parana", "Copa Paraná"],
      ["bra.camp.carioca", "Campeonato Carioca"],
      ["bra.camp.paulista", "Campeonato Paulista"],
      ["bra.camp.gaucho", "Campeonato Gaúcho"],
      ["bra.camp.mineiro", "Campeonato Mineiro"],
      ["bra.camp.baiano", "Campeonato Baiano"],
      ["bra.camp.paraense", "Campeonato Paraense"],
      ["bra.camp.goiano", "Campeonato Goiano"],
      ["bra.camp.capixaba", "Campeonato Capixaba"],
      ["bra.camp.sergipano", "Campeonato Sergipano"],
      ["bra.camp.pernambucano", "Campeonato Pernambucano"],
      ["bra.camp.catarinense", "Campeonato Catarinense"],
      ["bra.camp.cearense", "Campeonato Cearense"],
      ["bra.camp.matogrossense", "Campeonato Mato-Grossense"],
      ["bra.camp.paraibano", "Campeonato Paraibano"],
      ["bra.camp.maranhense", "Campeonato Maranhense"],
      ["bra.camp.paranaense", "Campeonato Paranaense"],
      ["bra.camp.potiguar", "Campeonato Potiguar"],
      ["bra.camp.alagoano", "Campeonato Alagoano"],
      ["bra.camp.piauiense", "Campeonato Piauiense"],
      ["bra.camp.sul_matogrossense", "Campeonato Sul-Mato-Grossense"],
      ["bra.camp.brasiliense", "Campeonato Brasiliense"],
      ["bra.camp.amazonense", "Campeonato Amazonense"],
      ["bra.camp.acreano", "Campeonato Acreano"],
      ["bra.camp.rondoniense", "Campeonato Rondoniense"],
      ["bra.camp.amapaense", "Campeonato Amapaense"],
      ["bra.camp.roraimense", "Campeonato Roraimense"],
      ["bra.camp.tocantinense", "Campeonato Tocantinense"],
      ["arg.1", "Primera División da Argentina"],
      ["arg.copa", "Copa Argentina"],
      ["arg.trofeo_de_la_campeones", "Trofeo de Campeones"],
      ["arg.supercopa", "Supercopa Argentina"],
      ["arg.supercopa.internacional", "Supercopa Internacional"],
      ["mex.1", "Liga MX"],
      ["mex.campeon", "Campeón de Campeones"],
      ["col.1", "Categoría Primera A"],
      ["col.copa", "Copa Colombia"],
      ["col.superliga", "Superliga Colombiana"],
      ["chi.1", "Primera División do Chile"],
      ["chi.copa_chi", "Copa Chile"],
      ["chi.super_cup", "Supercopa do Chile"],
      ["uru.1", "Primera División Uruguaia"],
      ["ecu.1", "LigaPro Ecuador"],
      ["ecu.copa_2026", "Copa Ecuador 2026"],
      ["ecu.supercopa_2026", "Supercopa Ecuador 2026"],
      ["fifa.intercontinental", "Mundial de Clubes FIFA"],
      ["conmebol.libertadores", "Copa Libertadores"],
      ["conmebol.sudamericana", "Copa Sul-Americana"],
      ["eng.1", "Premier League"],
      ["eng.fa", "Copa da Inglaterra"],
      ["eng.league_cup", "Carabao Cup"],
      ["esp.1", "LaLiga"],
      ["esp.copa_del_rey", "Copa do Rei"],
      ["ita.1", "Serie A"],
      ["ita.coppa_italia", "Copa da Itália"],
      ["ger.1", "Bundesliga"],
      ["ger.dfb_pokal", "Copa da Alemanha"],
      ["fra.1", "Ligue 1"],
      ["fra.coupe_de_france", "Copa da França"],
      ["por.1", "Liga Portugal"],
      ...Object.entries(nationalCompetitions),
      ["rus.1", "Premier Liga Russa"],
      ["rus.cup", "Copa da Rússia"],
      ["usa.1", "MLS"],
      ["usa.open", "US Open Cup"],
      ["concacaf.leagues.cup", "Leagues Cup"],
      ["concacaf.champions", "Copa dos Campeões da Concacaf"],
      ["ksa.1", "Liga Saudita"],
      ["jpn.1", "Campeonato Japonês · J1 League"],
      ["jpn.league_cup", "Levain Cup · Copa da Liga Japonesa"],
      ["kor.1", "K League 1"],
      ["ksa.kings.cup", "Copa do Rei Saudita"],
      ["afc.champions", "Liga dos Campeões da Ásia"],
      ["uefa.champions", "Champions League"],
      ["uefa.europa", "Europa League"],
      ["uefa.europa.conf", "Conference League"],
      // Futebol feminino. IDs ESPN funcionam diretamente; os IDs bra.feminino*
      // são servidos pelo adaptador 365Scores (a ESPN não tem estes slugs).
      ["bra.feminino", "Brasileirão Feminino"],
      ["bra.feminino.paulista", "Paulista Feminino"],
      ["bra.feminino.copa_rio", "Copa Rio Feminina"],
      ["bra.feminino.copa_do_brazil", "Copa do Brasil Feminina"],
      ["eng.w.1", "Women's Super League"],
      ["eng.w.fa", "Women's FA Cup"],
      ["eng.w.league_cup", "Women's League Cup"],
      ["esp.w.1", "Liga F"],
      ["esp.copa_de_la_reina", "Copa de la Reina"],
      ["fra.w.1", "Division 1 Féminine"],
      ["usa.nwsl", "NWSL"],
      ["conmebol.libertadores_feminina", "Libertadores Feminina"],
      ["uefa.wchampions", "Women's Champions League"],
    ],
  },
  {
    id: "basketball",
    name: "Basquete",
    icon: "🏀",
    leagues: [
      ["nba", "NBA"],
      ["wnba", "WNBA"],
      ["nbb", "Novo Basquete Brasil"],
    ],
  },
  {
    id: "football",
    name: "Futebol americano",
    icon: "🏈",
    leagues: [["nfl", "NFL"]],
  },
  { id: "baseball", name: "Beisebol", icon: "⚾", leagues: [["mlb", "MLB"]] },
  { id: "hockey", name: "Hóquei", icon: "🏒", leagues: [["nhl", "NHL"]] },
  {
    id: "tennis",
    name: "Tênis",
    icon: "🎾",
    leagues: [
      ["atp", "ATP · Simples masculino"],
      ["wta", "WTA · Simples feminino"],
    ],
  },
  {
    id: "table-tennis",
    name: "Tênis de mesa",
    icon: "🏓",
    leagues: [...TABLE_COMPETITIONS, ...TABLE_COMPETITIONS_WOMEN],
  },
  {
    id: "volleyball",
    name: "Vôlei",
    icon: "🏐",
    leagues: [
      ["superliga-men", "Superliga Masculina"],
      ["superliga-women", "Superliga Feminina"],
      ["club-world-women", "Mundial de Clubes Feminino"],
    ],
  },
  { id: "judo", name: "Judô", icon: "🥋", leagues: [] },
];
// Custom leagues (including divisions created in the admin) are stored in Neon.
// They are mirrored here so the many synchronous catalog lookups keep working
// for them as soon as the league list has been loaded from the database.
const customLeagueRegistry = new Map();

export function registerCustomLeagues(rows = []) {
  customLeagueRegistry.clear();
  for (const row of rows) {
    if (!row?.sport || !row?.id || !row?.name) continue;
    customLeagueRegistry.set(`${row.sport}/${row.id}`, {
      sport: row.sport,
      league: row.id,
      name: row.name,
      custom: true,
    });
  }
}

export function isCustomLeague(sport, league) {
  return customLeagueRegistry.has(`${sport}/${league}`);
}

/** Snapshot of the leagues mirrored from Neon (native overrides + divisions). */
export function registeredCustomLeagues() {
  return [...customLeagueRegistry.values()];
}

export function leagueFor(sport, league) {
  const s = SPORTS.find((s) => s.id === sport);
  const l = s?.leagues.find((l) => l[0] === league);
  if (l) return { sport: s.id, league: l[0], name: l[1] };
  return customLeagueRegistry.get(`${sport}/${league}`) || null;
}

// Single source of truth for the gender selectors. These IDs are unique across
// sports, so a Set is sufficient; WNBA is the only pre-existing women's league.
export const WOMEN_SOCCER_LEAGUES = new Set([
  "bra.feminino",
  "bra.feminino.paulista",
  "bra.feminino.copa_rio",
  "bra.feminino.copa_do_brazil",
  "eng.w.1",
  "eng.w.fa",
  "eng.w.league_cup",
  "esp.w.1",
  "esp.copa_de_la_reina",
  "fra.w.1",
  "usa.nwsl",
  "conmebol.libertadores_feminina",
  "uefa.wchampions",
]);
export const WOMEN_LEAGUES = new Set([
  ...WOMEN_SOCCER_LEAGUES,
  "wnba",
  "superliga-women",
  "club-world-women",
  "wta",
  ...TABLE_COMPETITIONS_WOMEN.map(([id]) => id),
]);
export const leagueGender = (sport, league) =>
  WOMEN_LEAGUES.has(league) ? "women" : "men";

// Local and cross-border competitions have separate navigation groups.
export const SOCCER_REGIONS = [
  {
    id: "brasil",
    name: "Brasil",
    competitions: [
      "bra.1",
      "bra.2",
      "bra.3",
      "bra.4",
      "bra.copa_do_brazil",
      "bra.copa_do_nordeste",
      "bra.copa_verde",
      "bra.copa_paulista",
      "bra.copa_alagoas",
      "bra.copa_santa_catarina",
      "bra.copa_fares_lopes",
      "bra.copa_rio",
      "bra.copa_espirito_santo",
      "bra.copa_fgf",
      "bra.copa_governo_sergipe",
      "bra.copa_sul_sudeste",
      "bra.copa_parana",
      "bra.feminino",
      "bra.feminino.paulista",
      "bra.feminino.copa_rio",
      "bra.feminino.copa_do_brazil",
    ],
    stateCompetitions: [...BRAZIL_STATE_LEAGUES],
  },
  {
    id: "argentina",
    name: "Argentina",
    competitions: [
      "arg.1",
      "arg.copa",
      "arg.trofeo_de_la_campeones",
      "arg.supercopa",
      "arg.supercopa.internacional",
    ],
  },
  {
    id: "mexico",
    name: "México",
    competitions: ["mex.1", "mex.campeon"],
  },
  {
    id: "colombia",
    name: "Colômbia",
    competitions: ["col.1", "col.copa", "col.superliga"],
  },
  {
    id: "chile",
    name: "Chile",
    competitions: ["chi.1", "chi.copa_chi", "chi.super_cup"],
  },
  { id: "uruguai", name: "Uruguai", competitions: ["uru.1"] },
  {
    id: "equador",
    name: "Equador",
    competitions: ["ecu.1", "ecu.copa_2026", "ecu.supercopa_2026"],
  },
  {
    id: "inglaterra",
    name: "Inglaterra",
    competitions: [
      "eng.1",
      "eng.fa",
      "eng.league_cup",
      "eng.w.1",
      "eng.w.fa",
      "eng.w.league_cup",
    ],
  },
  {
    id: "espanha",
    name: "Espanha",
    competitions: ["esp.1", "esp.copa_del_rey", "esp.w.1", "esp.copa_de_la_reina"],
  },
  { id: "italia", name: "Itália", competitions: ["ita.1", "ita.coppa_italia"] },
  { id: "portugal", name: "Portugal", competitions: ["por.1"] },
  { id: "russia", name: "Rússia", competitions: ["rus.1", "rus.cup"] },
  {
    id: "alemanha",
    name: "Alemanha",
    competitions: ["ger.1", "ger.dfb_pokal"],
  },
  {
    id: "franca",
    name: "França",
    competitions: ["fra.1", "fra.coupe_de_france", "fra.w.1"],
  },
  {
    id: "eua",
    name: "Estados Unidos e Canadá",
    competitions: ["usa.1", "usa.open", "usa.nwsl"],
  },
  {
    id: "arabia",
    name: "Arábia Saudita",
    competitions: ["ksa.1", "ksa.kings.cup"],
  },
  { id: "japao", name: "Japão", competitions: ["jpn.1", "jpn.league_cup"] },
  { id: "coreia", name: "Coreia do Sul", competitions: ["kor.1"] },
];
export const SOCCER_INTERNATIONAL_GROUPS = [
  { id: "selecoes", name: "Seleções", competitions: Object.keys(nationalCompetitions) },
  {
    id: "americas",
    name: "Ligas Intercontinentais",
    competitions: [
      "conmebol.libertadores",
      "conmebol.sudamericana",
      "concacaf.champions",
      "concacaf.leagues.cup",
      "conmebol.libertadores_feminina",
    ],
  },
  {
    id: "international",
    name: "Ligas Internacionais",
    competitions: [
      "fifa.intercontinental",
      "uefa.champions",
      "uefa.europa",
      "uefa.europa.conf",
      "afc.champions",
      "uefa.wchampions",
    ],
  },
];
export const SOCCER_TEAM_LEAGUES = new Set([
  "bra.1",
  "bra.2",
  "bra.3",
  "bra.4",
  "arg.1",
  "mex.1",
  "col.1",
  "chi.1",
  "uru.1",
  "ecu.1",
  "eng.1",
  "esp.1",
  "ita.1",
  "ger.1",
  "fra.1",
  "por.1",
  "rus.1",
  "usa.1",
  "ksa.1",
  "jpn.1",
  "kor.1",
  ...WOMEN_SOCCER_LEAGUES,
]);

export const SOCCER_TOURNAMENT_FORMATS = {
  "arg.1": "Apertura e Clausura",
  "mex.1": "Apertura e Clausura",
  "col.1": "Apertura e Finalización",
  "chi.1": "Torneio anual",
  "uru.1": "Apertura, Intermedio e Clausura",
  "ecu.1": "Duas etapas e classificação acumulada",
};

export const SOCCER_DOMESTIC_TOURNAMENTS = Object.freeze([
  "bra.copa_do_nordeste",
  "bra.copa_verde",
  "bra.copa_paulista",
  "bra.copa_alagoas",
  "bra.copa_santa_catarina",
  "bra.copa_fares_lopes",
  "bra.copa_rio",
  "bra.copa_espirito_santo",
  "bra.copa_fgf",
  "bra.copa_governo_sergipe",
  "bra.copa_sul_sudeste",
  "bra.copa_parana",
  "arg.copa",
  "arg.trofeo_de_la_campeones",
  "arg.supercopa",
  "arg.supercopa.internacional",
  "mex.campeon",
  "col.copa",
  "col.superliga",
  "chi.copa_chi",
  "chi.super_cup",
  "ecu.copa_2026",
  "ecu.supercopa_2026",
]);
