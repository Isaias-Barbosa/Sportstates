import { neon } from "@neondatabase/serverless";
import { SPORTS, registerCustomLeagues } from "./catalog.mjs";
import { registerDivisionParents, safeWatchUrl } from "./watch.mjs";

const sqlClient = () => {
  if (!process.env.DATABASE_URL) throw new Error("Banco Neon não configurado.");
  return neon(process.env.DATABASE_URL);
};
const nativeLeagues = SPORTS.flatMap((sport) =>
  sport.leagues.map(([id, name]) => ({ id, name, sport: sport.id, native: true })),
);
const validId = (id) => typeof id === "string" && /^[a-z0-9][a-z0-9._-]{0,79}$/i.test(id);
const key = (sport, id) => `${sport}:${id}`;
const isNative = (sport, id) => nativeLeagues.some((item) => item.sport === sport && item.id === id);
const imagePath = (sport, id) => `/api/league-logo?sport=${encodeURIComponent(sport)}&id=${encodeURIComponent(id)}`;
function safeUrl(value) {
  if (!value) return "";
  const parsed = new URL(value);
  if (parsed.protocol !== "https:" || parsed.username || parsed.password || value.length > 1000)
    throw new Error("A URL da logo deve usar HTTPS e ter até 1000 caracteres.");
  return value;
}
function normalizeDiscovery(value) {
  if (value == null) return {};
  if (typeof value !== "object" || Array.isArray(value))
    throw new Error("Os dados de descoberta da divisão são inválidos.");
  const discovery = { ...value };
  if (discovery.broadcasts !== undefined)
    discovery.broadcasts = normalizeBroadcasts(discovery.broadcasts);
  if (JSON.stringify(discovery).length > 20000)
    throw new Error("Os dados de descoberta da divisão são muito grandes.");
  return discovery;
}
/**
 * Division-specific broadcast links. They only become active after an admin
 * saves a reviewed official destination; the parent guide stays as fallback.
 */
function normalizeBroadcast(link, index, seen) {
  const label = `Transmissão ${index + 1}`;
  const name = String(link?.name || "").trim().replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 120)
    throw new Error(`${label}: informe um nome entre 2 e 120 caracteres.`);
  const url = String(link?.url || "").trim();
  if (!safeWatchUrl(url))
    throw new Error(
      `${label}: use um link oficial HTTPS já reconhecido pelo guia de transmissões.`,
    );
  const id = String(link?.id || `division-${index + 1}`)
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || `division-${index + 1}`;
  if (seen.has(id)) throw new Error(`${label}: identificador repetido.`);
  seen.add(id);
  let sourceUrl = "";
  if (link?.sourceUrl) {
    try {
      const parsed = new URL(String(link.sourceUrl));
      if (parsed.protocol === "https:" && !parsed.username && !parsed.password)
        sourceUrl = parsed.href;
    } catch {}
    if (!sourceUrl)
      throw new Error(`${label}: a fonte de confirmação deve usar HTTPS.`);
  }
  return {
    id,
    name,
    url,
    badge: String(link?.badge || name.slice(0, 4)).slice(0, 16),
    access: ["free", "subscription", "check"].includes(link?.access)
      ? link.access
      : "check",
    kind: String(link?.kind || "platform").slice(0, 40),
    note: String(link?.note || "").slice(0, 500),
    ...(sourceUrl ? { sourceUrl } : {}),
  };
}
function normalizeBroadcasts(value) {
  if (!Array.isArray(value) || value.length > 8)
    throw new Error("Informe no máximo 8 transmissões específicas da divisão.");
  const seen = new Set();
  return value.map((link, index) => normalizeBroadcast(link, index, seen));
}
/**
 * Best-effort discovery sanitizing for background jobs. Valid broadcast links
 * survive; invalid legacy links are dropped so they never block a refresh.
 */
export function sanitizeDiscovery(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const discovery = { ...value };
  if (discovery.broadcasts !== undefined) {
    const links = Array.isArray(discovery.broadcasts) ? discovery.broadcasts : [];
    const seen = new Set();
    const valid = [];
    for (const [index, link] of links.slice(0, 8).entries()) {
      try {
        valid.push(normalizeBroadcast(link, index, seen));
      } catch {}
    }
    if (valid.length) discovery.broadcasts = valid;
    else delete discovery.broadcasts;
  }
  return discovery;
}
const parseDiscovery = (value) => {
  if (value == null) return {};
  if (typeof value === "object") return value;
  try {
    return typeof value === "string" ? JSON.parse(value) : {};
  } catch {
    return {};
  }
};

