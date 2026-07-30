import { createFileRoute } from "@tanstack/react-router";

import { AppShell, PageHeader } from "@/components/layout/app-shell";
import { AIInsightCard } from "@/components/cricket/cards";

export const Route = createFileRoute("/ai")({
  head: () => ({
    meta: [
      { title: "AI Assistant — CricketVerse" },
      { name: "description", content: "AI-powered cricket predictions, analysis and fantasy suggestions." },
      { property: "og:title", content: "AI Assistant — CricketVerse" },
      { property: "og:description", content: "Predictions, analysis and fantasy suggestions." },
    ],
  }),
  component: AIPage,
});

function AIPage() {
  return (
    <AppShell>
      <PageHeader
        title="AI Cricket Assistant"
        description="Every module is a reusable component wired to a future backend endpoint — no fake predictions."
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <AIInsightCard title="Match prediction" description="Predict outcomes using live match state and historical head-to-head." disabled />
        <AIInsightCard title="Player performance" description="Project runs, wickets or economy for a player in an upcoming match." disabled />
        <AIInsightCard title="Team analysis" description="Strengths, weaknesses and matchup breakdowns." disabled />
        <AIInsightCard title="Fantasy team suggestions" description="Optimize an XI under budget and role constraints." disabled />
        <AIInsightCard title="Cricket chat assistant" description="Ask anything about matches, players or history." disabled />
        <AIInsightCard title="Cricket insights" description="Trends, records and narrative summaries." disabled />
      </div>
    </AppShell>
  );
}