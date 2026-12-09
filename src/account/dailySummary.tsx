import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAccount } from "./AccountProvider";
import type { FavoriteTeam } from "./AccountProvider";
import type { Match } from "../types";
import { time } from "../hooks";
import { matchScore, Crest } from "../components/shared";
import MatchBroadcasts from "../components/MatchBroadcasts";
import { keyOf } from "../catalog";

export type Summary = {
  date: string;
  live: Match[];
  upcoming: Match[];
  results: Match[];
  watch: Match[];
  news: {
    title: string;
    url: string;
    published: string;
    sourceName?: string;
  }[];
  teams: FavoriteTeam[];
  partial: boolean;
  onboarding: boolean;
  fetchedAt: string;
};

/**
 * Loads the account summary. Pass `scope: "favorites"` to skip the news feed
 * when the caller only needs match names (e.g. the favorites page).
 */
export function useDailySummary({ scope }: { scope?: "favorites" } = {}) {
  const { user, request } = useAccount();
  const [state, setState] = useState<{
    owner?: string;
    data?: Summary;
    error?: string;
    loading: boolean;
  }>({ loading: true });
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision((r) => r + 1), []);
  const path = scope === "favorites" ? "/api/me/summary?scope=favorites" : "/api/me/summary";
  useEffect(() => {
    if (!user) {
      setState({ loading: false });
      return;
    }
    const owner = user.id;
    const controller = new AbortController();
    setState({ owner, loading: true });
    void request<Summary>(path, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setState({ owner, data, loading: false });
      })
      .catch((e) => {
        if (!controller.signal.aborted)
          setState({ owner, error: e.message, loading: false });
      });
    return () => controller.abort();
  }, [user?.id, request, revision, path]);
  return {
    ...(state.owner === user?.id ? state : { loading: !!user }),
    refresh,
  };
}

export function SummaryMatch({
  match,
  watch = false,
}: {
  match: Match;
  watch?: boolean;
}) {
  return (
    <article className="summary-match">
      <Link to={"/partida/" + keyOf(match)} className="summary-match-link">
        <small>
          {match.leagueName} ·{" "}
          {match.state === "live"
            ? "Ao vivo"
            : match.state === "finished"
              ? "Encerrado"
              : time(match.date) + " BRT"}
        </small>
        <span>
          <Crest team={match.home} />
          <b>{match.home.name}</b>
          <strong>{match.state === "scheduled" ? "×" : matchScore(match)}</strong>
          <b>{match.away.name}</b>
          <Crest team={match.away} />
        </span>
      </Link>
      {watch && <MatchBroadcasts match={match} />}
    </article>
  );
}
