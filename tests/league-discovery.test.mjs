import test from "node:test";
import assert from "node:assert/strict";
import {
  buildDivisionDiscovery,
  countryForLeague,
  discoverLeagueCandidates,
  mergeDiscoveryCandidates,
  normalize365Candidates,
  normalizeEspnLeagueCandidates,
  normalizeEspnProbe,
  normalizeSportsDbCandidates,
  probeEspnLeague,
  probeUrls,
  rankCandidates,
  validateDivisionName,
} from "../server/league-discovery.mjs";

const espnRaw = {
  results: [
    {
      type: "league",
      contents: [
        {
          displayName: "English League Championship",
          subtitle: "EFL Championship",
          sport: "soccer",
          defaultLeagueSlug: "eng.2",
          image: { default: "https://a.espncdn.com/i/leaguelogos/soccer/500/24.png" },
        },
        {
          displayName: "Championship",
          subtitle: "Rugby",
          sport: "rugby",
          defaultLeagueSlug: "rugby.championship",
          image: {},
        },
        { displayName: "Sem slug" },
      ],
    },
    { type: "team", contents: [{ displayName: "Time", defaultLeagueSlug: "x" }] },
  ],
};

test("ESPN search becomes normalized league candidates and ignores non-leagues", () => {
  const candidates = normalizeEspnLeagueCandidates(espnRaw);
  assert.deepEqual(candidates[0], {
    provider: "espn",
    id: "eng.2",
    name: "English League Championship",
    subtitle: "EFL Championship",
    sport: "soccer",
    logo: "https://a.espncdn.com/i/leaguelogos/soccer/500/24.png",
  });
  assert.equal(candidates.length, 2);
  assert.equal(candidates[1].logo, "");
});

test("TheSportsDB and 365Scores candidates keep provider-specific identifiers", () => {
  const sportsDb = normalizeSportsDbCandidates({
    countries: [
      {
        idLeague: "4329",
        strLeague: "English League Championship",
        strLeagueAlternate: "Championship",
        intDivision: "2",
        strSport: "Soccer",
        strCountry: "England",
        strCurrentSeason: "2026-2027",
        strBadge: "https://r2.thesportsdb.com/badge.png",
      },
    ],
  });
  assert.equal(sportsDb[0].provider, "thesportsdb");
  assert.equal(sportsDb[0].id, "4329");
  assert.equal(sportsDb[0].division, 2);
  assert.equal(sportsDb[0].country, "England");

  const scores365 = normalize365Candidates({
    competitions: [
      {
        id: 1,
        name: "2ª Divisão Inglesa",
        nameForURL: "championship",
        sportId: 1,
        countryId: 1,
      },
      { id: 2, name: "Basquete", sportId: 2 },
    ],
  });
  assert.deepEqual(scores365, [
    {
      provider: "365scores",
      id: "1",
      name: "2ª Divisão Inglesa",
      subtitle: "",
      sport: "soccer",
      slug: "championship",
      countryId: 1,
      logo: "",
    },
  ]);
});

test("ranking favors an exact name and the ESPN candidate", () => {
  const ranked = rankCandidates("championship", [
    {
      provider: "365scores",
      id: "1",
      name: "2ª Divisão Inglesa",
      subtitle: "",
      sport: "soccer",
    },
    {
      provider: "espn",
      id: "eng.2",
      name: "Championship",
      subtitle: "EFL",
      sport: "soccer",
    },
    {
      provider: "thesportsdb",
      id: "4329",
      name: "English Championship",
      subtitle: "",
      sport: "soccer",
    },
  ]);
  assert.equal(ranked[0].id, "eng.2");
  assert.ok(ranked[0].score > ranked[1].score);
});

test("merged candidates keep ESPN as the canonical source and list alternates", () => {
  const merged = mergeDiscoveryCandidates([
    [
      {
        provider: "365scores",
        id: "1",
        name: "Championship",
        sport: "soccer",
        slug: "championship",
      },
    ],
    [
      {
        provider: "espn",
        id: "eng.2",
        name: "Championship",
        sport: "soccer",
        logo: "https://a.espncdn.com/logo.png",
      },
    ],
  ]);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].provider, "espn");
  assert.equal(merged[0].id, "eng.2");
  assert.deepEqual(merged[0].providers, ["365scores", "espn"]);
  assert.deepEqual(merged[0].alternates, [
    { provider: "365scores", id: "1", name: "Championship" },
  ]);
});

test("ESPN probe normalizes teams, fixtures and standings", () => {
  const probe = normalizeEspnProbe({
    teams: {
      sports: [
        {
          leagues: [
            {
              name: "2ª Divisão Inglesa",
              slug: "eng.2",
              teams: [
                { team: { id: "1", displayName: "Birmingham City" } },
                { team: { id: "2", displayName: "Wigan Athletic" } },
              ],
            },
          ],
        },
      ],
    },
    fixtures: { events: [{ id: "a" }, { id: "b" }, { id: "c" }] },
    standings: {
      children: [
        { standings: { entries: [{ team: { id: "1" } }, { team: { id: "2" } }] } },
      ],
    },
  });
  assert.equal(probe.name, "2ª Divisão Inglesa");
  assert.equal(probe.slug, "eng.2");
  assert.equal(probe.teams, 2);
  assert.equal(probe.fixtures, 3);
  assert.equal(probe.standings, 2);
  assert.deepEqual(probe.teamSample, ["Birmingham City", "Wigan Athletic"]);
  assert.equal(probe.available, true);
});

