import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { AppShell, PageHeader } from "@/components/layout/app-shell";
import { SeriesCard } from "@/components/cricket/cards";
import { AsyncBoundary, EmptyState } from "@/components/cricket/states";
import { seriesListQuery } from "@/lib/cricket/queries";

export const Route = createFileRoute("/series")({
  head: () => ({
    meta: [
      { title: "Series & Tournaments — CricketVerse" },
      { name: "description", content: "International, franchise and domestic cricket series." },
      { property: "og:title", content: "Series & Tournaments — CricketVerse" },
      { property: "og:description", content: "International, franchise and domestic series." },
    ],
  }),
  component: SeriesPage,
});

function SeriesPage() {
  const q = useQuery(seriesListQuery());
  return (
    <AppShell>
      <PageHeader title="Series & Tournaments" description="Every series exposed by the configured cricket data provider." />
      <AsyncBoundary query={q} empty={<EmptyState title="No series available" />}>
        {(items) => (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((s) => (
              <SeriesCard key={s.id} series={s} />
            ))}
          </div>
        )}
      </AsyncBoundary>
    </AppShell>
  );
}