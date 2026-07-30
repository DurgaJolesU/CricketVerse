import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { AppShell } from "@/components/layout/app-shell";
import { AsyncBoundary, EmptyState } from "@/components/cricket/states";
import { teamQuery } from "@/lib/cricket/queries";

import { Users } from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";

export const Route = createFileRoute("/team/$id")({
  head: ({ params }) => ({
    meta: [
      { title: `Team ${params.id} — CricketVerse` },
      {
        name: "description",
        content: "Team information and profile.",
      },
      {
        property: "og:title",
        content: "Team profile — CricketVerse",
      },
      {
        property: "og:description",
        content: "Team information and profile.",
      },
    ],
  }),

  component: TeamPage,

  errorComponent: ({ error }) => (
    <AppShell>
      <EmptyState title="Couldn't load team" description={error.message} />
    </AppShell>
  ),

  notFoundComponent: () => (
    <AppShell>
      <EmptyState title="Team not found" />
    </AppShell>
  ),
});

function TeamPage() {
  const { id } = Route.useParams();
  const q = useQuery(teamQuery(id));

  return (
    <AppShell>
      <AsyncBoundary
        query={q}
        empty={<EmptyState title="Team data unavailable" />}
      >
        {(t) => (
          <>
            <div className="mb-8 flex items-center gap-4">
              {t.logoUrl ? (
                <img
                  src={t.logoUrl}
                  alt={t.name}
                  className="h-16 w-16 rounded-full object-cover"
                />
              ) : (
                <div className="grid h-16 w-16 place-items-center rounded-full bg-muted text-muted-foreground">
                  <Users className="h-6 w-6" />
                </div>
              )}

              <div>
                <h1 className="text-3xl font-semibold tracking-tight">
                  {t.name}
                </h1>

                <p className="text-sm text-muted-foreground">
                  {t.country ?? "Unknown"}
                </p>
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Team Information</CardTitle>
              </CardHeader>

              <CardContent className="space-y-4">
                <div>
                  <strong>Team Name:</strong> {t.name}
                </div>

                <div>
                  <strong>Short Name:</strong> {t.shortName ?? "N/A"}
                </div>

                <div>
                  <strong>Country:</strong> {t.country ?? "N/A"}
                </div>

                <div>
                  <strong>Team ID:</strong> {t.id}
                </div>

                <div>
                  <strong>Logo Available:</strong>{" "}
                  {t.logoUrl ? "Yes" : "No"}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </AsyncBoundary>
    </AppShell>
  );
}