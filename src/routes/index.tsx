import { createFileRoute } from "@tanstack/react-router";
import { HomeSections } from "@/components/home-sections";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kripalayam — A quiet place for prayer" },
      {
        name: "description",
        content:
          "A quiet place for faith, relationships, and life’s important moments. Personal Christian prayer in English and Malayalam with on-device privacy and sourced Scripture.",
      },
      { property: "og:title", content: "Kripalayam — A quiet place for prayer" },
      {
        property: "og:description",
        content:
          "Bring what feels heavy. Personal Christian prayer in English and Malayalam, grounded in privacy, compassion, and care.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

export function HomePage() {
  return (
    <main className="home-page">
      <HomeSections />
    </main>
  );
}
