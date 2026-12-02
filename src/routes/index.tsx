import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/home-sections";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kripalayam — A quiet place for prayer" },
      {
        name: "description",
        content:
          "A quiet Christian prayer companion in English and Malayalam. Bring what feels heavy, with privacy on your device and sourced Scripture.",
      },
      { property: "og:title", content: "Kripalayam — A quiet place for prayer" },
      {
        property: "og:description",
        content:
          "A quiet place for faith, relationships, and life’s important moments in English and Malayalam.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "preload",
        as: "image",
        href: "/images/vigil-threshold.webp",
        type: "image/webp",
      },
      {
        rel: "preload",
        as: "image",
        href: "/images/sanctuary-nave.webp",
        type: "image/webp",
      },
    ],
  }),
  component: IndexRoute,
});

function IndexRoute() {
  return <HomePage />;
}
