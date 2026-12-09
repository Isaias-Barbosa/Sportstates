import {
  fetchEspnLeagueTeams,
  probeEspnLeague,
} from "./league-discovery.mjs";
import { sanitizeDiscovery, savedDivisions, saveLeague } from "./admin-leagues.mjs";
import { findTeamByIdentity, getTeam, saveTeam } from "./teams.mjs";

const MAX_TEAMS = 120;

const unique = (values) => [...new Set(values.filter(Boolean))];

function familyMap(divisions, sport) {
  const byId = new Map();
  for (const division of divisions) {
    if (division.sport !== sport) continue;
    byId.set(division.id, division);
    if (division.parent_id && !byId.has(division.parent_id))
      byId.set(division.parent_id, { id: division.parent_id, parent_id: null });
  }
  return byId;
}

function familyRoot(sport, league, byId) {
  let cursor = league;
  const seen = new Set();
  for (let depth = 0; cursor && depth < 12; depth += 1) {
    if (seen.has(cursor)) return cursor;
    seen.add(cursor);
    const row = byId.get(cursor);
    if (!row?.parent_id) return cursor;
    cursor = row.parent_id;
  }
  return cursor;
}

function familyDepth(league, byId) {
  let cursor = league;
  const seen = new Set();
  for (let depth = 0; cursor && depth < 12; depth += 1) {
    if (seen.has(cursor)) return depth;
    seen.add(cursor);
    const row = byId.get(cursor);
    if (!row?.parent_id) return depth;
    cursor = row.parent_id;
  }
  return 0;
}

function sameFamily(sport, from, to, byId) {
  if (!from || !to || from === to) return true;
  const root = familyRoot(sport, to, byId);
  return familyRoot(sport, from, byId) === root;
}

function snapshotOf(discovery) {
  if (Array.isArray(discovery?.teamSnapshot))
    return discovery.teamSnapshot
      .filter((team) => team?.id)
      .map((team) => ({ id: String(team.id), name: String(team.name || "") }));
  if (Array.isArray(discovery?.teamIds))
    return discovery.teamIds.map((id) => ({ id: String(id), name: "" }));
  return [];
}

function statusOf(probe) {
  const sources = Array.isArray(probe?.sources) ? probe.sources : [];
  const ok = sources.filter((source) => source.ok).length;
  if (!sources.length) return "error";
  if (ok === sources.length) return "ok";
  return ok > 0 ? "partial" : "error";
}

