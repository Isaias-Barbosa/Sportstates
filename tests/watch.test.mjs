import test from "node:test";
import assert from "node:assert/strict";
import {
  getWatchOptions,
  safeWatchUrl,
  WATCH_DIRECTORY,
  matchChannels,
} from "../server/watch.mjs";
import { SPORTS } from "../server/catalog.mjs";
import { normalizeEvent, normalizeSummary } from "../server/data.mjs";
const match = {
  state: "live",
  sport: "football",
  league: "nfl",
  broadcast: "CBS, FOX, Peacock",
};
test("watch options appear on live and upcoming games, never finished", () => {
  assert.ok(getWatchOptions({ ...match, state: "scheduled" }).links.length);
  assert.equal(getWatchOptions({ ...match, state: "finished" }), null);
  assert.ok(getWatchOptions(match).links.length);
});
test("verified Disney+ event page confirms Boca-River for Brazil only", () => {
  const watch = getWatchOptions({
    state: "live",
    sport: "soccer",
    league: "arg.1",
    id: "401841658",
  });
  assert.equal(watch.scope, "match");
  assert.equal(watch.confirmedForMatch, true);
  assert.equal(watch.country, "BR");
  assert.equal(watch.links[0].id, "disney-boca-river");
  assert.match(watch.links[0].url, /disneyplus\.com\/pt-br\/play/);
  assert.equal(
    getWatchOptions({
      state: "live",
      sport: "soccer",
      league: "arg.1",
      id: "401841645",
    }).confirmedForMatch,
    false,
  );
});
test("new Americas competitions get match-specific ESPN search and official schedule guides", () => {
  const competitions = [
    "arg.1",
    "arg.copa",
    "arg.supercopa",
    "arg.supercopa.internacional",
    "arg.trofeo_de_la_campeones",
    "mex.1",
    "mex.campeon",
    "col.1",
    "col.copa",
    "col.superliga",
    "chi.1",
    "chi.copa_chi",
    "chi.super_cup",
    "uru.1",
    "ecu.1",
    "ecu.copa_2026",
    "ecu.supercopa_2026",
  ];
  for (const league of competitions) {
    const watch = getWatchOptions({
      state: "scheduled",
      sport: "soccer",
      league,
      id: "test",
      date: "2026-11-01T18:00:00Z",
      home: { name: "Time da Casa" },
      away: { name: "Time Visitante" },
    });
    assert.equal(watch.confirmedForMatch, false, league);
    const search = watch.links.find((link) => link.id === "espn-match-guide");
    assert.ok(search, league);
    assert.match(search.url, /espn\.com\.br\/search\/_\/q\//);
    assert.match(
      decodeURIComponent(search.url),
      /Time da Casa.*Time Visitante/,
    );
    assert.match(decodeURIComponent(search.url), /01\/11\/2026/);
    assert.match(decodeURIComponent(search.url), /onde assistir Brasil/);
    assert.ok(watch.links.some((link) => link.id === "disney-football-guide"));
    assert.ok(watch.links.every((link) => link.kind === "guide"));
    assert.ok(watch.links.every((link) => safeWatchUrl(link.url)));
  }
});
test("US feed broadcaster names never become Brazilian watch links", () => {
  const watch = getWatchOptions(match);
  assert.equal(watch.country, "BR");
  assert.equal(watch.scope, "competition");
  assert.equal(watch.confirmedForMatch, false);
  assert.ok(watch.links.some((l) => l.id === "nflgp"));
  assert.equal(
    watch.links.some((l) => /CBS|FOX|Peacock/i.test(l.name)),
    false,
  );
});
test("unknown competition has explicit absence instead of inferred or arbitrary URLs", () => {
  const watch = getWatchOptions({
    ...match,
    league: "unknown",
    broadcast: "https://untrusted.example/stream.m3u8",
  });
  assert.deepEqual(watch.links, []);
  assert.match(watch.message, /Ainda não/);
});
test("watch destinations reject scripts, lookalikes, userinfo and unexpected ports", () => {
  for (const url of [
    "javascript:alert(1)",
    "http://www.nba.com/",
    "https://www.nba.com.evil.example/",
    "https://user:secret@www.nba.com/",
    "https://www.nba.com:8443/",
    "https://evil.example/?next=https://www.nba.com",
  ])
    assert.equal(safeWatchUrl(url), false, url);
  assert.ok(safeWatchUrl("https://www.nba.com/league-pass-purchase"));
});
test("configured official destinations are reviewed and have an explicit access type", () => {
  for (const s of SPORTS)
    for (const [league] of s.leagues) {
      const links = WATCH_DIRECTORY[`${s.id}/${league}`];
      if (!links) continue; // Do not infer a broadcaster for newly added competitions.
      for (const l of links) {
        assert.ok(safeWatchUrl(l.url));
        assert.ok(["subscription", "free", "check"].includes(l.access));
        assert.ok(["platform", "guide"].includes(l.kind));
        assert.ok(l.sourceUrl.startsWith("https://"));
        assert.ok(!/\.m3u8|\.mpd/.test(l.url));
      }
    }
});
test("scoreboard and summary normalize identical watch options", () => {
  const competition = {
    date: "2026-10-25T21:00Z",
    competitors: [
      { homeAway: "home", team: { displayName: "Home" } },
      { homeAway: "away", team: { displayName: "Away" } },
    ],
    status: { type: { state: "in" } },
  };
  const a = normalizeEvent(
    { id: "1", date: competition.date, competitions: [competition] },
    "hockey",
    "nhl",
    "NHL",
  );
  const b = normalizeSummary(
    { header: { id: "1", competitions: [competition] } },
    "hockey",
    "nhl",
    "NHL",
  );
  assert.deepEqual(a.watch, b.match.watch);
  assert.ok(a.watch.links.some((l) => l.id === "disney"));
});

test("verified women's competitions expose official guides without claiming individual matches", () => {
  const uwcl = getWatchOptions({
    state: "scheduled", sport: "soccer", league: "uefa.wchampions", id: "1",
  });
  assert.ok(uwcl.links.some((link) => link.id === "disney"));
  assert.ok(uwcl.links.some((link) => link.id === "uwcl-uefa-guide"));
  assert.equal(uwcl.confirmedForMatch, false);
  assert.ok(WATCH_DIRECTORY["tennis/wta"].length);
  assert.ok(WATCH_DIRECTORY["table-tennis/champions-women"].length);
  assert.equal(getWatchOptions({
    state: "scheduled", sport: "soccer", league: "eng.w.1", id: "1",
  }).links.some((link) => link.id === "disney"), false);
});

test("365Scores broadcaster names are trimmed before Brazilian channel matching", () => {
  const channels = matchChannels({
    broadcasts: [{ country: "BR", names: [" SporTV", " TV Brasil", "Nsports"] }],
  });
  const ids = channels.map((channel) => channel.id);
  assert.ok(ids.includes("sportv1"));
  assert.ok(ids.includes("tvbrasil"));
  assert.ok(ids.includes("nsports"));
});

test("channel numbers require explicit Brazilian geography and exact known names", () => {
  assert.deepEqual(
    matchChannels({
      geoBroadcasts: [{ region: "us", media: { shortName: "ESPN 2" } }],
    }),
    [],
  );
  assert.deepEqual(matchChannels({ broadcasts: [{ names: ["ESPN 2"] }] }), []);
  const geoBroadcasts = [
    { region: "br", media: { shortName: "ESPN 2" } },
    { region: "br", media: { shortName: "ESPN 2" } },
    { region: "br", media: { shortName: "ESPN Fake" } },
  ];
  const watch = getWatchOptions(match, { geoBroadcasts });
  assert.equal(watch.links.length, 1);
  assert.equal(watch.links[0].name, "ESPN 2");
  assert.equal(watch.confirmedForMatch, true);
  assert.equal(watch.scope, "match");
});

test("division broadcasts override the parent guide and fall back when absent", async () => {
  const { competitionWatchLinks, registerDivisionParents } = await import("../server/watch.mjs");
  const parentKey = "soccer/ksa.1";
  assert.ok(WATCH_DIRECTORY[parentKey]?.length, "parent guide fixture");
  try {
    registerDivisionParents([{ sport: "soccer", id: "ksa.2", parent_id: "ksa.1" }]);
    const inherited = competitionWatchLinks({ sport: "soccer", league: "ksa.2" });
    assert.ok(inherited.length);
    assert.ok(
      inherited.every((link) => /herdado da liga-mãe/.test(link.note || "")),
      "inherited links carry the explicit fallback note",
    );

    registerDivisionParents([{
      sport: "soccer",
      id: "ksa.2",
      parent_id: "ksa.1",
      discovery: {
        broadcasts: [{
          id: "own-guide",
          name: "Guia próprio",
          url: "https://www.youtube.com/@exemplo",
          note: "Confirmado.",
        }],
      },
    }]);
    const own = competitionWatchLinks({ sport: "soccer", league: "ksa.2" });
    assert.equal(own.length, 1);
    assert.equal(own[0].id, "own-guide");
    assert.equal(own[0].note, "Confirmado.");
  } finally {
    registerDivisionParents([]);
  }
});

test("national TV listings match the saved ESPN fixture and expire on a changed kickoff", async () => {
  const { NATIONAL_BROADCASTS } = await import("../server/national-broadcasts.mjs");
  const { nationalMonthlyGames } = await import("../server/national-football.mjs");
  const leagues = new Map();
  for (const [key, [date, names, source]] of Object.entries(NATIONAL_BROADCASTS)) {
    const [league, id] = key.split("/");
    if (!leagues.has(league)) leagues.set(league, nationalMonthlyGames(league, "2026-11"));
    const fixture = leagues.get(league).find((game) => game.id === id);
    assert.ok(fixture, key);
    assert.equal(Date.parse(fixture.date), Date.parse(date), key);
    assert.equal(fixture.watch.confirmedForMatch, true, key);
    const links = fixture.watch.links.filter((link) => link.sourceUrl === source);
    assert.equal(links.length, names.length, key);
    assert.ok(links.every((link) => link.country === "BR" && safeWatchUrl(link.url)), key);
    assert.equal(getWatchOptions({ ...fixture, date: "2027-11-14T10:15Z" }).confirmedForMatch, false, key);
    assert.equal(getWatchOptions({ ...fixture, state: "finished" }), null, key);
  }
});
