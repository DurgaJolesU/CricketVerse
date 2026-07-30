import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Search } from "lucide-react";

import { AppShell, PageHeader } from "@/components/layout/app-shell";
import { PlayerCard } from "@/components/cricket/cards";
import { AsyncBoundary, EmptyState } from "@/components/cricket/states";
import { playerSearchQuery } from "@/lib/cricket/queries";

export const Route = createFileRoute("/players")({
  head: () => ({
    meta: [
      { title: "Players — CricketVerse" },
      { name: "description", content: "Search cricket players across all teams and formats." },
      { property: "og:title", content: "Players — CricketVerse" },
      { property: "og:description", content: "Search players across teams and formats." },
    ],
  }),
  component: PlayersPage,
});

function PlayersPage() {
  const [q, setQ] = useState("");
  const results = useQuery(playerSearchQuery(q));

  return (
    <AppShell>
      <PageHeader title="Players" description="Search any cricketer by name — data is fetched live from the configured provider." />
      <div className="relative mb-6 max-w-xl">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search players (e.g. Kohli, Bumrah)…"
          className="w-full rounded-md border border-input bg-background py-2 pl-9 pr-3 text-sm outline-none ring-ring/40 focus:ring-2"
        />
      </div>
      {q.trim().length < 2 ? (
        <EmptyState title="Search to begin" description="Enter at least 2 characters to search players." />
      ) : (
        <AsyncBoundary query={results} empty={<EmptyState title="No players match your search" />}>
          {(items) => (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((p) => (
                <PlayerCard key={p.id} player={p} />
              ))}
            </div>
          )}
        </AsyncBoundary>
      )}
    </AppShell>
  );
}