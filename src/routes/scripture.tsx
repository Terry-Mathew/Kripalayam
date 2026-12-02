import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/scripture")({
  head: () => ({
    meta: [
      { title: "Scripture Credits — Kripalayam" },
      {
        name: "description",
        content:
          "Source editions, licences, attribution, and pastoral review status for the Bible passages shown in Kripalayam.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ScriptureCreditsPage,
});

function ScriptureCreditsPage() {
  return (
    <main className="page-width py-16">
      <h1 className="font-display text-3xl font-normal">Scripture Credits</h1>
    </main>
  );
}
