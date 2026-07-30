import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { AppShell, PageHeader } from "@/components/layout/app-shell";
import { AsyncBoundary, EmptyState } from "@/components/cricket/states";
import { StatCard } from "@/components/cricket/cards";
import { matchQuery } from "@/lib/cricket/queries";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/match/$id")({
  head: ({ params }) => ({
    meta: [
      { title: `Match ${params.id} — CricketVerse` },
      { name: "description", content: "Live match information and summary." },
      { property: "og:title", content: "Match details — CricketVerse" },
      { property: "og:description", content: "Live match information and summary." },
    ],
  }),
  component: MatchDetailPage,
  notFoundComponent: () => (
    <AppShell>
      <EmptyState
        title="Match not found"
        description="This match ID isn't available from the current provider."
      />
    </AppShell>
  ),
  errorComponent: ({ error }) => (
    <AppShell>
      <EmptyState title="Couldn't load match" description={error.message} />
    </AppShell>
  ),
});

function MatchDetailPage() {
  const { id } = Route.useParams();
  const q = useQuery(matchQuery(id));

  return (
    <AppShell>
      <AsyncBoundary query={q} empty={<EmptyState title="Match data unavailable" />}>
        {(m) => (
          <>
            <PageHeader
              title={m.name}
              description={[m.seriesName, m.venue, m.statusText]
                .filter(Boolean)
                .join(" · ")}
              actions={
                <div className="flex gap-2">
                  <Badge variant="secondary">{m.format}</Badge>

                  {m.status === "live" ? (
                    <Badge
                      className="animate-pulse"
                      style={{
                        backgroundColor: "var(--live)",
                        color: "var(--live-foreground)",
                      }}
                    >
                      Live
                    </Badge>
                  ) : (
                    <Badge variant="outline">{m.status}</Badge>
                  )}
                </div>
              }
            />

            <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              {(m.scores ?? []).map((s, i) => (
                <StatCard
                  key={i}
                  label={s.teamName}
                  value={`${s.runs ?? 0}/${s.wickets ?? 0}`}
                  hint={
                    s.overs != null
                      ? `${s.overs.toFixed(1)} overs`
                      : undefined
                  }
                />
              ))}

              {(!m.scores || m.scores.length === 0) && (
                <>
                  <StatCard label={m.teams[0].name} value="—" />
                  <StatCard label={m.teams[1].name} value="—" />
                </>
              )}
            </div>

            <Tabs defaultValue="info">

              <TabsList>
                <TabsTrigger value="info">Match Info</TabsTrigger>
                <TabsTrigger value="summary">Summary</TabsTrigger>
              </TabsList>

              <TabsContent value="info" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Match Information</CardTitle>
                  </CardHeader>

                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">

  <div>
    <p className="text-sm text-muted-foreground">Venue</p>
    <p className="font-semibold">{m.venue ?? "Venue not announced"}</p>
  </div>

  <div>
    <p className="text-sm text-muted-foreground">Format</p>
    <p className="font-semibold">{m.format}</p>
  </div>

  <div>
    <p className="text-sm text-muted-foreground">Status</p>
    <p className="font-semibold">{m.statusText ?? m.status}</p>
  </div>

  <div>
    <p className="text-sm text-muted-foreground">Date</p>
    <p className="font-semibold">
      {m.startTime
        ? new Date(m.startTime).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "UTC",
          }) + " GMT"
        : "N/A"}
    </p>
  </div>

  <div>
    <p className="text-sm text-muted-foreground">Team 1</p>
    <p className="font-semibold">{m.teams[0]?.name}</p>
  </div>

  <div>
    <p className="text-sm text-muted-foreground">Team 2</p>
    <p className="font-semibold">{m.teams[1]?.name}</p>
  </div>

</CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="summary" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Match Summary</CardTitle>
                  </CardHeader>

                  <CardContent>
                    <div className="space-y-4">

  <h3 className="text-xl font-bold">{m.name}</h3>

  <p>
    <strong>Status:</strong> {m.statusText ?? "Not available"}
  </p>

  <p>
    <strong>Venue:</strong> {m.venue ?? "Venue not announced"}
  </p>

  <p>
    <strong>Format:</strong> {m.format}
  </p>

  <p>
    <strong>Date:</strong>{" "}
    {m.startTime
      ? new Date(m.startTime).toLocaleString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "N/A"}

  </p>

</div>
                  </CardContent>
                </Card>
              </TabsContent>

            </Tabs>

          </>
        )}
      </AsyncBoundary>
    </AppShell>
  );
}