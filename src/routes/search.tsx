import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { zodValidator, fallback } from "@tanstack/zod-adapter";

import { AppShell, PageHeader } from "@/components/layout/app-shell";
import { AsyncBoundary, EmptyState } from "@/components/cricket/states";
import { globalSearchQuery } from "@/lib/cricket/queries";

const schema = z.object({ q: fallback(z.string(), "").default("") });

export const Route = createFileRoute("/search")({
  validateSearch: zodValidator(schema),
  head: () => ({
    meta: [
      { title: "Search — CricketVerse" },
      { name: "description", content: "Search players, teams, series, matches and venues." },
      { property: "og:title", content: "Search — CricketVerse" },
      { property: "og:description", content: "Search players, teams, series and matches." },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const results = useQuery(globalSearchQuery(q));

  return (
    <AppShell>
      <PageHeader title="Global search" description="Search across players, teams, series, matches and venues." />
      <input
        value={q}
        onChange={(e) => navigate({ search: { q: e.target.value } })}
        placeholder="Search cricket…"
        className="mb-6 w-full max-w-xl rounded-md border border-input bg-background px-3 py-2 text-sm outline-none ring-ring/40 focus:ring-2"
        autoFocus
      />
      {q.trim().length < 2 ? (
        <EmptyState title="Start typing" description="Enter at least 2 characters to search." />
      ) : (
        <AsyncBoundary query={results} empty={<EmptyState title={`No results for "${q}"`} />}>
          {(items) => (
            <ul className="divide-y divide-border rounded-lg border border-border bg-card">
              {items.map((r) => (
                <li key={`${r.type}-${r.id}`}>
                  <SearchResultLink r={r} />
                </li>
              ))}
            </ul>
          )}
        </AsyncBoundary>
      )}
    </AppShell>
  );
}

function SearchResultLink({ r }: { r: import("@/lib/cricket/types").SearchResult }) {
  const common = (
    <div className="flex items-center justify-between gap-4 p-4 hover:bg-accent/5">
      <div>
        <p className="font-medium">{r.name}</p>
        <p className="text-xs text-muted-foreground">{r.subtitle ?? ""}</p>
      </div>
      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
        {r.type}
      </span>
    </div>
  );
  if (r.type === "player") return <Link to="/player/$id" params={{ id: r.id }}>{common}</Link>;
  if (r.type === "team") return <Link to="/team/$id" params={{ id: r.id }}>{common}</Link>;
  if (r.type === "series") return <Link to="/series/$id" params={{ id: r.id }}>{common}</Link>;
  if (r.type === "match") return <Link to="/match/$id" params={{ id: r.id }}>{common}</Link>;
  return <div>{common}</div>;
}