test("probe URLs encode sport and slug and use the requested season", () => {
  const urls = probeUrls({ sport: "soccer", slug: "eng.2", season: 2026 });
  assert.match(urls.teams, /\/soccer\/eng\.2\/teams\?/);
  assert.match(urls.fixtures, /dates=2026/);
  assert.match(urls.standings, /\/apis\/v2\/sports\/soccer\/eng\.2\/standings\?season=2026/);
});

test("division discovery records the confirmation data for Neon", () => {
  const discovery = buildDivisionDiscovery({
    candidate: {
      provider: "espn",
      id: "eng.2",
      name: "English League Championship",
      subtitle: "EFL Championship",
      sport: "soccer",
      logo: "https://a.espncdn.com/logo.png",
    },
    probe: {
      teams: 24,
      fixtures: 559,
      standings: 24,
      teamSample: ["Birmingham City"],
      available: true,
      sport: "soccer",
    },
    season: 2026,
  });
  assert.equal(discovery.provider, "espn");
  assert.equal(discovery.slug, "eng.2");
  assert.equal(discovery.teams, 24);
  assert.equal(discovery.fixtures, 559);
  assert.equal(discovery.available, true);
  assert.ok(discovery.confirmedAt);
});

test("division names are trimmed and cannot repeat the parent name", () => {
  assert.equal(validateDivisionName("  Série   B  "), "Série B");
  assert.throws(() => validateDivisionName("Premier League", { parentName: "Premier League" }));
  assert.throws(() => validateDivisionName("x"));
  assert.equal(validateDivisionName("Championship", { parentName: "Premier League" }), "Championship");
});

test("country hint maps ESPN league prefixes to TheSportsDB countries", () => {
  assert.equal(countryForLeague("soccer", "eng.1"), "England");
  assert.equal(countryForLeague("soccer", "bra.2"), "Brazil");
  assert.equal(countryForLeague("basketball", "nba"), "");
});

test("discovery merges providers, reports failures and ranks the best candidate", async () => {
  const requested = [];
  const result = await discoverLeagueCandidates({
    query: "Championship",
    country: "England",
    season: 2026,
    loadJson: async (url) => {
      requested.push(url);
      if (url.includes("search/v2")) return espnRaw;
      if (url.includes("thesportsdb")) throw new Error("HTTP 503");
      return {
        competitions: [
          {
            id: 1,
            name: "2ª Divisão Inglesa",
            nameForURL: "championship",
            sportId: 1,
            countryId: 1,
          },
        ],
      };
    },
  });
  assert.equal(result.results[0].id, "eng.2");
  assert.equal(result.sources.find((source) => source.provider === "thesportsdb").ok, false);
  assert.equal(result.sources.find((source) => source.provider === "thesportsdb").error, "HTTP 503");
  assert.equal(result.sources.filter((source) => source.ok).length, 2);
  assert.ok(requested.some((url) => url.includes("query=Championship")));
});

test("ESPN probing tolerates partial upstream failures", async () => {
  const calls = [];
  const probe = await probeEspnLeague({
    sport: "soccer",
    slug: "eng.2",
    season: 2026,
    loadJson: async (url) => {
      calls.push(url);
      if (url.includes("/teams")) {
        return {
          sports: [
            {
              leagues: [
                { name: "Championship", slug: "eng.2", teams: [{ team: { displayName: "A" } }] },
              ],
            },
          ],
        };
      }
      if (url.includes("/scoreboard")) throw new Error("offline");
      return { children: [{ standings: { entries: [{}, {}] } }] };
    },
  });
  assert.equal(calls.length, 3);
  assert.equal(probe.teams, 1);
  assert.equal(probe.fixtures, 0);
  assert.equal(probe.standings, 2);
  assert.equal(probe.available, true);
  assert.equal(probe.warnings.length, 1);
  assert.equal(probe.sources.length, 3);
  const byEndpoint = Object.fromEntries(probe.sources.map((source) => [source.endpoint, source]));
  assert.equal(byEndpoint.teams.ok, true);
  assert.equal(byEndpoint.teams.provider, "espn");
  assert.ok(Number.isFinite(byEndpoint.teams.ms));
  assert.equal(byEndpoint.fixtures.ok, false);
  assert.equal(byEndpoint.fixtures.error, "offline");
  assert.equal(byEndpoint.standings.ok, true);
  assert.ok(probe.sources.every((source) => source.provider === "espn" && source.ms >= 0));
});

test("division discovery records source latency and status for the admin", () => {
  const discovery = buildDivisionDiscovery({
    candidate: { provider: "espn", id: "eng.2", name: "Championship" },
    probe: {
      available: true,
      teams: 24,
      fixtures: 12,
      standings: 24,
      teamSample: ["A"],
      sources: [
        { provider: "espn", endpoint: "teams", ok: true, ms: 12 },
        { provider: "espn", endpoint: "fixtures", ok: false, status: 503, ms: 8 },
      ],
    },
    season: 2026,
  });
  assert.equal(discovery.sources.length, 2);
  assert.equal(discovery.sources[1].status, 503);
});
