import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy and Trust — Kripalayam" },
      {
        name: "description",
        content:
          "How Kripalayam protects personal needs on your device, what AI services receive, and what is never stored.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <main className="page-width py-16">
      <h1 className="font-display text-3xl font-normal">Privacy and Trust</h1>
    </main>
  );
}
