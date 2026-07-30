// React Query wrappers around the server functions. Components import
// ONLY from here — never from api.functions.ts directly — so the
// caching/staleTime strategy stays centralized.
import { queryOptions } from "@tanstack/react-query";

import {
  fetchLiveMatches,
  fetchUpcomingMatches,
  fetchRecentMatches,
  fetchMatch,
  fetchSeriesList,
  fetchSeries,
  fetchPlayer,
  searchPlayers,
  fetchTeams,
  fetchTeam,
  fetchRankings,
  fetchNews,
  globalSearch,
} from "./api.functions";

// Client-side stale times mirror the server cache TTLs in cricapi.server.ts
// so React Query doesn't ask the server for data the server would just
// return from its own cache. Background refetches are opt-in per query.
const LIVE_STALE = 60_000; // matches
const SERIES_STALE = 6 * 60 * 60_000; // series
const DIRECTORY_STALE = 24 * 60 * 60_000; // players, teams
const RANKINGS_STALE = 12 * 60 * 60_000;

export const liveMatchesQuery = () =>
  queryOptions({
    queryKey: ["cricket", "matches", "live"],
    queryFn: () => fetchLiveMatches(),
    staleTime: LIVE_STALE,
    refetchInterval: LIVE_STALE,
    refetchIntervalInBackground: false,
  });

export const upcomingMatchesQuery = () =>
  queryOptions({
    queryKey: ["cricket", "matches", "upcoming"],
    queryFn: () => fetchUpcomingMatches(),
    staleTime: LIVE_STALE,
  });

export const recentMatchesQuery = () =>
  queryOptions({
    queryKey: ["cricket", "matches", "recent"],
    queryFn: () => fetchRecentMatches(),
    staleTime: LIVE_STALE,
  });

export const matchQuery = (id: string) =>
  queryOptions({
    queryKey: ["cricket", "match", id],
    queryFn: () => fetchMatch({ data: { id } }),
    staleTime: LIVE_STALE,
    refetchInterval: LIVE_STALE,
    refetchIntervalInBackground: false,
  });

export const seriesListQuery = () =>
  queryOptions({
    queryKey: ["cricket", "series"],
    queryFn: () => fetchSeriesList(),
    staleTime: SERIES_STALE,
  });

export const seriesQuery = (id: string) =>
  queryOptions({
    queryKey: ["cricket", "series", id],
    queryFn: () => fetchSeries({ data: { id } }),
    staleTime: SERIES_STALE,
  });

export const playerQuery = (id: string) =>
  queryOptions({
    queryKey: ["cricket", "player", id],
    queryFn: () => fetchPlayer({ data: { id } }),
    staleTime: DIRECTORY_STALE,
  });

export const playerSearchQuery = (q: string) =>
  queryOptions({
    queryKey: ["cricket", "players", "search", q],
    queryFn: () => searchPlayers({ data: { q } }),
    staleTime: DIRECTORY_STALE,
    enabled: q.trim().length > 1,
  });

export const teamsQuery = () =>
  queryOptions({
    queryKey: ["cricket", "teams"],
    queryFn: () => fetchTeams(),
    staleTime: DIRECTORY_STALE,
  });

export const teamQuery = (id: string) =>
  queryOptions({
    queryKey: ["cricket", "team", id],
    queryFn: () => fetchTeam({ data: { id } }),
    staleTime: DIRECTORY_STALE,
  });

export const rankingsQuery = (args: {
  category: "batting" | "bowling" | "allrounder" | "team";
  format: "test" | "odi" | "t20";
  gender: "men" | "women";
}) =>
  queryOptions({
    queryKey: ["cricket", "rankings", args.category, args.format, args.gender],
    queryFn: () => fetchRankings({ data: args }),
    staleTime: RANKINGS_STALE,
  });

export const newsQuery = () =>
  queryOptions({
    queryKey: ["cricket", "news"],
    queryFn: () => fetchNews(),
    staleTime: RANKINGS_STALE,
  });

export const globalSearchQuery = (q: string) =>
  queryOptions({
    queryKey: ["cricket", "search", q],
    queryFn: () => globalSearch({ data: { q } }),
    staleTime: DIRECTORY_STALE,
    enabled: q.trim().length > 1,
  });