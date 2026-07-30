// CricAPI adapter. Server-only (.server.ts suffix keeps it out of the
// client bundle). Maps CricAPI payloads INTO the neutral domain types.
// Never exports raw provider shapes.

import type {
  CricketDataService,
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
  MatchFormat,
  MatchStatus,
  InningsScore,
  TeamRef,
} from "./types";

const BASE = "https://api.cricapi.com/v1";

// ---------------------------------------------------------------------------
// Server-side cache + in-flight request deduplication.
//
// CricAPI's free tier is heavily rate-limited, so every outbound call is
// funneled through `callCricApi` which:
//   1. Returns a cached response if one exists and is still fresh.
//   2. Coalesces concurrent identical requests into a single fetch.
//   3. Falls back to a stale cached value if the upstream fails, so the UI
//      stays populated during transient errors or quota exhaustion.
//
// TTLs per endpoint (seconds):
//   /currentMatches, /matches, /match_info   -> 60s   (live-ish)
//   /series, /series_info                    -> 6h
//   /players, /players_info                  -> 24h
//   (teams/rankings are derived — see listTeams/getRankings)
// ---------------------------------------------------------------------------

type CacheEntry = { value: unknown; expiresAt: number };
const cache = new Map<string, CacheEntry>();
const inflight = new Map<string, Promise<unknown>>();

const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;

const TTL_BY_PATH: Record<string, number> = {
  "/currentMatches": 60 * SECOND,
  "/matches": 60 * SECOND,
  "/match_info": 60 * SECOND,
  "/series": 6 * HOUR,
  "/series_info": 6 * HOUR,
  "/players": 24 * HOUR,
  "/players_info": 24 * HOUR,
  "/iccStandings": 12 * HOUR,
  "/countries": 24 * HOUR,
};
const DEFAULT_TTL = 5 * MINUTE;

function ttlFor(path: string): number {
  return TTL_BY_PATH[path] ?? DEFAULT_TTL;
}

function parseFormat(v?: string): MatchFormat {
  const s = (v ?? "").toLowerCase();
  if (s.includes("test")) return "TEST";
  if (s.includes("odi")) return "ODI";
  if (s.includes("t20") || s.includes("twenty")) return "T20";
  if (s.includes("hundred")) return "HUNDRED";
  if (s.includes("t10")) return "T10";
  return "OTHER";
}

function parseStatus(match: {
  matchStarted?: boolean;
  matchEnded?: boolean;
  status?: string;
}): MatchStatus {
  if (match.matchEnded) return "completed";
  if (match.matchStarted) return "live";
  const s = (match.status ?? "").toLowerCase();
  if (s.includes("aband")) return "abandoned";
  if (s.includes("no result")) return "abandoned";
  return "upcoming";
}
function teamRef(
  name?: string,
  info?: { teamInfo?: Array<{ name: string; shortname?: string; img?: string }> }
): TeamRef {
  const safeName = name ?? "Unknown Team";
  const info1 = info?.teamInfo?.find((t) => t.name === safeName);

  return {
    id: safeName.toLowerCase().replace(/\s+/g, "-"),
    name: safeName,
    shortName: info1?.shortname,
    logoUrl: info1?.img,
  };
}

type RawMatch = {
  id: string;
  name: string;
  matchType?: string;
  status?: string;
  venue?: string;
  date?: string;
  dateTimeGMT?: string;
  teams?: [string, string];
  teamInfo?: Array<{ name: string; shortname?: string; img?: string }>;
  score?: Array<{ r?: number; w?: number; o?: number; inning?: string }>;
  series_id?: string;
  seriesName?: string;
  matchStarted?: boolean;
  matchEnded?: boolean;
  tossWinner?: string;
  tossChoice?: string;
};

