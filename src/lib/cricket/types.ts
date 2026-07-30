// Core domain types for the cricket platform. All UI components consume
// these types. Adapters (CricAPI, Cricbuzz, SportMonks, etc.) must map
// their provider payloads INTO these shapes so the UI never depends on
// any specific vendor.

export type MatchFormat = "T20" | "ODI" | "TEST" | "T10" | "HUNDRED" | "OTHER";
export type MatchStatus = "live" | "upcoming" | "completed" | "abandoned" | "unknown";

export interface TeamRef {
  id: string;
  name: string;
  shortName?: string;
  logoUrl?: string;
  country?: string;
}

export interface InningsScore {
  teamId: string;
  teamName: string;
  runs?: number;
  wickets?: number;
  overs?: number;
  declared?: boolean;
  inning?: number;
}

export interface MatchSummary {
  id: string;
  name: string;
  status: MatchStatus;
  statusText?: string;
  format: MatchFormat;
  venue?: string;
  city?: string;
  startTime?: string; // ISO
  seriesId?: string;
  seriesName?: string;
  teams: [TeamRef, TeamRef];
  scores?: InningsScore[];
  tossWinner?: string;
  tossDecision?: string;
  result?: string;
  matchType?: string;
}

export interface BattingLine {
  playerId: string;
  playerName: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  strikeRate: number;
  dismissal?: string;
  notOut?: boolean;
}

export interface BowlingLine {
  playerId: string;
  playerName: string;
  overs: number;
  maidens: number;
  runs: number;
  wickets: number;
  economy: number;
}

export interface InningsScorecard {
  teamId: string;
  teamName: string;
  inning: number;
  batting: BattingLine[];
  bowling: BowlingLine[];
  extras?: number;
  total?: number;
  overs?: number;
  wickets?: number;
  fallOfWickets?: Array<{ playerName: string; score: string; over: number }>;
}

export interface CommentaryEvent {
  over: number;
  ball: number;
  runs: number;
  wicket?: boolean;
  text: string;
  timestamp?: string;
}

export interface MatchDetail extends MatchSummary {
  scorecards: InningsScorecard[];
  commentary?: CommentaryEvent[];
  playingXI?: Record<string, string[]>; // teamId -> playerIds
  partnerships?: Array<{ inning: number; runs: number; balls: number; players: [string, string] }>;
  runRate?: { current?: number; required?: number };
  winProbability?: Array<{ over: number; teamAId: string; teamAProb: number }>;
  summary?: string;
}

export interface PlayerSummary {
  id: string;
  name: string;
  country?: string;
  role?: string;
  battingStyle?: string;
  bowlingStyle?: string;
  imageUrl?: string;
  dateOfBirth?: string;
}

export interface PlayerStatLine {
  format: MatchFormat | string;
  matches?: number;
  innings?: number;
  runs?: number;
  average?: number;
  strikeRate?: number;
  highest?: string;
  fifties?: number;
  hundreds?: number;
  wickets?: number;
  bowlingAverage?: number;
  economy?: number;
  bestBowling?: string;
}

export interface PlayerDetail extends PlayerSummary {
  biography?: string;
  batting?: PlayerStatLine[];
  bowling?: PlayerStatLine[];
  recentForm?: Array<{ matchId: string; matchName: string; runs?: number; wickets?: number; date?: string }>;
  achievements?: string[];
}

export interface TeamSummary extends TeamRef {}

export interface TeamDetail extends TeamRef {
  captain?: string;
  coach?: string;
  squad?: PlayerSummary[];
  playingXI?: PlayerSummary[];
  bench?: PlayerSummary[];
  fixtures?: MatchSummary[];
  results?: MatchSummary[];
  achievements?: string[];
}

export interface SeriesSummary {
  id: string;
  name: string;
  startDate?: string;
  endDate?: string;
  matchesCount?: number;
  format?: string;
  status?: string;
}

export interface PointsTableRow {
  teamId: string;
  teamName: string;
  played: number;
  won: number;
  lost: number;
  tied?: number;
  noResult?: number;
  points: number;
  netRunRate?: number;
}

export interface SeriesDetail extends SeriesSummary {
  teams?: TeamSummary[];
  matches?: MatchSummary[];
  pointsTable?: PointsTableRow[];
  topPerformers?: {
    batting?: Array<{ playerId: string; playerName: string; runs: number }>;
    bowling?: Array<{ playerId: string; playerName: string; wickets: number }>;
  };
}

export interface RankingEntry {
  rank: number;
  playerId?: string;
  teamId?: string;
  name: string;
  country?: string;
  rating: number;
  points?: number;
}

export type RankingCategory = "batting" | "bowling" | "allrounder" | "team";
export type RankingFormat = "test" | "odi" | "t20";
export type RankingGender = "men" | "women";

export interface NewsArticle {
  id: string;
  title: string;
  summary?: string;
  body?: string;
  imageUrl?: string;
  publishedAt?: string;
  source?: string;
  url?: string;
  category?: string;
}

export interface SearchResult {
  type: "player" | "team" | "series" | "match" | "venue";
  id: string;
  name: string;
  subtitle?: string;
  imageUrl?: string;
}

export interface Paginated<T> {
  items: T[];
  offset?: number;
  total?: number;
}

// Adapter contract. Any provider (CricAPI / Cricbuzz / SportMonks / mock)
// implements this so the rest of the app never touches a vendor SDK.
export interface CricketDataService {
  readonly providerName: string;
  listLiveMatches(): Promise<MatchSummary[]>;
  listUpcomingMatches(): Promise<MatchSummary[]>;
  listRecentMatches(): Promise<MatchSummary[]>;
  getMatch(id: string): Promise<MatchDetail | null>;
  listSeries(): Promise<SeriesSummary[]>;
  getSeries(id: string): Promise<SeriesDetail | null>;
  searchPlayers(q: string): Promise<PlayerSummary[]>;
  getPlayer(id: string): Promise<PlayerDetail | null>;
  listTeams(): Promise<TeamSummary[]>;
  getTeam(id: string): Promise<TeamDetail | null>;
  getRankings(args: { category: RankingCategory; format: RankingFormat; gender: RankingGender }): Promise<RankingEntry[]>;
  listNews(): Promise<NewsArticle[]>;
  globalSearch(q: string): Promise<SearchResult[]>;
}