import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { AppShell, PageHeader } from "@/components/layout/app-shell";
import { RankingCard } from "@/components/cricket/cards";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { rankings } from "@/data/rankings";

type Format = "test" | "odi" | "t20";
type Category = "team" | "batting" | "bowling" | "allrounder";

export const Route = createFileRoute("/rankings")({
  head: () => ({
    meta: [
      {
        title: "ICC Rankings — CricketVerse",
      },
      {
        name: "description",
        content:
          "ICC rankings for teams, batters, bowlers and all-rounders.",
      },
    ],
  }),
  component: RankingsPage,
});

function RankingsPage() {
  const [format, setFormat] = useState<Format>("odi");
  const [category, setCategory] = useState<Category>("team");

  const rows = rankings[format][category];

  return (
    <AppShell>
      <PageHeader
        title="ICC Rankings"
        description="Official ICC rankings for Teams, Batters, Bowlers and All-rounders."
      />

      {/* Format Tabs */}

      <div className="mb-6">
        <Tabs
          value={format}
          onValueChange={(v) => setFormat(v as Format)}
        >
          <TabsList>
            <TabsTrigger value="test">Test</TabsTrigger>
            <TabsTrigger value="odi">ODI</TabsTrigger>
            <TabsTrigger value="t20">T20I</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Category Tabs */}

      <div className="mb-8">
        <Tabs
          value={category}
          onValueChange={(v) => setCategory(v as Category)}
        >
          <TabsList>
            <TabsTrigger value="team">Teams</TabsTrigger>
            <TabsTrigger value="batting">Batters</TabsTrigger>
            <TabsTrigger value="bowling">Bowlers</TabsTrigger>
            <TabsTrigger value="allrounder">
              All-rounders
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Ranking Cards */}

      <div className="space-y-3">
        {rows.map((entry) => (
          <RankingCard
            key={`${entry.rank}-${entry.name}`}
            entry={entry}
          />
        ))}
      </div>
    </AppShell>
  );
}