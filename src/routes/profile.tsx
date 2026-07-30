import { createFileRoute } from "@tanstack/react-router";

import { AppShell, PageHeader } from "@/components/layout/app-shell";
import { EmptyState } from "@/components/cricket/states";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile — CricketVerse" },
      { name: "description", content: "Your CricketVerse profile, preferences and following list." },
      { property: "og:title", content: "Profile — CricketVerse" },
      { property: "og:description", content: "Your profile and preferences." },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  return (
    <AppShell>
      <PageHeader title="Profile" description="Your CricketVerse profile — sign-in and preferences arrive with the auth phase." />
      <EmptyState
        title="Profile coming soon"
        description="Authentication and personalization will land in a follow-up phase."
      />
    </AppShell>
  );
}