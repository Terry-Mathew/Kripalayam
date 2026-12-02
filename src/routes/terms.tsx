import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms — Kripalayam" },
      {
        name: "description",
        content:
          "Terms of use for Kripalayam, including AI disclosure and important care disclaimers.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <main className="page-width py-16">
      <h1 className="font-display text-3xl font-normal">Terms and Conditions</h1>
    </main>
  );
}
