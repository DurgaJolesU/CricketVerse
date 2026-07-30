import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { AppShell, PageHeader } from "@/components/layout/app-shell";
import { NewsCard } from "@/components/cricket/cards";
import { AsyncBoundary, EmptyState } from "@/components/cricket/states";
import { newsQuery } from "@/lib/cricket/queries";

export const Route = createFileRoute("/news")({
  head: () => ({
    meta: [
      { title: "News — CricketVerse" },
      { name: "description", content: "Latest cricket news, previews, reports and updates." },
      { property: "og:title", content: "News — CricketVerse" },
      { property: "og:description", content: "Latest news, previews and updates." },
    ],
  }),
  component: NewsPage,
});

function NewsPage() {
  const q = useQuery(newsQuery());
  return (
    <AppShell>
      <PageHeader title="News" description="Cricket news from the configured content provider." />
      <AsyncBoundary
        query={q}
        empty={<EmptyState title="No news available" description="News endpoint isn't enabled for the current provider." />}
      >
        {(items) => (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((a) => (
              <NewsCard key={a.id} article={a} />
            ))}
          </div>
        )}
      </AsyncBoundary>
    </AppShell>
  );
}