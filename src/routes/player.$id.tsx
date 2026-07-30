import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { AppShell, PageHeader } from "@/components/layout/app-shell";
import { AsyncBoundary, EmptyState } from "@/components/cricket/states";
import { StatCard } from "@/components/cricket/cards";
import { playerQuery } from "@/lib/cricket/queries";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { User } from "lucide-react";

export const Route = createFileRoute("/player/$id")({
  head: ({ params }) => ({
    meta: [
      { title: `Player ${params.id} — CricketVerse` },
      { name: "description", content: "Player profile: bio, statistics, form and records." },
      { property: "og:title", content: "Player profile — CricketVerse" },
      { property: "og:description", content: "Bio, statistics, form and records." },
    ],
  }),
  component: PlayerPage,
  errorComponent: ({ error }) => (
    <AppShell>
      <EmptyState title="Couldn't load player" description={error.message} />
    </AppShell>
  ),
  notFoundComponent: () => (
    <AppShell>
      <EmptyState title="Player not found" />
    </AppShell>
  ),
});

function PlayerPage() {
  const { id } = Route.useParams();
  const q = useQuery(playerQuery(id));

  return (
    <AppShell>
      <AsyncBoundary query={q} empty={<EmptyState title="Player data unavailable" />}>
        {(p) => (
          <>
            <div className="mb-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              {p.imageUrl ? (
                <img src={p.imageUrl} alt="" className="h-24 w-24 rounded-full object-cover" />
              ) : (
                <div className="grid h-24 w-24 place-items-center rounded-full bg-muted text-muted-foreground">
                  <User className="h-10 w-10" />
                </div>
              )}
              <div>
                <h1 className="text-3xl font-semibold tracking-tight">{p.name}</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  {[p.country, p.role, p.battingStyle, p.bowlingStyle].filter(Boolean).join(" · ")}
                </p>
              </div>
            </div>

            {p.biography ? (
              <p className="mb-8 max-w-3xl text-sm text-muted-foreground">{p.biography}</p>
            ) : null}

            <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
              <StatCard label="Role" value={p.role ?? "—"} />
              <StatCard label="Country" value={p.country ?? "—"} />
              <StatCard label="Batting" value={p.battingStyle ?? "—"} />
              <StatCard label="Bowling" value={p.bowlingStyle ?? "—"} />
            </div>

            <Tabs defaultValue="career">
              <TabsList>
                <TabsTrigger value="career">Career stats</TabsTrigger>
                <TabsTrigger value="format">Format-wise</TabsTrigger>
                <TabsTrigger value="form">Recent form</TabsTrigger>
                <TabsTrigger value="records">Records</TabsTrigger>
              </TabsList>
              {["career", "format", "form", "records"].map((v) => (
                <TabsContent key={v} value={v} className="mt-6">
                  <EmptyState
                    title="Statistics coming soon"
                    description="Detailed career, format-wise and yearly breakdowns will appear here once the provider exposes them."
                  />
                </TabsContent>
              ))}
            </Tabs>
          </>
        )}
      </AsyncBoundary>
    </AppShell>
  );
}