import { createFileRoute } from "@tanstack/react-router";
import { LegalBlocks, LegalPageLayout, LegalSection } from "@/components/legal-page-layout";
import { hasPendingOwnerFacts } from "@/content/legal/owner-facts";
import { privacyPage } from "@/content/legal/privacy";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy and Trust — Kripalayam" },
      {
        name: "description",
        content:
          "What Kripalayam keeps, what leaves your device, and your rights under Indian law, in English and Malayalam.",
      },
      // Hidden from search engines until every owner placeholder is confirmed.
      ...(hasPendingOwnerFacts() ? [{ name: "robots", content: "noindex" }] : []),
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <LegalPageLayout page={privacyPage}>
      {privacyPage.sections.map((section) => (
        <LegalSection key={section.id} section={section}>
          <LegalBlocks blocks={section.blocks} />
        </LegalSection>
      ))}
    </LegalPageLayout>
  );
}