function toSummary(raw: RawMatch): MatchSummary {
  const teams: [TeamRef, TeamRef] = [
  teamRef(raw.teams?.[0], raw),
  teamRef(raw.teams?.[1], raw),
  ];
  const scores: InningsScore[] | undefined = raw.score?.map((s, i) => ({
    teamId: teams[i % teams.length].id,
    teamName: (s.inning?.split(" Inning")[0] ?? teams[i % teams.length].name).trim(),
    runs: s.r,
    wickets: s.w,
    overs: s.o,
    inning: i + 1,
  }));
  return {
    id: raw.id,
    name: raw.name,
    status: parseStatus(raw),
    statusText: raw.status,
    format: parseFormat(raw.matchType),
    venue: raw.venue,
    startTime: raw.dateTimeGMT ?? raw.date,
    seriesId: raw.series_id,
    seriesName: raw.seriesName,
    teams,
    scores,
    tossWinner: raw.tossWinner,
    tossDecision: raw.tossChoice,
    matchType: raw.matchType,
  };
}

async function callCricApi<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const key = process.env.CRICAPI_KEY;
  if (!key) {
    throw new Error(
      "CRICAPI_KEY is not configured. Add it in Project Settings → Secrets to enable live data.",
    );
  }
  // Cache key excludes the api key so rotating the secret doesn't
  // invalidate the cache unnecessarily.
  const paramStr = new URLSearchParams(params).toString();
  const cacheKey = `${path}?${paramStr}`;
  const now = Date.now();

  const cached = cache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.value as T;
  }

  const existing = inflight.get(cacheKey);
  if (existing) return existing as Promise<T>;

  const qs = new URLSearchParams({ apikey: key, ...params });
  const url = `${BASE}${path}?${qs.toString()}`;

  const promise = (async () => {
    try {
      const res = await fetch(url, { headers: { accept: "application/json" } });
      if (!res.ok) {
        throw new Error(`CricAPI request failed: ${res.status} ${res.statusText}`);
      }
      const json = (await res.json()) as {
        status: string;
        data?: T;
        info?: unknown;
        reason?: string;
      };
      if (json.status && json.status !== "success") {
        throw new Error(`CricAPI error: ${json.reason ?? json.status}`);
      }
      const value = (json.data ?? ([] as unknown as T)) as T;
      cache.set(cacheKey, { value, expiresAt: Date.now() + ttlFor(path) });
      return value;
    } catch (err) {
      // Serve stale on failure so quota hiccups don't blank the UI.
      if (cached) return cached.value as T;
      throw err;
    } finally {
      inflight.delete(cacheKey);
    }
  })();

  inflight.set(cacheKey, promise);
  return promise;
}