let schemaReady = false;
async function ensureColumns(sql) {
  if (schemaReady) return;
  await sql`ALTER TABLE sport_leagues ADD COLUMN IF NOT EXISTS parent_id text`;
  await sql`ALTER TABLE sport_leagues ADD COLUMN IF NOT EXISTS division_level integer`;
  await sql`ALTER TABLE sport_leagues ADD COLUMN IF NOT EXISTS discovery jsonb NOT NULL DEFAULT '{}'::jsonb`;
  schemaReady = true;
}

const selectOverrides = (sql) => sql`SELECT sport,id,name,logo_url,(logo_data IS NOT NULL) AS has_upload,
  parent_id,division_level,discovery FROM sport_leagues ORDER BY sport,name`;

let cachedOverrides = null;
const CACHE_MS = 30_000;
function invalidateOverrides() {
  cachedOverrides = null;
}

export async function leagueOverrides() {
  if (!process.env.DATABASE_URL) return [];
  if (cachedOverrides && Date.now() - cachedOverrides.at < CACHE_MS)
    return cachedOverrides.value;
  try {
    const sql = sqlClient();
    let rows;
    try {
      rows = await selectOverrides(sql);
    } catch (error) {
      // Upgrade an older database in place the first time the new columns are needed.
      if (!/column .* does not exist|42703/i.test(String(error?.message || "")))
        throw error;
      await ensureColumns(sql);
      rows = await selectOverrides(sql);
    }
    const value = rows.map((row) => ({
      ...row,
      parent_id: row.parent_id || null,
      division_level: row.division_level == null ? null : Number(row.division_level),
      discovery: parseDiscovery(row.discovery),
    }));
    cachedOverrides = { at: Date.now(), value };
    registerCustomLeagues(value);
    registerDivisionParents(value);
    return value;
  } catch (error) {
    if (/relation "sport_leagues" does not exist/.test(String(error.message))) {
      cachedOverrides = { at: Date.now(), value: [] };
      registerCustomLeagues([]);
      registerDivisionParents([]);
      return [];
    }
    throw error;
  }
}

/**
 * Makes sure the synchronous catalog knows about custom leagues before a route
 * such as /api/standings validates the league code.
 */
export async function primeCustomLeagues() {
  await leagueOverrides();
}

export async function leagueList() {
  const overrides = await leagueOverrides();
  const all = new Map(
    nativeLeagues.map((item) => [
      key(item.sport, item.id),
      { ...item, logo: imagePath(item.sport, item.id), source: "catalog" },
    ]),
  );
  for (const item of overrides) {
    const k = key(item.sport, item.id);
    all.set(k, {
      ...all.get(k), sport: item.sport, id: item.id, name: item.name,
      native: isNative(item.sport, item.id),
      logo: item.has_upload ? imagePath(item.sport, item.id) : item.logo_url || imagePath(item.sport, item.id),
      logo_url: item.logo_url || "", has_upload: item.has_upload,
      parent_id: item.parent_id || null,
      division_level: item.division_level ?? null,
      discovery: item.discovery || {},
      source: "neon",
    });
  }
  const byKey = new Map([...all.values()].map((item) => [key(item.sport, item.id), item]));
  return [...all.values()]
    .map((item) => ({
      ...item,
      parent_name: item.parent_id
        ? byKey.get(key(item.sport, item.parent_id))?.name || item.parent_id
        : null,
    }))
    .sort((a, b) => a.sport.localeCompare(b.sport) || a.name.localeCompare(b.name, "pt-BR"));
}

async function savedLeaguesFor(sport) {
  const overrides = await leagueOverrides();
  return overrides.filter((item) => item.sport === sport);
}

/** Returns the catalog entry for a native or saved league. */
export async function leagueConfig(sport, id) {
  const native = nativeLeagues.find((item) => item.sport === sport && item.id === id);
  if (native) return { sport: native.sport, league: native.id, name: native.name };
  const saved = (await savedLeaguesFor(sport)).find((item) => item.id === id);
  return saved
    ? { sport: saved.sport, league: saved.id, name: saved.name, custom: true }
    : null;
}

/** Saved divisions (custom leagues with a parent) used by the refresh job. */
export async function savedDivisions() {
  const overrides = await leagueOverrides();
  return overrides.filter((item) => item.parent_id);
}

