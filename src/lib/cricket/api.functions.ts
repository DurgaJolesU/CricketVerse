// Thin RPC layer. Each server function delegates to the resolved adapter.
// The client only ever talks to these functions — never a provider SDK.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type {
  MatchSummary,
  MatchDetail,
  PlayerSummary,
  PlayerDetail,
  TeamSummary,
  TeamDetail,
  SeriesSummary,
  SeriesDetail,
  RankingEntry,
  NewsArticle,
  SearchResult,
} from "./types";

async function svc() {
  const { getCricketService } = await import("./service.server");
  return getCricketService();
}

export const fetchLiveMatches = createServerFn({ method: "GET" }).handler(
  async (): Promise<MatchSummary[]> => (await svc()).listLiveMatches(),
);

export const fetchUpcomingMatches = createServerFn({ method: "GET" }).handler(
  async (): Promise<MatchSummary[]> => (await svc()).listUpcomingMatches(),
);

export const fetchRecentMatches = createServerFn({ method: "GET" }).handler(
  async (): Promise<MatchSummary[]> => (await svc()).listRecentMatches(),
);

const idInput = z.object({ id: z.string().min(1) });

export const fetchMatch = createServerFn({ method: "GET" })
  .inputValidator((d) => idInput.parse(d))
  .handler(async ({ data }): Promise<MatchDetail | null> => (await svc()).getMatch(data.id));

export const fetchSeriesList = createServerFn({ method: "GET" }).handler(
  async (): Promise<SeriesSummary[]> => (await svc()).listSeries(),
);

export const fetchSeries = createServerFn({ method: "GET" })
  .inputValidator((d) => idInput.parse(d))
  .handler(async ({ data }): Promise<SeriesDetail | null> => (await svc()).getSeries(data.id));

export const fetchPlayer = createServerFn({ method: "GET" })
  .inputValidator((d) => idInput.parse(d))
  .handler(async ({ data }): Promise<PlayerDetail | null> => (await svc()).getPlayer(data.id));

export const searchPlayers = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ q: z.string() }).parse(d))
  .handler(async ({ data }): Promise<PlayerSummary[]> => (await svc()).searchPlayers(data.q));

export const fetchTeams = createServerFn({ method: "GET" }).handler(
  async (): Promise<TeamSummary[]> => (await svc()).listTeams(),
);

export const fetchTeam = createServerFn({ method: "GET" })
  .inputValidator((d) => idInput.parse(d))
  .handler(async ({ data }): Promise<TeamDetail | null> => (await svc()).getTeam(data.id));

export const fetchRankings = createServerFn({ method: "GET" })
  .inputValidator((d) =>
    z
      .object({
        category: z.enum(["batting", "bowling", "allrounder", "team"]),
        format: z.enum(["test", "odi", "t20"]),
        gender: z.enum(["men", "women"]),
      })
      .parse(d),
  )
  .handler(async ({ data }): Promise<RankingEntry[]> => (await svc()).getRankings(data));

export const fetchNews = createServerFn({ method: "GET" }).handler(
  async (): Promise<NewsArticle[]> => (await svc()).listNews(),
);

export const globalSearch = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ q: z.string() }).parse(d))
  .handler(async ({ data }): Promise<SearchResult[]> => (await svc()).globalSearch(data.q));