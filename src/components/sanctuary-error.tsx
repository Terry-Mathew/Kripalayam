import { ArrowRight, Phone, RotateCcw } from "lucide-react";
import { useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { LanguageProvider } from "@/components/language-context";
import { LanguageToggle } from "@/components/language-toggle";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/language";
import { helplines } from "@/lib/prayer";
import { notFoundCopy, routeErrorCopy } from "@/lib/site-copy";

const orderedHelplineIds = ["emergency", "telemanas", "disha"] as const;

function SanctuaryEmblem() {
  return (
    <span
      className="mx-auto mb-6 inline-grid size-14 place-items-center rounded-t-full rounded-b-md border border-[oklch(0.84_0.105_80/32%)] bg-[oklch(0.93_0.018_85/6%)] text-foreground"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 28"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-7 w-6"
      >
        <path d="M4 24.5V12.5a8 8 0 0 1 16 0v12" />
        <path d="M7.5 24.5V13a4.5 4.5 0 0 1 9 0v11.5" strokeOpacity="0.55" />
        <path d="M2.5 24.5h19" />
        <path d="M9.8 20.5c0 1.2 1 2.2 2.2 2.2s2.2-1 2.2-2.2H9.8Z" stroke="var(--gold)" />
      </svg>
    </span>
  );
}

// Renders inside SiteShell (header, footer, and helplines are already present).
export function NotFoundPage() {
  const { language } = useLanguage();
  const copy = notFoundCopy[language];

  return (
    <main className="page-width flex min-h-[60vh] items-center justify-center py-16">
      <section className="max-w-lg text-center" aria-labelledby="not-found-heading">
        <SanctuaryEmblem />
        <p className="text-xs font-medium tracking-wide text-gold-ink">{copy.eyebrow}</p>
        <h1
          id="not-found-heading"
          className="mt-3 font-display text-3xl font-normal leading-tight text-foreground sm:text-4xl"
        >
          {copy.heading}
        </h1>
        <p className="mt-4 text-sm leading-7 text-ink-soft sm:text-base">{copy.body}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg" className="rounded-full px-6">
            <a href="/pray">
              <span>{copy.primaryAction}</span>
              <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </a>
          </Button>
          <Button asChild variant="outline" size="lg" className="rounded-full px-6">
            <a href="/">{copy.secondaryAction}</a>
          </Button>
        </div>
      </section>
    </main>
  );
}

// Child route error boundary: renders inside SiteShell. Never reads, logs, or displays `error`.
export function RouteErrorPage({ reset }: Pick<ErrorComponentProps, "reset">) {
  const { language } = useLanguage();
  const router = useRouter({ warn: false });
  const copy = routeErrorCopy[language];

  return (
    <main className="page-width flex min-h-[60vh] items-center justify-center py-16">
      <section className="max-w-lg text-center" aria-labelledby="route-error-heading">
        <SanctuaryEmblem />
        <p className="text-xs font-medium tracking-wide text-gold-ink">{copy.eyebrow}</p>
        <h1
          id="route-error-heading"
          className="mt-3 font-display text-3xl font-normal leading-tight text-foreground sm:text-4xl"
        >
          {copy.heading}
        </h1>
        <p className="mt-4 text-sm leading-7 text-ink-soft sm:text-base">{copy.body}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            size="lg"
            className="rounded-full px-6"
            onClick={() => {
              void router?.invalidate();
              reset();
            }}
          >
            <RotateCcw className="size-4" strokeWidth={1.75} aria-hidden="true" />
            <span>{copy.primaryAction}</span>
          </Button>
          <Button asChild variant="outline" size="lg" className="rounded-full px-6">
            <a href="/">{copy.secondaryAction}</a>
          </Button>
        </div>
      </section>
    </main>
  );
}

function RootErrorInner({ reset }: Partial<Pick<ErrorComponentProps, "reset">>) {
  const { language } = useLanguage();
  const ml = language === "ml";
  const copy = routeErrorCopy[language];

  const orderedLines = orderedHelplineIds
    .map((id) => helplines.find((line) => line.id === id))
    .filter((line): line is (typeof helplines)[number] => Boolean(line));

  return (
    <div className="site-shell flex min-h-screen flex-col items-center justify-center px-6 py-12 text-foreground">
      <main className="w-full max-w-lg text-center" aria-labelledby="root-error-heading">
        <div className="mb-8 flex justify-center">
          <LanguageToggle ariaLabel={ml ? "സൈറ്റ് ഭാഷ" : "Site language"} />
        </div>
        <SanctuaryEmblem />
        <p className="text-xs font-medium tracking-wide text-gold-ink">{copy.eyebrow}</p>
        <h1
          id="root-error-heading"
          className="mt-3 font-display text-3xl font-normal leading-tight text-foreground sm:text-4xl"
        >
          {copy.heading}
        </h1>
        <p className="mt-4 text-sm leading-7 text-ink-soft sm:text-base">{copy.body}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {reset ? (
            <Button type="button" size="lg" className="rounded-full px-6" onClick={() => reset()}>
              <RotateCcw className="size-4" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.primaryAction}</span>
            </Button>
          ) : (
            <Button asChild size="lg" className="rounded-full px-6">
              <a href="">{copy.primaryAction}</a>
            </Button>
          )}
          <Button asChild variant="outline" size="lg" className="rounded-full px-6">
            <a href="/">{copy.secondaryAction}</a>
          </Button>
        </div>

        <div className="mt-10 border-t border-border pt-6 text-xs text-muted-foreground">
          <p className="font-medium text-ink-soft">{copy.helplineLabel}</p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {orderedLines.map((line) => (
              <a
                key={line.id}
                href={`tel:${line.number}`}
                className="inline-flex items-center gap-1.5 text-gold-ink underline underline-offset-4 hover:text-foreground"
              >
                <Phone className="size-3" strokeWidth={1.6} aria-hidden="true" />
                <span>
                  {line.name} {line.number}
                </span>
              </a>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

// Root fallback boundary: wraps its own LanguageProvider and deliberately avoids SiteShell
// so a crash inside the shell itself can never blank the screen. Never reads `error`.
export function RootErrorPage(props: Partial<ErrorComponentProps>) {
  return (
    <LanguageProvider>
      <RootErrorInner reset={props.reset} />
    </LanguageProvider>
  );
}