export async function saveLeague(payload) {
  const sport = String(payload.sport || "");
  const id = String(payload.id || "");
  const name = String(payload.name || "").trim();
  if (!SPORTS.some((item) => item.id === sport) || !validId(id) || !name || name.length > 120)
    throw new Error("Confira esporte, ID e nome da liga.");
  const logoUrl = safeUrl(String(payload.logo_url || "").trim());
  const upload = payload.upload || null;
  if (upload && (typeof upload !== "object" || !["image/png","image/jpeg","image/webp"].includes(upload.mime) || typeof upload.base64 !== "string" || upload.base64.length > 350000 || !/^[a-zA-Z0-9+/]+={0,2}$/.test(upload.base64)))
    throw new Error("Envie uma imagem PNG, JPEG ou WebP de até 256 KB.");

  let parentId = payload.parent_id == null || payload.parent_id === "" ? null : String(payload.parent_id);
  if (parentId !== null) {
    if (!validId(parentId) || parentId === id)
      throw new Error("A liga-mãe informada é inválida.");
    const parent = await leagueConfig(sport, parentId);
    if (!parent) throw new Error("A liga-mãe não existe neste esporte.");
    // Walk the parent chain so a division can never become its own ancestor.
    const overrides = await savedLeaguesFor(sport);
    const byId = new Map(overrides.map((item) => [item.id, item]));
    let cursor = parentId;
    for (let depth = 0; cursor && depth < 10; depth += 1) {
      if (cursor === id) throw new Error("A divisão não pode ser mãe de si mesma.");
      cursor = byId.get(cursor)?.parent_id || null;
    }
  }
  let divisionLevel = payload.division_level == null || payload.division_level === ""
    ? null
    : Number(payload.division_level);
  if (divisionLevel !== null && (!Number.isInteger(divisionLevel) || divisionLevel < 1 || divisionLevel > 20))
    throw new Error("O nível da divisão deve ser um número entre 1 e 20.");
  if (parentId !== null && divisionLevel === null) divisionLevel = 1;
  if (parentId === null) divisionLevel = null;
  const discovery = normalizeDiscovery(payload.discovery);

  const sql = sqlClient();
  if (upload) {
    const mime = upload.mime;
    const bytes = upload.base64;
    await sql`INSERT INTO sport_leagues(sport,id,name,logo_url,logo_data,logo_mime,parent_id,division_level,discovery)
      VALUES (${sport},${id},${name},${logoUrl},decode(${bytes},'base64'),${mime},${parentId},${divisionLevel},${JSON.stringify(discovery)}::jsonb)
      ON CONFLICT (sport,id) DO UPDATE SET name=EXCLUDED.name,logo_url=EXCLUDED.logo_url,logo_data=EXCLUDED.logo_data,logo_mime=EXCLUDED.logo_mime,parent_id=EXCLUDED.parent_id,division_level=EXCLUDED.division_level,discovery=EXCLUDED.discovery,updated_at=now()`;
  } else {
    await sql`INSERT INTO sport_leagues(sport,id,name,logo_url,parent_id,division_level,discovery)
      VALUES (${sport},${id},${name},${logoUrl},${parentId},${divisionLevel},${JSON.stringify(discovery)}::jsonb)
      ON CONFLICT (sport,id) DO UPDATE SET name=EXCLUDED.name,logo_url=EXCLUDED.logo_url,parent_id=EXCLUDED.parent_id,division_level=EXCLUDED.division_level,discovery=EXCLUDED.discovery,updated_at=now()`;
  }
  invalidateOverrides();
  await leagueOverrides().catch(() => {});
  return { sport, id };
}
export async function removeLeague(sport,id) {
  if (!validId(id) || !SPORTS.some((item) => item.id === sport)) throw new Error("Liga inválida.");
  if (isNative(sport,id)) throw new Error("Ligas nativas não podem ser excluídas. Edite a personalização.");
  const sql = sqlClient();
  const children = await sql`SELECT 1 FROM sport_leagues WHERE sport=${sport} AND parent_id=${id} LIMIT 1`;
  if (children.length) throw new Error("Esta liga possui divisões vinculadas e não pode ser excluída.");
  const used = await sql`SELECT 1 FROM sport_teams WHERE sport=${sport} AND league=${id} LIMIT 1`;
  if (used.length) throw new Error("Esta liga possui times vinculados e não pode ser excluída.");
  const deleted = await sql`DELETE FROM sport_leagues WHERE sport=${sport} AND id=${id} RETURNING id`;
  invalidateOverrides();
  await leagueOverrides().catch(() => {});
  return !!deleted.length;
}
export async function leagueLogo(sport,id) {
  if (!validId(id)) return null;
  const sql = sqlClient();
  const rows = await sql`SELECT encode(logo_data,'base64') AS data,logo_mime AS mime FROM sport_leagues WHERE sport=${sport} AND id=${id} AND logo_data IS NOT NULL`;
  return rows[0] || null;
}
