import { adminFetch } from "../account/client";
import AdminLeagueSources from "./AdminLeagueSources";
import { useEffect, useMemo, useState } from "react";
import { Notice } from "./shared";
import { notifyCacheCleared } from "../hooks";

type League = {
  sport: string;
  id: string;
  name: string;
  logo: string;
  logo_url?: string;
  native: boolean;
  has_upload?: boolean;
  parent_id?: string | null;
  parent_name?: string | null;
  division_level?: number | null;
  discovery?: Record<string, any>;
  sources?: { games: string[]; standings: string[] };
  externalStandings?: boolean;
  source?: string;
};
type Form = {
  sport: string;
  id: string;
  name: string;
  logo_url: string;
  upload?: { mime: string; base64: string };
};
type Candidate = {
  provider: string;
  id: string;
  name: string;
  subtitle?: string;
  sport?: string;
  logo?: string;
  slug?: string;
  score?: number;
  providers?: string[];
};
type Probe = {
  name?: string;
  slug?: string;
  teams?: number;
  fixtures?: number;
  standings?: number;
  teamSample?: string[];
  available?: boolean;
  warnings?: string[];
  sources?: Array<Record<string, any>>;
};
type BroadcastLink = {
  id: string;
  name: string;
  url: string;
  badge?: string;
  access?: string;
  kind?: string;
  note?: string;
  sourceUrl?: string;
};
type RouteProvider = "af" | "fd";
const routeProviders: Array<{ id: RouteProvider; name: string; hint: string }> = [
  { id: "af", name: "API-Football", hint: "Código numérico da liga" },
  { id: "fd", name: "football-data.org", hint: "Código da competição (ex.: BSA)" },
];
const emptyRouteFlags = () => ({
  af: { games: true, standings: true },
  fd: { games: false, standings: false },
});
const blank: Form = { sport: "soccer", id: "", name: "", logo_url: "" };
const sports = [
  { id: "soccer", name: "Futebol" },
  { id: "basketball", name: "Basquete" },
  { id: "football", name: "Futebol americano" },
  { id: "baseball", name: "Beisebol" },
  { id: "hockey", name: "Hóquei" },
  { id: "volleyball", name: "Vôlei" },
  { id: "tennis", name: "Tênis" },
  { id: "table-tennis", name: "Tênis de mesa" },
];
const formatWhen = (value?: string) => {
  const ms = Date.parse(value || "");
  return Number.isFinite(ms)
    ? new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(ms)
    : "";
};
const observation = (source: Record<string, any>) =>
  `${source.endpoint || source.provider}: ${source.ok ? `${source.ms ?? "?"}ms` : `falha${source.status ? ` ${source.status}` : ""}`}`;

