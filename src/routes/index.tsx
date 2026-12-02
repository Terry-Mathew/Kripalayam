import { createFileRoute } from "@tanstack/react-router";
import { PrayerSanctuary } from "@/components/prayer-sanctuary";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kripalayam — A Sanctuary of Grace" },
      {
        name: "description",
        content:
          "A compassionate Christian prayer companion in English and Malayalam. A quiet space for your heart, with care for privacy, Scripture, and safety.",
      },
      { property: "og:title", content: "Kripalayam — A Sanctuary of Grace" },
      {
        property: "og:description",
        content:
          "A quiet space for prayer in English and Malayalam, grounded in compassion and care.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <PrayerSanctuary />;
}
