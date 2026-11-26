import { useState } from "react";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSourcedPassages, scriptureSources } from "@/lib/scripture";
import type { Language, Tradition } from "@/lib/prayer";

export function ScriptureReading({
  language,
  tradition,
  category,
  preferredId = null,
}: {
  language: Language;
  tradition: Tradition | null;
  category: string | null;
  preferredId?: string | null;
}) {
  const ml = language === "ml";
  const passages = getSourcedPassages(language, tradition, category);
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      passages.findIndex((item) => item.id === preferredId),
    ),
  );
  const passage = passages[index];
  if (!tradition)
    return (
      <p className="mt-3 text-xs leading-6 text-muted-foreground">
        {ml
          ? "വായിക്കാൻ ബൈബിൾ പാരമ്പര്യം തിരഞ്ഞെടുക്കുക."
          : "Choose your Bible tradition to see its source availability."}
      </p>
    );
  if (!passage)
    return (
      <p className="mt-3 text-xs leading-6 text-muted-foreground">
        {ml
          ? "പി.ഒ.സി. / RSV-CE ഉപയോഗാനുമതി ഇതുവരെ സ്ഥിരീകരിച്ചിട്ടില്ല. മറ്റൊരു പതിപ്പ് പകരം കാണിക്കില്ല."
          : "POC / RSV-CE app reuse permission is not yet confirmed. Your chosen edition will not be replaced with another."}
      </p>
    );
  const source = scriptureSources[passage.translation];
  return (
    <div className="mt-4">
      <p className="text-[11px] font-medium text-muted-foreground">
        {ml
          ? "പ്രസാധകന്റെ വചനം · ആത്മീയ അവലോകനം ബാക്കി"
          : "Publisher text · Pastoral review pending"}
      </p>
      <blockquote className="mt-3 text-sm leading-7" lang={language}>
        {passage.text}
      </blockquote>
      <p className="mt-3 text-sm font-medium text-primary">{passage.reference}</p>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">
        {source.name} · {source.edition}
      </p>
      <div className="mt-3 flex items-center justify-between gap-3">
        <a
          href={passage.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs text-primary underline underline-offset-4"
        >
          {ml ? "പ്രസാധകന്റെ ഉറവിടം" : "Publisher source"}
          <ExternalLink className="size-3" />
        </a>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label={ml ? "മുൻ വചനം" : "Previous passage"}
            title="Previous passage"
            disabled={index === 0}
            onClick={() => setIndex((value) => Math.max(0, value - 1))}
          >
            <ArrowLeft />
          </Button>
          <span className="min-w-9 text-center text-xs tabular-nums text-muted-foreground">
            {index + 1} / {passages.length}
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label={ml ? "അടുത്ത വചനം" : "Next passage"}
            title="Next passage"
            disabled={index === passages.length - 1}
            onClick={() => setIndex((value) => Math.min(passages.length - 1, value + 1))}
          >
            <ArrowRight />
          </Button>
        </div>
      </div>
      <details className="mt-2 text-[11px] leading-5 text-muted-foreground">
        <summary className="cursor-pointer">
          {ml ? "പകർപ്പവകാശവും ഉറവിടവും" : "Attribution & license"}
        </summary>
        <p className="mt-2">{source.attribution}</p>
        <a
          className="underline underline-offset-4"
          href={source.licenseUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {source.license}
        </a>
      </details>
    </div>
  );
}