async function importDivisionTeams({ sport, row, teams, byId }) {
  const league = row.id;
  const added = [];
  const moved = [];
  let updated = 0;
  let skipped = 0;
  for (const team of teams.slice(0, MAX_TEAMS)) {
    if (!team?.id || !team?.name) continue;
    try {
      const identities = await findTeamByIdentity({
        sport,
        provider: "espn",
        providerTeamId: team.id,
      }).catch(() => []);
      const existing = identities.find((item) => item.league === league) || identities[0];
      let id = existing?.id || team.id;
      if (existing && existing.league !== league && !sameFamily(sport, existing.league, league, byId))
        continue;
      let current = null;
      if (!existing) {
        current = await getTeam(id).catch(() => null);
        if (current?.sport && current.sport !== sport) continue;
        if (current?.league && current.league !== league) {
          if (!sameFamily(sport, current.league, league, byId)) continue;
          moved.push({ id: team.id, name: team.name, from: current.league });
        }
        if (current) id = current.id;
      }
      const isNew = !existing && !current;
      await saveTeam({
        id,
        name: team.name,
        sport,
        league,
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
      if (isNew) added.push({ id: team.id, name: team.name });
      else updated += 1;
    } catch {
      skipped += 1;
    }
  }
  return { added, moved, updated, skipped };
}

async function refreshOne(row, { loadJson, season, byId, importTeams }) {
  const discovery = row.discovery || {};
  const slug =
    discovery.slug ||
    (discovery.provider === "espn" ? discovery.providerId : "") ||
    row.id;
  const targetSeason =
    Number(season) || Number(discovery.season) || new Date().getUTCFullYear();
  const previousSeason = Number(discovery.season) || null;
  const seasonChanged = Boolean(previousSeason && previousSeason !== targetSeason);
  const previous = snapshotOf(discovery);

  let probe;
  try {
    probe = await probeEspnLeague({
      sport: row.sport,
      slug,
      season: targetSeason,
      ...(loadJson ? { loadJson } : {}),
    });
  } catch (error) {
    probe = {
      available: false,
      teams: 0,
      fixtures: 0,
      standings: 0,
      teamSample: [],
      warnings: [String(error?.message || "Falha na consulta").slice(0, 160)],
      sources: [],
    };
  }

  const status = statusOf(probe);
  let imported = { added: [], moved: [], updated: 0, skipped: 0 };
  let teams = [];
  if (importTeams !== false && probe.sources?.some((source) => source.ok && source.endpoint === "teams")) {
    try {
      teams = await fetchEspnLeagueTeams({
        sport: row.sport,
        slug,
        season: targetSeason,
        ...(loadJson ? { loadJson } : {}),
      });
      imported = await importDivisionTeams({
        sport: row.sport,
        row,
        teams,
        byId,
      });
    } catch (error) {
      imported.skipped += 1;
      probe.warnings = [
        ...(probe.warnings || []),
        `Times não reimportados: ${String(error?.message || "falha na consulta").slice(0, 120)}`,
      ];
    }
  }

  const currentTeams = teams.length
    ? teams.slice(0, MAX_TEAMS).map((team) => ({ id: team.id, name: team.name }))
    : previous;
  const previousIds = new Set(previous.map((team) => team.id));
  const currentIds = new Set(currentTeams.map((team) => team.id));
  const removed = previous.filter((team) => !currentIds.has(team.id));
  const added = currentTeams.filter((team) => !previousIds.has(team.id));
  const firstConfirmation = !previous.length && currentTeams.length > 0;
  const at = new Date().toISOString();
  const warnings = unique([
    ...(probe.warnings || []),
    ...(status === "error"
      ? ["O ESPN não respondeu nesta execução; os dados anteriores foram preservados."]
      : []),
  ]);

  const lastRefresh = {
    at,
    status,
    season: targetSeason,
    seasonChanged,
    firstConfirmation,
    teams: currentTeams.length,
    added: added.slice(0, 10),
    removed: removed.slice(0, 10),
    moved: imported.moved.slice(0, 10),
    updated: imported.updated,
    skipped: imported.skipped,
    warnings: warnings.slice(0, 6),
    sources: Array.isArray(probe.sources) ? probe.sources.slice(0, 6) : [],
  };

  const nextDiscovery = {
    ...discovery,
    provider: discovery.provider || "espn",
    providerId: discovery.providerId || slug,
    slug,
    season: targetSeason,
    teams: Number(probe.teams) || Number(discovery.teams) || currentTeams.length,
    fixtures: Number(probe.fixtures) || Number(discovery.fixtures) || 0,
    standings: Number(probe.standings) || Number(discovery.standings) || 0,
    teamSample: probe.teamSample?.length
      ? probe.teamSample.slice(0, 8)
      : discovery.teamSample || [],
    available: Boolean(probe.available) || Boolean(discovery.available),
    sources: Array.isArray(probe.sources) && probe.sources.length
      ? probe.sources.slice(0, 12)
      : discovery.sources || [],
    confirmedAt: probe.available ? at : discovery.confirmedAt,
    teamIds: currentTeams.map((team) => team.id),
    teamSnapshot: currentTeams.slice(0, MAX_TEAMS),
    lastRefresh,
  };

  await saveLeague({
    sport: row.sport,
    id: row.id,
    name: row.name,
    logo_url: row.logo_url || "",
    parent_id: row.parent_id || null,
    division_level: row.division_level,
    // A malformed legacy broadcast list must never block the refresh.
    discovery: sanitizeDiscovery(nextDiscovery),
  });

  return {
    sport: row.sport,
    id: row.id,
    name: row.name,
    parentId: row.parent_id || null,
    level: row.division_level,
    slug,
    season: targetSeason,
    seasonChanged,
    status,
    available: Boolean(probe.available),
    teams: currentTeams.length,
    added,
    removed,
    moved: imported.moved,
    updated: imported.updated,
    skipped: imported.skipped,
    warnings,
    sources: lastRefresh.sources,
    lastRefresh,
    previous,
    current: currentTeams,
  };
}

const lastRefreshedAt = (division) => {
  const at = Date.parse(division?.discovery?.lastRefresh?.at || "");
  return Number.isFinite(at) ? at : 0;
};

/**
 * Reimports teams and refreshes the discovery metadata of saved divisions.
 * Promotion/relegation is inferred from tier depth changes inside the same
 * league family, so it only becomes reliable when the whole family is refreshed.
 *
 * `limit` lets the cron process one batch per run (oldest confirmation first).
 * `timeBudgetMs` stops starting new divisions once the run is close to the
 * serverless timeout, leaving the rest pending for the next scheduled run.
 * The full division family is still read so moves away from un-refreshed tiers
 * are seen.
 */
export async function refreshSavedDivisions({
  loadJson,
  season,
  importTeams = true,
  limit,
  timeBudgetMs = 45_000,
} = {}) {
  const divisions = await savedDivisions();
  const groups = new Map();
  for (const division of divisions) {
    const list = groups.get(division.sport) || [];
    list.push(division);
    groups.set(division.sport, list);
  }
  const results = [];
  const errors = [];
  const before = new Map();
  const mapsBySport = new Map();
  for (const [sport, rows] of groups) {
    const map = familyMap(rows, sport);
    mapsBySport.set(sport, map);
    for (const row of rows) {
      const snapshot = snapshotOf(row.discovery);
      for (const team of snapshot)
        before.set(`${sport}|${team.id}`, {
          league: row.id,
          name: team.name,
          depth: familyDepth(row.id, map),
        });
    }
  }

  // Oldest confirmation first; a division that never refreshed sorts first.
  const ordered = [...divisions].sort(
    (a, b) =>
      lastRefreshedAt(a) - lastRefreshedAt(b) ||
      a.sport.localeCompare(b.sport) ||
      a.id.localeCompare(b.id),
  );
  const max = Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : ordered.length;
  const batch = ordered.slice(0, Math.max(0, max));
  const deadline = Date.now() + Math.max(1_000, Number(timeBudgetMs) || 45_000);

  for (const division of batch) {
    // Leave enough room for the current division and the response payload.
    if (Date.now() >= deadline) break;
    try {
      const result = await refreshOne(division, {
        loadJson,
        season,
        byId: mapsBySport.get(division.sport) || new Map(),
        importTeams,
      });
      results.push(result);
    } catch (error) {
      errors.push({
        sport: division.sport,
        id: division.id,
        error: String(error?.message || "Falha ao atualizar divisão.").slice(0, 160),
      });
    }
  }

  // Compare the refreshed team map with the previous one to classify moves.
  for (const result of results) {
    const map = mapsBySport.get(result.sport);
    if (!map) continue;
    const moves = [];
    for (const team of result.current) {
      const previous = before.get(`${result.sport}|${team.id}`);
      if (!previous || previous.league === result.id) continue;
      const root = familyRoot(result.sport, result.id, map);
      if (familyRoot(result.sport, previous.league, map) !== root) continue;
      const depth = familyDepth(result.id, map);
      if (depth === previous.depth) continue;
      moves.push({
        id: team.id,
        name: team.name || previous.name,
        from: previous.league,
        to: result.id,
        direction: depth < previous.depth ? "promoted" : "relegated",
      });
    }
    if (!moves.length) continue;
    const division = divisions.find(
      (row) => row.sport === result.sport && row.id === result.id,
    );
    if (!division) continue;
    const lastRefresh = {
      ...(division.discovery?.lastRefresh || result.lastRefresh || {}),
      ...result.lastRefresh,
      moves: moves.slice(0, 20),
    };
    try {
      await saveLeague({
        sport: division.sport,
        id: division.id,
        name: division.name,
        logo_url: division.logo_url || "",
        parent_id: division.parent_id || null,
        division_level: division.division_level,
        discovery: sanitizeDiscovery({
          ...(division.discovery || {}),
          lastRefresh,
        }),
      });
      result.lastRefresh = lastRefresh;
    } catch (error) {
      errors.push({
        sport: division.sport,
        id: division.id,
        error: String(error?.message || "Falha ao salvar mudanças.").slice(0, 160),
      });
    }
  }

  return {
    checkedAt: new Date().toISOString(),
    total: divisions.length,
    batch: results.length,
    pending: Math.max(0, divisions.length - results.length),
    divisions: results.length,
    ok: results.filter((result) => result.status === "ok").length,
    partial: results.filter((result) => result.status === "partial").length,
    failed: results.filter((result) => result.status === "error").length,
    results: results.map(({ previous, current, ...rest }) => rest),
    errors,
  };
}

export async function refreshDivision({ sport, id, loadJson, season, importTeams = true } = {}) {
  const divisions = await savedDivisions();
  const row = divisions.find((item) => item.sport === sport && item.id === id);
  if (!row) throw new Error("Divisão salva não encontrada para este esporte.");
  const byId = familyMap(divisions.filter((item) => item.sport === sport), sport);
  return refreshOne(row, { loadJson, season, byId, importTeams });
}
