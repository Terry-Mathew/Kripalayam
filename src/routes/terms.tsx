import { createFileRoute } from "@tanstack/react-router";
import { LegalBlocks, LegalPageLayout, LegalSection } from "@/components/legal-page-layout";
import { hasPendingOwnerFacts } from "@/content/legal/owner-facts";
import { termsPage } from "@/content/legal/terms";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms — Kripalayam" },
      {
        name: "description",
        content:
          "Terms of use for Kripalayam, including the AI disclosure and important care disclaimers.",
      },
      // Hidden from search engines until every owner placeholder is confirmed.
      ...(hasPendingOwnerFacts() ? [{ name: "robots", content: "noindex" }] : []),
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <LegalPageLayout page={termsPage}>
      {termsPage.sections.map((section) => (
        <LegalSection key={section.id} section={section}>
          <LegalBlocks blocks={section.blocks} />
        </LegalSection>
      ))}
    </LegalPageLayout>
  );
}
