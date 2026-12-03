import { createFileRoute } from "@tanstack/react-router";
import { PrayerSanctuary } from "@/components/prayer-sanctuary";

export const Route = createFileRoute("/pray")({
  head: () => ({
    meta: [
      { title: "Pray — Kripalayam" },
      {
        name: "description",
        content:
          "Share what is on your heart in English or Malayalam and receive a calm, private Christian prayer with sourced Scripture.",
      },
      { property: "og:title", content: "Pray — Kripalayam" },
      {
        property: "og:description",
        content:
          "A quiet space for personal prayer in English and Malayalam, with privacy built in from the start.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/images/og-kripalayam.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content: "Kripalayam — a quiet candlelit place for personal prayer",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/images/og-kripalayam.jpg" },
    ],
  }),
  component: PrayPage,
});

function PrayPage() {
  return <PrayerSanctuary />;
}
