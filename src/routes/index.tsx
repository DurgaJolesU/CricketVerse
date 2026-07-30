
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Sparkles, ArrowRight, Search } from "lucide-react";

import { AppShell, Section } from "@/components/layout/app-shell";
import {
  MatchCard,
  SeriesCard,
  AIInsightCard,
  NewsCard,
  RankingCard,
} from "@/components/cricket/cards";
import { AsyncBoundary, EmptyState } from "@/components/cricket/states";
import {
  liveMatchesQuery,
  upcomingMatchesQuery,
  seriesListQuery,
  newsQuery,
} from "@/lib/cricket/queries";
import { Button } from "@/components/ui/button";
import { rankings } from "@/data/rankings";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CricketVerse — Live cricket dashboard" },
      {
        name: "description",
        content:
          "One dashboard for live matches, upcoming fixtures, series, rankings, news and AI insights.",
      },
      { property: "og:title", content: "CricketVerse — Live cricket dashboard" },
      {
        property: "og:description",
        content: "One dashboard for live matches, upcoming fixtures, series, rankings, news and AI insights.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const live = useQuery(liveMatchesQuery());
  const upcoming = useQuery(upcomingMatchesQuery());
  const series = useQuery(seriesListQuery());
  const news = useQuery(newsQuery());

  return (
    <AppShell>
      <section className="mb-10 overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary/10 via-background to-accent/10 p-8">
        <div className="max-w-2xl">
          <p className="mb-2 inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <Sparkles className="h-3 w-3" /> AI-powered cricket platform
          </p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Where Cricket Lives. The Ultimate Home for Every Cricket Fan
          </h1>
          <p className="mt-3 text-muted-foreground">
            Follow every match, player, and tournament with live scores, rankings, player statistics, breaking news, and AI-powered insights—all in one place.
          </p>
          <form
            className="mt-6 flex max-w-lg gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (q.trim()) navigate({ to: "/search", search: { q } });
            }}
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search players, teams, series, matches…"
                className="w-full rounded-md border border-input bg-background py-2 pl-9 pr-3 text-sm outline-none ring-ring/40 focus:ring-2"
              />
            </div>
            <Button type="submit">Search</Button>
          </form>
        </div>
      </section>

      <Section
        title="Live now"
        action={
          <Link
            to="/matches"
            className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
          >
            All matches <ArrowRight className="h-3 w-3" />
          </Link>
        }
      >
        <AsyncBoundary
          query={live}
          empty={<EmptyState title="No live matches right now" description="Check back later or browse upcoming fixtures." />}
        >
          {(matches) => (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {matches.map((m) => (
                <MatchCard key={m.id} match={m} />
              ))}
            </div>
          )}
        </AsyncBoundary>
      </Section>

      <Section title="Upcoming fixtures">
        <AsyncBoundary query={upcoming} empty={<EmptyState title="No upcoming fixtures loaded yet" />}>
          {(matches) => (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {matches.slice(0, 6).map((m) => (
                <MatchCard key={m.id} match={m} />
              ))}
            </div>
          )}
        </AsyncBoundary>
      </Section>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Section title="Featured series">
            <AsyncBoundary query={series} empty={<EmptyState title="No series available" />}>
              {(items) => (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {items.slice(0, 6).map((s) => (
                    <SeriesCard key={s.id} series={s} />
                  ))}
                </div>
              )}
            </AsyncBoundary>
          </Section>

          <Section title="Latest news">
            <AsyncBoundary
              query={news}
              empty={<EmptyState title="No news available" description="News endpoint is not enabled for the current provider." />}
            >
              {(items) => (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {items.slice(0, 4).map((a) => (
                    <NewsCard key={a.id} article={a} />
                  ))}
                </div>
              )}
            </AsyncBoundary>
          </Section>
        </div>

        <aside className="space-y-8">
          <Section
  title="Top ODI Batters"
  action={
    <Link
      to="/rankings"
      className="text-xs text-primary hover:underline"
    >
      More
    </Link>
  }
>
  <div className="space-y-2">
    {rankings.odi.batting.slice(0, 5).map((player) => (
      <RankingCard
        key={`${player.rank}-${player.name}`}
        entry={player}
      />
    ))}
  </div>
</Section>

          <Section title="AI insights">
            <div className="space-y-3">
              <AIInsightCard
                title="Win probability"
                description="Live-updating model predicts match outcomes based on current score, wickets and venue history."
                disabled
              />
              <AIInsightCard
                title="Fantasy picks"
                description="Rank the best XI for tonight's match using recent form and matchup data."
                disabled
              />
            </div>
          </Section>
        </aside>
      </div>
    </AppShell>
  );
}