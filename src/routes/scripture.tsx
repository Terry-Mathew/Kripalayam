import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { LegalBlocks, LegalPageLayout, LegalSection } from "@/components/legal-page-layout";
import { OwnerConfirm } from "@/components/owner-confirm";
import { hasPendingOwnerFacts, ownerFactLabels, ownerFacts } from "@/content/legal/owner-facts";
import { scripturePage } from "@/content/legal/scripture-credits";
import { scriptureSources, sourcedPassages } from "@/lib/scripture";
import provenance from "@/lib/scripture-provenance.json";

// The Creative Commons text for CC BY-SA 4.0 is a fixed link, not a licence string.
const CC_BY_SA_URL = "https://creativecommons.org/licenses/by-sa/4.0/";

// Each edition is read from the source record, so no licence wording is typed here.
const editions = [
  { key: "web_en", lang: "en", source: scriptureSources.web_en, publisher: provenance.web_en },
  { key: "irv_ml", lang: "ml", source: scriptureSources.irv_ml, publisher: provenance.irv_ml },
] as const;

export const Route = createFileRoute("/scripture")({
  head: () => ({
    meta: [
      { title: "Scripture Credits — Kripalayam" },
      {
        name: "description",
        content:
          "Source editions, licences, attribution, and pastoral review status for the Bible passages shown in Kripalayam.",
      },
      // Hidden from search engines until every owner placeholder is confirmed.
      ...(hasPendingOwnerFacts() ? [{ name: "robots", content: "noindex" }] : []),
    ],
  }),
  component: ScriptureCreditsPage,
});

function ScriptureCreditsPage() {
  return (
    <LegalPageLayout page={scripturePage}>
      {scripturePage.sections.map((section) => (
        <LegalSection key={section.id} section={section}>
          <LegalBlocks blocks={section.blocks} />
          {sectionData(section.id)}
        </LegalSection>
      ))}
    </LegalPageLayout>
  );
}

// Data-driven parts of the page, read from the Scripture source modules.
function sectionData(id: string): ReactNode {
  switch (id) {
    case "editions":
      return <EditionCredits />;
    case "verification":
      return <SourceChecks />;
    case "review":
      return <ReviewStatus />;
    default:
      return null;
  }
}

function EditionCredits() {
  return (
    <div className="legal-credits">
      {editions.map(({ key, lang, source, publisher }) => (
        <article className="legal-credit" key={key} aria-labelledby={`credit-${key}`}>
          <h3 id={`credit-${key}`} className="legal-credit-title" lang={lang}>
            {source.name}
          </h3>
          <dl className="legal-credit-list">
            <dt>Edition</dt>
            <dd lang={lang}>{source.edition}</dd>
            <dt>Licence</dt>
            <dd>{source.license}</dd>
            <dt>Attribution</dt>
            <dd lang={lang}>{source.attribution}</dd>
            <dt>Licence text</dt>
            <dd>
              <a href={source.licenseUrl}>{source.licenseUrl}</a>
            </dd>
            {source.license.includes("CC BY-SA") && (
              <>
                <dt>Creative Commons licence</dt>
                <dd>
                  <a href={CC_BY_SA_URL}>{CC_BY_SA_URL}</a>
                </dd>
              </>
            )}
            <dt>Publisher file</dt>
            <dd>
              <a href={publisher.url}>{publisher.url}</a>
            </dd>
          </dl>
        </article>
      ))}
    </div>
  );
}

function SourceChecks() {
  return (
    <div className="legal-table-wrap">
      <table className="legal-table">
        <caption>Publisher files and excerpt counts</caption>
        <thead>
          <tr>
            <th scope="col">Edition</th>
            <th scope="col">Archive SHA-256</th>
            <th scope="col">Source checked</th>
            <th scope="col">Excerpts recorded</th>
          </tr>
        </thead>
        <tbody>
          {editions.map(({ key, source, publisher }) => (
            <tr key={key}>
              <td data-label="Edition">{source.name}</td>
              <td data-label="Archive SHA-256">
                <code>{publisher.sha256}</code>
              </td>
              <td data-label="Source checked">{provenance.checkedAt}</td>
              <td data-label="Excerpts recorded">
                {sourcedPassages.filter((passage) => passage.translation === key).length}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ReviewStatus() {
  return (
    <>
      <ul className="legal-list" lang="en">
        {editions.map(({ key, source }) => {
          const passages = sourcedPassages.filter((passage) => passage.translation === key);
          const pending = passages.filter((passage) => passage.reviewStatus === "pending").length;
          return (
            <li key={key}>
              {`${source.name}: ${pending} of ${passages.length} passages pending pastoral review.`}
            </li>
          );
        })}
      </ul>
      <p className="legal-p">
        Pastoral reviewer:{" "}
        <OwnerConfirm
          label={ownerFactLabels.pastoralReviewer}
          value={ownerFacts.pastoralReviewer}
        />
      </p>
    </>
  );
}