export const cricApiAdapter: CricketDataService = {
  providerName: "cricapi",

  async listLiveMatches() {
    const raw = await callCricApi<RawMatch[]>("/currentMatches", { offset: "0" });
    return raw.map(toSummary).filter((m) => m.status === "live");
  },
  async listUpcomingMatches() {
   const raw = await callCricApi<RawMatch[]>("/matches", { offset: "0" });

   return raw
    .filter(
      (m) =>
        !m.matchStarted &&
        !m.matchEnded &&
        m.teams &&
        m.teams.length === 2 &&
        m.teams[0] !== "Tbc" &&
        m.teams[1] !== "Tbc"
    )
    .sort(
      (a, b) =>
        new Date(a.dateTimeGMT ?? a.date ?? "").getTime() -
        new Date(b.dateTimeGMT ?? b.date ?? "").getTime()
    )
    .map(toSummary)
    .slice(0, 40);
  },

  async listRecentMatches() {
    const raw = await callCricApi<RawMatch[]>("/matches", { offset: "0" });
    return raw.map(toSummary).filter((m) => m.status === "completed").slice(0, 40);
  },

  async getMatch(id: string): Promise<MatchDetail | null> {
    const raw = await callCricApi<RawMatch & { scorecard?: unknown }>("/match_info", { id });
    if (!raw || !raw.id) return null;
    const summary = toSummary(raw);
    return {
      ...summary,
      scorecards: [], // CricAPI scorecard endpoint requires paid plan; UI shows empty state
      commentary: [],
    };
  },

  async listSeries() {
    const raw = await callCricApi<Array<{ id: string; name: string; startDate?: string; endDate?: string; odi?: number; t20?: number; test?: number; matches?: number }>>("/series", { offset: "0" });
    return raw.map(
      (s): SeriesSummary => ({
        id: s.id,
        name: s.name,
        startDate: s.startDate,
        endDate: s.endDate,
        matchesCount: s.matches,
      }),
    );
  },

  async getSeries(id: string): Promise<SeriesDetail | null> {
    const raw = await callCricApi<{ info?: { id: string; name: string; startDate?: string; endDate?: string }; matchList?: RawMatch[] }>(
      "/series_info",
      { id },
    );
    if (!raw?.info) return null;
    return {
      id: raw.info.id,
      name: raw.info.name,
      startDate: raw.info.startDate,
      endDate: raw.info.endDate,
      matches: raw.matchList?.map(toSummary) ?? [],
    };
  },

  async searchPlayers(q: string): Promise<PlayerSummary[]> {
    if (!q.trim()) return [];
    const raw = await callCricApi<Array<{ id: string; name: string; country?: string }>>("/players", {
      offset: "0",
      search: q,
    });
    return raw.map((p) => ({ id: p.id, name: p.name, country: p.country }));
  },

  async getPlayer(id: string): Promise<PlayerDetail | null> {
    const raw = await callCricApi<{
      id: string;
      name: string;
      country?: string;
      role?: string;
      battingStyle?: string;
      bowlingStyle?: string;
      playerImg?: string;
      dateOfBirth?: string;
    }>("/players_info", { id });
    if (!raw?.id) return null;
    return {
      id: raw.id,
      name: raw.name,
      country: raw.country,
      role: raw.role,
      battingStyle: raw.battingStyle,
      bowlingStyle: raw.bowlingStyle,
      imageUrl: raw.playerImg,
      dateOfBirth: raw.dateOfBirth,
      batting: [],
      bowling: [],
    };
  },

  async listTeams(): Promise<TeamSummary[]> {
    // CricAPI has no first-class teams endpoint on the free tier.
    // Derive from current matches so the UI always shows real teams.
    const matches = await callCricApi<RawMatch[]>("/currentMatches", { offset: "0" });
    const seen = new Map<string, TeamSummary>();
    for (const m of matches) {
      for (const name of m.teams ?? []) {
        const t = teamRef(name, m);
        if (!seen.has(t.id)) seen.set(t.id, t);
      }
    }
    return [...seen.values()];
  },

  async getTeam(id: string): Promise<TeamDetail | null> {
    const teams = await this.listTeams();
    const t = teams.find((x) => x.id === id);
    return t ?? null;
  },

  async getRankings() {
    // CricAPI's free plan does not expose ICC rankings.
    // Return empty so the UI renders its empty-state instead of fabricating numbers.
    const empty: RankingEntry[] = [];
    return empty;
  },
  async listNews(): Promise<NewsArticle[]> {
  const key = process.env.NEWS_API_KEY;

  if (!key) return [];

  try {
    const res = await fetch(
      `https://newsapi.org/v2/everything?q=cricket&language=en&sortBy=publishedAt&pageSize=10&apiKey=${key}`
    );

    const json = await res.json();

    if (!json.articles) return [];

    return json.articles.map((a: any, index: number) => ({
      id: String(index),
      title: a.title,
      summary: a.description,
      imageUrl: a.urlToImage,
      publishedAt: a.publishedAt,
      source: a.source?.name,
      url: a.url,
    }));
  } catch (err) {
    console.error("News API Error:", err);
    return [];
  }
  },

  async globalSearch(q: string): Promise<SearchResult[]> {
    if (!q.trim()) return [];
    const [players, series] = await Promise.all([
      this.searchPlayers(q).catch(() => []),
      this.listSeries()
        .then((all) => all.filter((s) => s.name.toLowerCase().includes(q.toLowerCase())).slice(0, 10))
        .catch(() => []),
    ]);
    return [
      ...players.slice(0, 15).map<SearchResult>((p) => ({
        type: "player",
        id: p.id,
        name: p.name,
        subtitle: p.country,
      })),
      ...series.map<SearchResult>((s) => ({
        type: "series",
        id: s.id,
        name: s.name,
        subtitle: s.startDate ? `Starts ${s.startDate}` : undefined,
      })),
    ];
  },
};