export default function AdminLeagues({ secret }: { secret: string }) {
  const [leagues, setLeagues] = useState<League[]>([]);
  const [sourceLeague, setSourceLeague] = useState<League | null>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Form | null>(null);
  const [divisionParent, setDivisionParent] = useState<League | null>(null);
  const [divisionName, setDivisionName] = useState("");
  const [divisionSeason, setDivisionSeason] = useState(String(new Date().getFullYear()));
  const [divisionLevel, setDivisionLevel] = useState("1");
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selected, setSelected] = useState<Candidate | null>(null);
  const [probe, setProbe] = useState<Probe | null>(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [divisionMessage, setDivisionMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [searching, setSearching] = useState(false);
  const [probing, setProbing] = useState(false);
  const [parentFilter, setParentFilter] = useState("all");
  const [refreshing, setRefreshing] = useState("");
  const [broadcastLeague, setBroadcastLeague] = useState<League | null>(null);
  const [broadcastLinks, setBroadcastLinks] = useState<BroadcastLink[]>([]);
  const [routeCodes, setRouteCodes] = useState<Record<RouteProvider, string>>({ af: "", fd: "" });
  const [routeFlags, setRouteFlags] = useState(emptyRouteFlags);

  async function load() {
    setBusy(true);
    try {
      const response = await adminFetch("/api/admin/leagues", {
        headers: { Authorization: `Bearer ${secret}` },
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Falha ao consultar ligas.");
      setLeagues(result.leagues);
      if (result.sourcesUnavailable)
        setMessage("Prioridades personalizadas temporariamente indisponíveis. Mostrando as fontes padrão.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Erro ao consultar ligas.");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => { void load(); }, [secret]);

  const filtered = useMemo(() => {
    const q = search.toLocaleLowerCase("pt-BR").trim();
    const inParent = (league: League) => {
      if (parentFilter === "all") return true;
      const [sport, parent] = parentFilter.split(":");
      if (league.sport !== sport) return false;
      let cursor: string | null | undefined = league.id;
      for (let depth = 0; cursor && depth < 12; depth += 1) {
        if (cursor === parent) return true;
        cursor = leagues.find((item) => item.sport === league.sport && item.id === cursor)?.parent_id;
      }
      return false;
    };
    const scoped = leagues.filter(inParent);
    const base = !q ? scoped : scoped.filter((league) =>
      [league.id, league.name, league.sport, league.parent_name || ""].some((v) =>
        String(v).toLocaleLowerCase("pt-BR").includes(q)));
    const byKey = new Map(base.map((l) => [`${l.sport}:${l.id}`, l]));
    // Keep children next to their parent when possible.
    const ordered: League[] = [];
    const seen = new Set<string>();
    const push = (league: League, depth: number) => {
      const k = `${league.sport}:${league.id}`;
      if (seen.has(k)) return;
      seen.add(k);
      ordered.push({ ...league, _depth: depth } as League & { _depth: number });
      base
        .filter((child) => child.sport === league.sport && child.parent_id === league.id)
        .forEach((child) => push(child, depth + 1));
    };
    base
      .filter((league) => !league.parent_id || !byKey.has(`${league.sport}:${league.parent_id}`))
      .forEach((league) => push(league, 0));
    base.forEach((league) => push(league, 0));
    return ordered as (League & { _depth?: number })[];
  }, [leagues, search, parentFilter]);
  const parents = useMemo(
    () => leagues.filter((league) => leagues.some((child) => child.sport === league.sport && child.parent_id === league.id)),
    [leagues],
  );

  async function upload(file?: File) {
    if (!file || !form) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 262144) {
      setMessage("Escolha PNG, JPG ou WebP com até 256 KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const data = String(reader.result || "").split(",")[1];
      if (data) setForm((previous) => previous ? { ...previous, upload: { mime: file.type, base64: data } } : null);
    };
    reader.readAsDataURL(file);
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!form) return;
    if (!editing && leagues.some((league) => league.sport === form.sport && league.id === form.id.trim().toLowerCase())) {
      setMessage("Já existe uma liga com esse código. Abra o cadastro pela opção Editar.");
      return;
    }
    setSaving(true);
    setMessage("");
    try {
      const response = await adminFetch("/api/admin/leagues", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${secret}` },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Erro ao salvar liga.");
      setForm(null);
      setMessage("Liga salva com sucesso.");
      notifyCacheCleared();
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Erro ao salvar.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(league: League) {
    if (!window.confirm(`Excluir a liga ${league.name}? A exclusão não pode ser desfeita.`)) return;
    setSaving(true);
    setMessage("");
    try {
      const query = new URLSearchParams({ sport: league.sport, id: league.id });
      const response = await adminFetch(`/api/admin/leagues?${query}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${secret}` },
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Erro ao excluir liga.");
      setMessage("Liga excluída.");
      notifyCacheCleared();
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Erro ao excluir liga.");
    } finally {
      setSaving(false);
    }
  }

  function openDivision(parent: League) {
    setDivisionParent(parent);
    setDivisionName("");
    setDivisionLevel("1");
    setDivisionSeason(String(new Date().getFullYear()));
    setCandidates([]);
    setSelected(null);
    setProbe(null);
    setDivisionMessage("");
    setRouteCodes({ af: "", fd: "" });
    setRouteFlags(emptyRouteFlags());
  }

  async function searchDivision() {
    if (!divisionParent) return;
    setSearching(true);
    setDivisionMessage("");
    setCandidates([]);
    setSelected(null);
    setProbe(null);
    try {
      const params = new URLSearchParams({
        name: divisionName,
        sport: divisionParent.sport,
        parent: divisionParent.id,
        season: divisionSeason || String(new Date().getFullYear()),
      });
      const response = await adminFetch(`/api/admin/league-discovery?${params}`, {
        headers: { Authorization: `Bearer ${secret}` },
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Falha ao buscar divisão.");
      const list = Array.isArray(result.results) ? result.results : [];
      setCandidates(list);
      if (!list.length) setDivisionMessage("Nenhuma liga encontrada. Tente outro nome, como “Championship”, “Serie B” ou “League One”.");
      else setDivisionMessage(`Encontramos ${list.length} opção(ões). Selecione a correta para consultar os dados.`);
    } catch (error) {
      setDivisionMessage(error instanceof Error ? error.message : "Falha ao buscar divisão.");
    } finally {
      setSearching(false);
    }
  }

  async function probeCandidate(candidate: Candidate) {
    if (!divisionParent) return;
    setSelected(candidate);
    setProbe(null);
    setProbing(true);
    setDivisionMessage("");
    try {
      const slug = candidate.provider === "espn" ? candidate.id : candidate.slug || "";
      if (!slug) {
        setDivisionMessage("Esta opção não tem código ESPN. Selecione uma opção com código ESPN para importar jogos e classificação.");
        return;
      }
      const params = new URLSearchParams({
        sport: divisionParent.sport,
        slug,
        season: divisionSeason || String(new Date().getFullYear()),
      });
      const response = await adminFetch(`/api/admin/league-discovery-probe?${params}`, {
        headers: { Authorization: `Bearer ${secret}` },
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Falha ao consultar liga.");
      setProbe(result);
      if (result.available) setDivisionMessage("Dados encontrados no ESPN. Revise e clique em Criar divisão.");
      else setDivisionMessage("A liga foi localizada, mas o ESPN não retornou times/jogos nesta consulta. Você ainda pode criar o cadastro se o código estiver correto.");
    } catch (error) {
      setDivisionMessage(error instanceof Error ? error.message : "Falha ao consultar liga.");
    } finally {
      setProbing(false);
    }
  }

  async function createDivision(event: React.FormEvent) {
    event.preventDefault();
    if (!divisionParent || !selected) return;
    setSaving(true);
    setDivisionMessage("");
    try {
      const response = await adminFetch("/api/admin/league-divisions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${secret}` },
        body: JSON.stringify({
          sport: divisionParent.sport,
          parentId: divisionParent.id,
          name: divisionName || selected.name,
          season: Number(divisionSeason) || new Date().getFullYear(),
          division_level: Number(divisionLevel) || 1,
          candidate: selected,
          probe,
          importTeams: true,
          routesSeason: Number(divisionSeason) || new Date().getFullYear(),
          routes: routeProviders.flatMap(({ id }) => {
            const code = routeCodes[id].trim();
            if (!code) return [];
            return [{
              id,
              code: id === "fd" ? code.toUpperCase() : code,
              games: routeFlags[id].games,
              standings: routeFlags[id].standings,
            }];
          }),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Erro ao criar divisão.");
      const warnings = Array.isArray(result.warnings) ? result.warnings.filter(Boolean) : [];
      setDivisionMessage([
        result.message || "Divisão criada.",
        result.imported?.teams ? `Times importados: ${result.imported.teams}.` : "",
        result.imported?.fixtures ? `Jogos encontrados na temporada: ${result.imported.fixtures}.` : "",
        ...warnings,
      ].filter(Boolean).join(" "));
      notifyCacheCleared();
      await load();
    } catch (error) {
      setDivisionMessage(error instanceof Error ? error.message : "Erro ao criar divisão.");
    } finally {
      setSaving(false);
    }
  }

  async function refreshTeams(league: League) {
    setRefreshing(`${league.sport}:${league.id}`);
    setMessage("");
    try {
      const response = await adminFetch("/api/admin/league-divisions/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${secret}` },
        body: JSON.stringify({ sport: league.sport, id: league.id }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Falha ao reimportar times.");
      const refresh = result.refresh || {};
      setMessage([
        `${league.name}: ${result.message || "Divisão atualizada."}`,
        refresh.teams != null ? `Times na fonte: ${refresh.teams}.` : "",
        refresh.added?.length ? `Novos: ${refresh.added.map((team: any) => team.name).join(", ")}.` : "",
        refresh.removed?.length ? `Saíram: ${refresh.removed.map((team: any) => team.name).join(", ")}.` : "",
        refresh.seasonChanged ? `Nova temporada detectada: ${refresh.season}.` : "",
        refresh.warnings?.length ? refresh.warnings.join(" ") : "",
      ].filter(Boolean).join(" "));
      notifyCacheCleared();
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Falha ao reimportar times.");
    } finally {
      setRefreshing("");
    }
  }

  function openBroadcasts(league: League) {
    setBroadcastLeague(league);
    setBroadcastLinks(
      Array.isArray(league.discovery?.broadcasts)
        ? league.discovery.broadcasts.map((link: BroadcastLink, index: number) => ({
            ...link,
            id: link.id || `division-${index + 1}`,
            name: link.name || "",
            url: link.url || "",
          }))
        : [],
    );
    setMessage("");
  }
  function updateBroadcast(index: number, patch: Partial<BroadcastLink>) {
    setBroadcastLinks((previous) =>
      previous.map((link, position) => (position === index ? { ...link, ...patch } : link)),
    );
  }
  async function saveBroadcasts() {
    if (!broadcastLeague) return;
    setSaving(true);
    setMessage("");
    try {
      const discovery = {
        ...(broadcastLeague.discovery || {}),
        broadcasts: broadcastLinks.filter((link) => link.name.trim() && link.url.trim()),
      };
      const response = await adminFetch("/api/admin/leagues", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${secret}` },
        body: JSON.stringify({
          sport: broadcastLeague.sport,
          id: broadcastLeague.id,
          name: broadcastLeague.name,
          logo_url: broadcastLeague.logo_url || "",
          parent_id: broadcastLeague.parent_id || null,
          division_level: broadcastLeague.division_level ?? null,
          discovery,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Erro ao salvar transmissões.");
      setBroadcastLeague(null);
      setMessage("Transmissões específicas salvas. A liga-mãe continua como alternativa quando não houver guia próprio.");
      notifyCacheCleared();
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Erro ao salvar transmissões.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="admin-leagues">
      <div className="studio-catalog-toolbar">
        <label>
          Pesquisar liga{" "}
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Nome, código ou esporte" />
        </label>
        <label>
          Liga-mãe{" "}
          <select value={parentFilter} onChange={(event) => setParentFilter(event.target.value)}>
            <option value="all">Todas</option>
            {parents.map((parent) => (
              <option key={`${parent.sport}:${parent.id}`} value={`${parent.sport}:${parent.id}`}>
                {parent.name} ({parent.id})
              </option>
            ))}
          </select>
        </label>
        <div className="admin-team-actions">
          <button className="admin-primary" onClick={() => { setEditing(false); setForm({ ...blank }); setMessage(""); }}>Nova liga</button>
        </div>
      </div>
      <p className="muted">Cadastre ligas personalizadas ou crie divisões de uma liga existente. A busca de divisão consulta ESPN, TheSportsDB e 365Scores; a importação de jogos/classificação usa o código ESPN quando disponível.</p>
      {message && !form && <Notice>{message}</Notice>}
      {busy && <p>Carregando ligas…</p>}
      {!busy && <p className="muted">{filtered.length} de {leagues.length} ligas</p>}
      <div className="admin-teams-table-scroll">
        <table className="admin-teams-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Logo</th>
              <th>Nome da liga</th>
              <th>Esporte</th>
              <th>Fontes de dados</th>
              <th>Atualização</th>
              <th>Opções</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((league) => (
              <tr key={league.sport + league.id}>
                <td><code>{league.id}</code></td>
                <td>{league.logo ? <img className="admin-league-logo" src={league.logo} alt="" loading="lazy" /> : "🏆"}</td>
                <td>
                  <div style={{ paddingLeft: `${((league as any)._depth || 0) * 18}px` }}>
                    {league.parent_id ? <small className="muted">↳ Divisão{league.division_level ? ` ${league.division_level}` : ""} · </small> : null}
                    {league.name}
                    {league.native && <small> · Catálogo</small>}
                    {league.parent_name && <small className="muted"> · {league.parent_name}</small>}
                    {league.discovery?.teams ? <small className="muted"> · {league.discovery.teams} times</small> : null}
                  </div>
                </td>
                <td>{sports.find((s) => s.id === league.sport)?.name || league.sport}</td>
                <td>
                  <small>Jogos · {league.sources?.games.join(" → ") || "Sem integração"}</small><br />
                  <small>Classificação · {league.sources?.standings.join(" → ") || "Sem integração"}</small>
                  {league.discovery?.routing?.entries?.length ? (
                    <><br /><small className="muted">Prioridade: {league.discovery.routing.entries.map((entry: any) => `${entry.id}${entry.games ? " jogos" : ""}${entry.standings ? " classificação" : ""}`).join(" · ")}</small></>
                  ) : null}
                </td>
                <td>
                  {(() => {
                    const last = league.discovery?.lastRefresh;
                    const confirmedAt = last?.at || league.discovery?.confirmedAt;
                    const sources = last?.sources || league.discovery?.sources || [];
                    return (
                      <>
                        <small>{confirmedAt ? `Última confirmação: ${formatWhen(confirmedAt)}` : "Ainda não confirmada"}</small>
                        {last?.status ? <><br /><small className="muted">Status: {last.status}{last.seasonChanged ? " · nova temporada" : ""}{last.firstConfirmation ? " · primeira confirmação" : ""}</small></> : null}
                        {sources.length ? <><br /><small className="muted">{sources.slice(0, 4).map(observation).join(" · ")}</small></> : null}
                        {last?.moved?.length ? <><br /><small className="muted">Movimentações: {last.moved.map((move: any) => `${move.name} (${move.direction === "promoted" ? "subiu" : "desceu"})`).join(", ")}</small></> : null}
                        {league.discovery?.broadcasts?.length ? <><br /><small className="muted">Transmissões próprias: {league.discovery.broadcasts.length}</small></> : null}
                      </>
                    );
                  })()}
                </td>
                <td>
                  <div className="admin-team-actions">
                    {league.sport === "soccer" && !league.id.includes("-women") && (
                      <button className="quiet-button" onClick={() => openDivision(league)}>Criar divisão</button>
                    )}
                    {league.sport === "soccer" && (
                      <button className="quiet-button" onClick={() => setSourceLeague(league)}>Fontes</button>
                    )}
                    {league.parent_id && (
                      <button className="quiet-button" disabled={refreshing === `${league.sport}:${league.id}`} onClick={() => void refreshTeams(league)}>
                        {refreshing === `${league.sport}:${league.id}` ? "Reimportando…" : "Reimportar times"}
                      </button>
                    )}
                    {league.sport === "soccer" && (!league.native || league.parent_id) && (
                      <button className="quiet-button" onClick={() => openBroadcasts(league)}>Transmissões</button>
                    )}
                    <button className="quiet-button" onClick={() => { setEditing(true); setMessage(""); setForm({ sport: league.sport, id: league.id, name: league.name, logo_url: league.logo_url || "" }); }}>Editar</button>
                    <button className="admin-team-delete" disabled={league.native || saving} title={league.native ? "Liga nativa: edite a personalização" : undefined} onClick={() => void remove(league)}>Excluir</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!busy && !filtered.length && <p>Nenhuma liga encontrada.</p>}

      {sourceLeague && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal" role="dialog" aria-modal="true" aria-label="Fontes da liga">
            <div className="modal-head">
              <strong>Fontes da liga</strong>
              <button type="button" className="icon-button" autoFocus onClick={() => { setSourceLeague(null); void load(); }} aria-label="Fechar">×</button>
            </div>
            <AdminLeagueSources secret={secret} league={{ ...sourceLeague, standings: sourceLeague.externalStandings }} />
          </div>
        </div>
      )}

      {divisionParent && (
        <div className="admin-modal-backdrop" onClick={(event) => { if (event.target === event.currentTarget && !saving) setDivisionParent(null); }}>
          <form className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="division-title" onSubmit={createDivision}>
            <div className="modal-head">
              <h2 id="division-title">Criar divisão</h2>
              <button type="button" className="icon-button" onClick={() => setDivisionParent(null)} aria-label="Fechar" disabled={saving}>×</button>
            </div>
            <p className="muted">Liga-mãe: <strong>{divisionParent.name}</strong> ({divisionParent.id}). A divisão será cadastrada como uma liga vinculada e poderá usar o código ESPN para jogos e classificação.</p>
            <fieldset className="studio-form-group">
              <legend>Buscar divisão</legend>
              <label>Nome da divisão
                <input value={divisionName} onChange={(e) => setDivisionName(e.target.value)} placeholder="Ex.: Championship, Serie B, 2ª Divisão" maxLength={120} required />
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <label>Temporada/ano
                  <input value={divisionSeason} onChange={(e) => setDivisionSeason(e.target.value)} inputMode="numeric" placeholder="2026" />
                </label>
                <label>Nível da divisão
                  <input value={divisionLevel} onChange={(e) => setDivisionLevel(e.target.value)} inputMode="numeric" placeholder="1" />
                </label>
              </div>
              <div className="admin-team-actions">
                <button type="button" className="admin-primary" disabled={searching || !divisionName.trim()} onClick={() => void searchDivision()}>
                  {searching ? "Buscando..." : "Buscar"}
                </button>
                <small className="muted">A busca consulta sites/fontes públicas (ESPN, TheSportsDB, 365Scores).</small>
              </div>
            </fieldset>

            {candidates.length > 0 && (
              <fieldset className="studio-form-group">
                <legend>Resultados da busca</legend>
                <div style={{ display: "grid", gap: 8 }}>
                  {candidates.map((candidate) => {
                    const active = selected?.provider === candidate.provider && selected?.id === candidate.id;
                    const hasEspn = candidate.provider === "espn" || Boolean(candidate.slug);
                    return (
                      <button key={`${candidate.provider}:${candidate.id}`} type="button" className={active ? "admin-primary" : "quiet-button"} style={{ textAlign: "left", justifyContent: "flex-start" }} onClick={() => void probeCandidate(candidate)}>
                        <span>
                          <strong>{candidate.name}</strong>
                          {candidate.subtitle ? <small className="muted"> · {candidate.subtitle}</small> : null}
                          <br />
                          <small className="muted">Fonte: {candidate.provider} · código: {candidate.id}{candidate.providers?.length ? ` · confirmações: ${candidate.providers.join(", ")}` : ""}{!hasEspn ? " · sem código ESPN" : ""}</small>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {probing && <p role="status">Consultando dados da liga na ESPN...</p>}
            {probe && selected && (
              <fieldset className="studio-form-group">
                <legend>Dados encontrados</legend>
                <p><strong>{probe.name || selected.name}</strong> <code>{selected.id}</code></p>
                <ul>
                  <li>Times encontrados: <strong>{probe.teams ?? 0}</strong></li>
                  <li>Jogos encontrados na temporada: <strong>{probe.fixtures ?? 0}</strong></li>
                  <li>Linhas de classificação: <strong>{probe.standings ?? 0}</strong></li>
                  <li>Transmissões: <strong>guia da liga-mãe (herdado)</strong> até confirmação específica.</li>
                </ul>
                {probe.teamSample?.length ? <p className="muted">Times (amostra): {probe.teamSample.join(", ")}.</p> : null}
                {probe.warnings?.length ? <p className="muted">{probe.warnings.join(" ")}</p> : null}
                {probe.sources?.length ? (
                  <p className="muted">
                    Fontes: {probe.sources.map(observation).join(" · ")}
                  </p>
                ) : null}
              </fieldset>
            )}

            <fieldset className="studio-form-group">
              <legend>Prioridade de fontes (opcional)</legend>
              <p className="muted">A ESPN continua sendo a fonte canônica de código e cadastro. Se houver credencial configurada, você pode priorizar jogos/classificação já na criação.</p>
              {routeProviders.map((provider) => (
                <div key={provider.id} style={{ display: "grid", gridTemplateColumns: "150px 1fr auto auto", gap: 8, alignItems: "center" }}>
                  <strong>{provider.name}</strong>
                  <input
                    value={routeCodes[provider.id]}
                    onChange={(event) => setRouteCodes((previous) => ({ ...previous, [provider.id]: event.target.value }))}
                    placeholder={provider.hint}
                    maxLength={16}
                  />
                  <label>
                    <input
                      type="checkbox"
                      checked={routeFlags[provider.id].games}
                      onChange={(event) => setRouteFlags((previous) => ({ ...previous, [provider.id]: { ...previous[provider.id], games: event.target.checked } }))}
                    />{" "}Jogos
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={routeFlags[provider.id].standings}
                      onChange={(event) => setRouteFlags((previous) => ({ ...previous, [provider.id]: { ...previous[provider.id], standings: event.target.checked } }))}
                    />{" "}Classificação
                  </label>
                </div>
              ))}
              <small className="muted">API-Football usa o código numérico da liga; football-data.org usa o código da competição. Sem código, a divisão usa a ESPN.</small>
            </fieldset>

            {divisionMessage && <Notice>{divisionMessage}</Notice>}
            <p className="muted">Ao criar, o Sportstates salva a divisão, tenta importar os times pelo ESPN e passa a consultar jogos/classificação pelo código da liga. Se alguma fonte estiver indisponível, o cadastro é mantido e pode ser ajustado depois.</p>
            <div className="modal-actions">
              <button type="button" disabled={saving} onClick={() => setDivisionParent(null)}>Cancelar</button>
              <button className="admin-primary" disabled={saving || !selected || probing}>
                {saving ? "Criando..." : "Criar divisão"}
              </button>
            </div>
          </form>
        </div>
      )}

      {broadcastLeague && (
        <div className="admin-modal-backdrop" onClick={(event) => { if (event.target === event.currentTarget && !saving) setBroadcastLeague(null); }}>
          <div className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="broadcast-title">
            <div className="modal-head">
              <h2 id="broadcast-title">Transmissões · {broadcastLeague.name}</h2>
              <button type="button" className="icon-button" onClick={() => setBroadcastLeague(null)} aria-label="Fechar" disabled={saving}>×</button>
            </div>
            <p className="muted">
              Cadastre apenas links oficiais revisados. Sem guia próprio, a divisão continua herdando o guia da liga-mãe
              {broadcastLeague.parent_name ? ` (${broadcastLeague.parent_name})` : ""} como alternativa.
            </p>
            {broadcastLinks.map((link, index) => (
              <fieldset className="studio-form-group" key={`${link.id}:${index}`}>
                <legend>Transmissão {index + 1}</legend>
                <label>Nome exibido
                  <input value={link.name} maxLength={120} onChange={(event) => updateBroadcast(index, { name: event.target.value })} placeholder="Ex.: Disney+ Premium" />
                </label>
                <label>Link oficial (HTTPS)
                  <input value={link.url} maxLength={1000} onChange={(event) => updateBroadcast(index, { url: event.target.value })} placeholder="https://…" />
                </label>
                <label>Fonte da confirmação (HTTPS)
                  <input value={link.sourceUrl || ""} maxLength={1000} onChange={(event) => updateBroadcast(index, { sourceUrl: event.target.value })} placeholder="https://…" />
                </label>
                <label>Observação
                  <textarea value={link.note || ""} maxLength={500} rows={2} onChange={(event) => updateBroadcast(index, { note: event.target.value })} />
                </label>
                <label>Acesso
                  <select value={link.access || "check"} onChange={(event) => updateBroadcast(index, { access: event.target.value })}>
                    <option value="check">Conferir</option>
                    <option value="subscription">Assinatura</option>
                    <option value="free">Grátis</option>
                  </select>
                </label>
                <button type="button" className="admin-team-delete" onClick={() => setBroadcastLinks((previous) => previous.filter((_, position) => position !== index))}>Remover</button>
              </fieldset>
            ))}
            <div className="admin-team-actions">
              <button
                type="button"
                className="quiet-button"
                onClick={() => setBroadcastLinks((previous) => [
                  ...previous,
                  {
                    id: globalThis.crypto?.randomUUID?.() || `division-${Date.now()}`,
                    name: "",
                    url: "",
                    access: "check",
                    kind: "platform",
                    note: "",
                  },
                ])}
              >
                Adicionar transmissão
              </button>
            </div>
            {message && <Notice error>{message}</Notice>}
            <div className="modal-actions">
              <button type="button" disabled={saving} onClick={() => setBroadcastLeague(null)}>Cancelar</button>
              <button type="button" className="admin-primary" disabled={saving} onClick={() => void saveBroadcasts()}>
                {saving ? "Salvando…" : "Salvar transmissões"}
              </button>
            </div>
          </div>
        </div>
      )}

      {form && (
        <div className="admin-modal-backdrop" onClick={(event) => { if (event.target === event.currentTarget && !saving) setForm(null); }}>
          <form className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="league-title" onSubmit={save}>
            <div className="modal-head">
              <h2 id="league-title">{editing ? "Editar liga" : "Nova liga"}</h2>
              <button type="button" className="icon-button" onClick={() => setForm(null)} aria-label="Fechar" disabled={saving}>×</button>
            </div>
            <fieldset className="studio-form-group">
              <legend>Identificação da competição</legend>
              <label>Esporte{" "}
                <select value={form.sport} disabled={editing} onChange={(e) => setForm({ ...form, sport: e.target.value })}>
                  {sports.map((s) => (<option key={s.id} value={s.id}>{s.name}</option>))}
                </select>
              </label>
              <label>Código da liga
                <input required maxLength={80} pattern="[a-zA-Z0-9][a-zA-Z0-9._\-]*" value={form.id} readOnly={editing} onChange={(e) => setForm({ ...form, id: e.target.value })} placeholder="Ex.: bra.1" aria-describedby="league-code-help" />
                <small id="league-code-help">Use o código do catálogo do Sportstates, quando existir. Para divisões ESPN, o código normalmente é o slug (ex.: eng.2).</small>
              </label>
              <label>Nome no portal{" "}
                <input required maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>
            </fieldset>
            <fieldset className="studio-form-group">
              <legend>Logo (opcional)</legend>
              <label>Endereço da imagem em HTTPS{" "}
                <input type="url" maxLength={1000} value={form.logo_url} onChange={(e) => setForm({ ...form, logo_url: e.target.value })} placeholder="https://…" />
              </label>
              <label>Ou envie um arquivo{" "}
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => void upload(e.target.files?.[0])} />
                <small>PNG, JPG ou WebP, até 256 KB.</small>
              </label>
              {form.upload && <small>Imagem selecionada para upload.</small>}
              {(form.upload || form.logo_url.startsWith("https://")) && (
                <div>
                  <small className="muted">Prévia da logo</small><br />
                  <img
                    className="admin-league-logo"
                    src={form.upload ? `data:${form.upload.mime};base64,${form.upload.base64}` : form.logo_url}
                    alt="Prévia da logo da liga"
                  />
                </div>
              )}
            </fieldset>
            <p>O cadastro define a apresentação da liga. Use Fontes para configurar jogos e classificação das ligas compatíveis.</p>
            {message && <Notice error>{message}</Notice>}
            <div className="modal-actions">
              <button type="button" disabled={saving} onClick={() => setForm(null)}>Cancelar</button>
              <button className="admin-primary" disabled={saving}>{saving ? "Salvando…" : "Salvar liga"}</button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
