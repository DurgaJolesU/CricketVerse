import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { AppShell, PageHeader } from "@/components/layout/app-shell";
import { MatchCard } from "@/components/cricket/cards";
import { AsyncBoundary, EmptyState } from "@/components/cricket/states";
import {
  liveMatchesQuery,
  recentMatchesQuery,
  upcomingMatchesQuery,
} from "@/lib/cricket/queries";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export const Route = createFileRoute("/matches")({
  head: () => ({
    meta: [
      { title: "Matches — CricketVerse" },
      { name: "description", content: "Live, upcoming and recently completed cricket matches." },
      { property: "og:title", content: "Matches — CricketVerse" },
      { property: "og:description", content: "Live, upcoming and recent cricket matches." },
    ],
  }),
  component: MatchesPage,
});

function MatchGrid({ items }: { items: import("@/lib/cricket/types").MatchSummary[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {items.map((m) => (
        <MatchCard key={m.id} match={m} />
      ))}
    </div>
  );
}

function MatchesPage() {
  const [tab, setTab] = useState("live");
  const live = useQuery(liveMatchesQuery());
  const upcoming = useQuery(upcomingMatchesQuery());
  const recent = useQuery(recentMatchesQuery());

  return (
    <AppShell>
      <PageHeader title="Matches" description="Live scores, upcoming fixtures and recent results." />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="live">Live</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="recent">Recent</TabsTrigger>
        </TabsList>
        <TabsContent value="live" className="mt-6">
          <AsyncBoundary query={live} empty={<EmptyState title="No live matches" description="Nothing being played right now." />}>
            {(items) => <MatchGrid items={items} />}
          </AsyncBoundary>
        </TabsContent>
        <TabsContent value="upcoming" className="mt-6">
          <AsyncBoundary query={upcoming} empty={<EmptyState title="No upcoming matches" />}>
            {(items) => <MatchGrid items={items} />}
          </AsyncBoundary>
        </TabsContent>
        <TabsContent value="recent" className="mt-6">
          <AsyncBoundary query={recent} empty={<EmptyState title="No recent matches" />}>
            {(items) => <MatchGrid items={items} />}
          </AsyncBoundary>
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}