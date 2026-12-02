import { Fragment, type ReactNode } from "react";
import { OwnerConfirm } from "@/components/owner-confirm";
import { hasPendingOwnerFacts, ownerFactLabels, ownerFacts } from "@/content/legal/owner-facts";
import type { Block, Inline, LegalPageContent, LegalSectionContent } from "@/content/legal/types";
import { useLanguage } from "@/lib/language";

// Plain anchors on purpose: these render in unit tests without a router.
const legalLinks = [
  { href: "/privacy", en: "Privacy and Trust", ml: "സ്വകാര്യതയും വിശ്വാസവും" },
  { href: "/terms", en: "Terms and Conditions", ml: "നിബന്ധനകൾ" },
  { href: "/scripture", en: "Scripture credits", ml: "തിരുവചന കടപ്പാട്" },
];

export function LegalPageLayout({
  page,
  children,
}: {
  page: LegalPageContent;
  children: ReactNode;
}) {
  const { language } = useLanguage();
  const ml = language === "ml";
  const pending = hasPendingOwnerFacts();

  return (
    <main className="legal-page">
      <header>
        <h1 className="legal-title" lang={ml ? "ml" : "en"}>
          {ml ? page.titleMl : page.titleEn}
        </h1>
        <p className="legal-subtitle" lang={ml ? "en" : "ml"}>
          {ml ? page.titleEn : page.titleMl}
        </p>
        {ml ? (
          <>
            <p className="legal-intro" lang="ml">
              {page.introMl}
            </p>
            <p className="legal-intro" lang="en">
              {page.introEn}
            </p>
          </>
        ) : (
          <p className="legal-intro" lang="en">
            {page.introEn}
          </p>
        )}
      </header>

      {pending && (
        <aside className="legal-banner legal-banner-draft">
          <p lang="en">
            <strong>Draft.</strong> Some details are waiting for owner review. Items shown as owner
            placeholders are not final, and this page is hidden from search engines until they are
            filled in.
          </p>
          <p lang="ml">
            കരട് പതിപ്പാണ്. ഉടമയുടെ അവലോകനത്തിനായി ചില വിവരങ്ങൾ കാത്തിരിക്കുന്നു. ഉടമ നൽകേണ്ട
            സ്ഥാനങ്ങൾ ഇതുവരെ അന്തിമമല്ല; അതുവരെ ഈ പേജ് തിരയൽ എൻജിനുകളിൽ കാണിക്കില്ല.
          </p>
        </aside>
      )}

      {ml && !page.mlReviewed && (
        <aside className="legal-banner legal-banner-review">
          <p lang="ml">
            ഈ പേജിലെ മലയാളം ഭാഗങ്ങൾ സംഗ്രഹങ്ങൾ മാത്രമാണ്. പൂർണ്ണ മലയാളം നിയമ പാഠം മലയാളം ഭാഷാ, നിയമ
            അവലോകനത്തിനായി കാത്തിരിക്കുന്നു. താഴെയുള്ള ഇംഗ്ലീഷ് വാചകമാണ് ആധികാരികം.
          </p>
          <p lang="en">
            Malayalam here is a summary. The full Malayalam legal text is awaiting native legal and
            language review. The English clauses below are the authoritative text.
          </p>
        </aside>
      )}

      <ul className="legal-cards">
        {page.cards.map((card) => (
          <li className="legal-card" key={card.id}>
            <p className="legal-card-title" lang={ml ? "ml" : "en"}>
              {ml ? card.titleMl : card.titleEn}
            </p>
            <p className="legal-card-body" lang={ml ? "ml" : "en"}>
              {ml ? card.bodyMl : card.bodyEn}
            </p>
          </li>
        ))}
      </ul>

      <div className="legal-layout">
        <nav className="legal-toc" aria-labelledby="legal-toc-title">
          <p id="legal-toc-title" className="legal-toc-title">
            <span lang="en">On this page</span> · <span lang="ml">ഉള്ളടക്കം</span>
          </p>
          <ol>
            {page.sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} lang={ml ? "ml" : "en"}>
                  {ml ? section.titleMl : section.titleEn}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="legal-content">{children}</div>
      </div>

      <nav className="legal-footer" aria-label="Legal pages">
        {legalLinks.map((link) => (
          <a href={link.href} key={link.href} lang={ml ? "ml" : "en"}>
            {ml ? link.ml : link.en}
          </a>
        ))}
      </nav>
    </main>
  );
}

export function LegalSection({
  section,
  children,
}: {
  section: LegalSectionContent;
  children: ReactNode;
}) {
  const { language } = useLanguage();
  const ml = language === "ml";
  const headingId = `${section.id}-heading`;

  return (
    <section id={section.id} className="legal-section" aria-labelledby={headingId}>
      <h2 id={headingId} className="legal-heading">
        <span lang="en">{section.titleEn}</span>
        <span className="legal-heading-ml" lang="ml">
          {section.titleMl}
        </span>
      </h2>
      {ml && (
        <>
          <p className="legal-ml-summary" lang="ml">
            {section.summaryMl}
          </p>
          <p className="legal-label" lang="en">
            Authoritative English text
          </p>
        </>
      )}
      <div className="legal-clauses" lang="en">
        {children}
      </div>
    </section>
  );
}

export function LegalBlocks({ blocks }: { blocks: readonly Block[] }) {
  return (
    <>
      {blocks.map((block, index) => (
        <BlockView key={index} block={block} />
      ))}
    </>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "p":
      return <p className="legal-p">{renderInline(block.content)}</p>;
    case "ul":
      return (
        <ul className="legal-list">
          {block.items.map((item, index) => (
            <li key={index}>{renderInline(item)}</li>
          ))}
        </ul>
      );
    case "callout":
      return (
        <div className={`legal-callout legal-callout-${block.tone}`}>
          <p className="legal-p">{renderInline(block.content)}</p>
        </div>
      );
    case "table":
      return (
        <div className="legal-table-wrap">
          <table className="legal-table">
            <caption>{block.caption}</caption>
            <thead>
              <tr>
                {block.headers.map((header) => (
                  <th key={header} scope="col">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} data-label={block.headers[cellIndex]}>
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

function renderInline(nodes: readonly Inline[]): ReactNode[] {
  return nodes.map((node, index) => {
    if (typeof node === "string") return <Fragment key={index}>{node}</Fragment>;
    if ("href" in node) {
      const external = /^https?:\/\//.test(node.href);
      return (
        <a
          key={index}
          href={node.href}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {node.label}
        </a>
      );
    }
    if ("strong" in node) return <strong key={index}>{node.strong}</strong>;
    if ("code" in node) return <code key={index}>{node.code}</code>;
    return (
      <OwnerConfirm
        key={index}
        label={ownerFactLabels[node.owner]}
        value={ownerFacts[node.owner]}
      />
    );
  });
}
