import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { AppShell, PageHeader } from "@/components/layout/app-shell";
import { TeamCard } from "@/components/cricket/cards";
import { AsyncBoundary, EmptyState } from "@/components/cricket/states";
import { teamsQuery } from "@/lib/cricket/queries";

export const Route = createFileRoute("/teams")({
  head: () => ({
    meta: [
      { title: "Teams — CricketVerse" },
      { name: "description", content: "International and franchise cricket teams." },
      { property: "og:title", content: "Teams — CricketVerse" },
      { property: "og:description", content: "International and franchise cricket teams." },
    ],
  }),
  component: TeamsPage,
});

function TeamsPage() {
  const q = useQuery(teamsQuery());
  return (
    <AppShell>
      <PageHeader title="Teams" description="Every team currently playing across the configured provider." />
      <AsyncBoundary query={q} empty={<EmptyState title="No teams available" />}>
        {(teams) => (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {teams.map((t) => (
              <TeamCard key={t.id} team={t} />
            ))}
          </div>
        )}
      </AsyncBoundary>
    </AppShell>
  );
}