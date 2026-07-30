import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { AppShell, PageHeader } from "@/components/layout/app-shell";
import { MatchCard } from "@/components/cricket/cards";
import { AsyncBoundary, EmptyState } from "@/components/cricket/states";
import { seriesQuery } from "@/lib/cricket/queries";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export const Route = createFileRoute("/series/$id")({
  head: ({ params }) => ({
    meta: [
      { title: `Series ${params.id} — CricketVerse` },
      { name: "description", content: "Series schedule, results, teams and points table." },
      { property: "og:title", content: "Series — CricketVerse" },
      { property: "og:description", content: "Schedule, results, teams and points table." },
    ],
  }),
  component: SeriesDetailPage,
  errorComponent: ({ error }) => (
    <AppShell>
      <EmptyState title="Couldn't load series" description={error.message} />
    </AppShell>
  ),
  notFoundComponent: () => (
    <AppShell>
      <EmptyState title="Series not found" />
    </AppShell>
  ),
});

function SeriesDetailPage() {
  const { id } = Route.useParams();
  const q = useQuery(seriesQuery(id));
  return (
    <AppShell>
      <AsyncBoundary query={q} empty={<EmptyState title="Series data unavailable" />}>
        {(s) => (
          <>
            <PageHeader
              title={s.name}
              description={[s.startDate, s.endDate].filter(Boolean).join(" — ")}
            />
            <Tabs defaultValue="fixtures">
              <TabsList className="flex flex-wrap">
                <TabsTrigger value="fixtures">Schedule</TabsTrigger>
                <TabsTrigger value="table">Points table</TabsTrigger>
                <TabsTrigger value="teams">Teams</TabsTrigger>
                <TabsTrigger value="results">Results</TabsTrigger>
                <TabsTrigger value="top">Top performers</TabsTrigger>
                <TabsTrigger value="records">Records</TabsTrigger>
                <TabsTrigger value="stats">Statistics</TabsTrigger>
              </TabsList>
              <TabsContent value="fixtures" className="mt-6">
                {(s.matches ?? []).length === 0 ? (
                  <EmptyState title="No fixtures yet" />
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {(s.matches ?? []).map((m) => (
                      <MatchCard key={m.id} match={m} />
                    ))}
                  </div>
                )}
              </TabsContent>
              {["table", "teams", "results", "top", "records", "stats"].map((v) => (
                <TabsContent key={v} value={v} className="mt-6">
                  <EmptyState title="Not yet available" description="This section renders once the provider exposes it." />
                </TabsContent>
              ))}
            </Tabs>
          </>
        )}
      </AsyncBoundary>
    </AppShell>
  );
}