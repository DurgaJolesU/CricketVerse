import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type {
  MatchSummary,
  PlayerSummary,
  TeamSummary,
  SeriesSummary,
  RankingEntry,
  NewsArticle,
} from "@/lib/cricket/types";
import { Trophy, Users, Newspaper, User } from "lucide-react";

function formatOvers(o?: number) {
  if (o == null) return "";
  return o.toFixed(1);
}

function scoreLine(runs?: number, wickets?: number, overs?: number) {
  if (runs == null) return "—";
  const w = wickets != null ? `/${wickets}` : "";
  const o = overs != null ? ` (${formatOvers(overs)})` : "";
  return `${runs}${w}${o}`;
}

export function MatchCard({ match }: { match: MatchSummary }) {
  const [teamA, teamB] = match.teams;
  const scoreA = match.scores?.find((s) => s.teamId === teamA.id) ?? match.scores?.[0];
  const scoreB = match.scores?.find((s) => s.teamId === teamB.id) ?? match.scores?.[1];

  return (
    <Link
      to="/match/$id"
      params={{ id: match.id }}
      className="group block"
      preload="intent"
    >
      <Card className="h-full transition-all hover:border-primary/40 hover:shadow-md">
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-[10px] uppercase tracking-wide">
              {match.format}
            </Badge>
            {match.status === "live" ? (
              <Badge
                className="animate-pulse text-[10px] uppercase tracking-wide"
                style={{ backgroundColor: "var(--live)", color: "var(--live-foreground)" }}
              >
                Live
              </Badge>
            ) : (
              <Badge variant="outline" className="text-[10px] uppercase tracking-wide">
                {match.status}
              </Badge>
            )}
          </div>
          <span className="line-clamp-1 text-xs text-muted-foreground">
            {match.seriesName ?? match.venue ?? ""}
          </span>
        </CardHeader>
        <CardContent className="space-y-2">
          <TeamLine team={teamA} score={scoreA} />
          <TeamLine team={teamB} score={scoreB} />
          <div className="space-y-1 pt-1">
           <p className="line-clamp-2 text-xs font-medium">
             {match.name}
           </p>

           <p className="text-xs text-muted-foreground">
             {match.startTime
             ? new Date(match.startTime).toLocaleString()
             : "Date not available"}
           </p>

           <p className="line-clamp-1 text-xs text-muted-foreground">
             {match.venue || "Venue not announced"}
           </p>

           {match.statusText && (
             <p className="line-clamp-2 text-xs text-muted-foreground">
             {match.statusText}
            </p>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function TeamLine({
  team,
  score,
}: {
  team: { name: string; shortName?: string; logoUrl?: string };
  score?: { runs?: number; wickets?: number; overs?: number };
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2">
        {team.logoUrl ? (
          <img src={team.logoUrl} alt="" className="h-6 w-6 rounded-full object-cover" />
        ) : (
          <div className="grid h-6 w-6 place-items-center rounded-full bg-muted text-[10px] font-semibold text-muted-foreground">
            {(team.shortName ?? team.name).slice(0, 2).toUpperCase()}
          </div>
        )}
        <span className="truncate font-medium">{team.name}</span>
      </div>
      <span className="whitespace-nowrap font-mono text-sm">
        {scoreLine(score?.runs, score?.wickets, score?.overs)}
      </span>
    </div>
  );
}

export function PlayerCard({ player }: { player: PlayerSummary }) {
  return (
    <Link
      to="/player/$id"
      params={{ id: player.id }}
      preload="intent"
      className="group flex items-center gap-3 rounded-lg border border-border bg-card p-3 transition-colors hover:border-primary/40 hover:bg-accent/5"
    >
      {player.imageUrl ? (
        <img src={player.imageUrl} alt="" className="h-12 w-12 rounded-full object-cover" />
      ) : (
        <div className="grid h-12 w-12 place-items-center rounded-full bg-muted text-muted-foreground">
          <User className="h-5 w-5" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{player.name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {[player.country, player.role].filter(Boolean).join(" · ")}
        </p>
      </div>
    </Link>
  );
}

export function TeamCard({ team }: { team: TeamSummary }) {
  return (
    <Link
      to="/team/$id"
      params={{ id: team.id }}
      preload="intent"
      className="group flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-accent/5"
    >
      {team.logoUrl ? (
        <img src={team.logoUrl} alt="" className="h-10 w-10 rounded-full object-cover" />
      ) : (
        <div className="grid h-10 w-10 place-items-center rounded-full bg-muted text-muted-foreground">
          <Users className="h-5 w-5" />
        </div>
      )}
      <p className="font-medium">{team.name}</p>
    </Link>
  );
}

export function SeriesCard({ series }: { series: SeriesSummary }) {
  return (
    <Link
      to="/series/$id"
      params={{ id: series.id }}
      preload="intent"
      className="group block rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-accent/5"
    >
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
          <Trophy className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 font-medium">{series.name}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {series.startDate ?? ""}
            {series.startDate && series.endDate ? " — " : ""}
            {series.endDate ?? ""}
            {series.matchesCount ? ` · ${series.matchesCount} matches` : ""}
          </p>
        </div>
      </div>
    </Link>
  );
}

export function RankingCard({ entry }: { entry: RankingEntry }) {
  return (
    <div className="flex items-center gap-4 rounded-lg border border-border bg-card p-3">
      <div className="grid h-8 w-8 place-items-center rounded-md bg-primary/10 font-mono text-sm font-semibold text-primary">
        {entry.rank}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{entry.name}</p>
        {entry.country ? (
          <p className="text-xs text-muted-foreground">{entry.country}</p>
        ) : null}
      </div>
      <div className="text-right font-mono text-sm">{entry.rating}</div>
    </div>
  );
}

export function NewsCard({ article }: { article: NewsArticle }) {
  return (
    <a
      href={article.url ?? "#"}
      target={article.url ? "_blank" : undefined}
      rel="noreferrer"
      className="group block overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-primary/40"
    >
      {article.imageUrl ? (
        <img src={article.imageUrl} alt="" className="h-40 w-full object-cover" />
      ) : (
        <div className="grid h-40 w-full place-items-center bg-muted text-muted-foreground">
          <Newspaper className="h-8 w-8" />
        </div>
      )}
      <div className="p-4">
        <p className="line-clamp-2 font-medium">{article.title}</p>
        {article.summary ? (
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{article.summary}</p>
        ) : null}
        <p className="mt-2 text-xs text-muted-foreground">
          {[article.source, article.publishedAt].filter(Boolean).join(" · ")}
        </p>
      </div>
    </a>
  );
}

export function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function AIInsightCard({
  title,
  description,
  disabled,
}: {
  title: string;
  description: string;
  disabled?: boolean;
}) {
  return (
    <div className="rounded-lg border border-border bg-gradient-to-br from-card to-accent/5 p-5">
      <div className="flex items-center gap-2">
        <div className="grid h-8 w-8 place-items-center rounded-md bg-accent/20 text-accent-foreground">
          ✦
        </div>
        <p className="font-medium">{title}</p>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      {disabled ? (
        <p className="mt-3 text-xs italic text-muted-foreground">
          Coming in the AI phase — backend endpoint not yet wired.
        </p>
      ) : null}
    </div>
  );
}