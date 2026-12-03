import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, FileText, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PrayerAudio } from "@/hooks/use-prayer-audio";
import type { Language } from "@/lib/prayer";
import { actionCopy, aiDisclaimer } from "@/lib/prayer-copy";

// Fixed file names: nothing from the prayer or the need ever appears in a name.
const VOICE_FILE = "kripalayam-prayer.mp3";
const COPIED_FOR_MS = 3000;

function textFileName(now: Date) {
  const two = (value: number) => String(value).padStart(2, "0");
  return `kripalayam-prayer-${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}.txt`;
}

function download(url: string, fileName: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
}

// Copy, share and save, only when the person asks. These work on the finished prayer and the voice
// already in memory, so they cost nothing and send nothing to Kripalayam. The need is never passed
// in. Nothing here logs: a browser error could carry the words being shared.
export function PrayerActions({
  language,
  prayerLanguage,
  paragraphs,
  audio,
}: {
  language: Language;
  prayerLanguage: Language;
  paragraphs: string[];
  audio: PrayerAudio;
}) {
  const labels = actionCopy[language];
  const [copied, setCopied] = useState(false);
  const [problem, setProblem] = useState<"copyFailed" | "shareFailed" | null>(null);
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const textUrl = useRef<string | null>(null);
  const prayerText = paragraphs.join("\n\n");

  useEffect(() => {
    return () => {
      clearTimeout(copiedTimer.current);
      // Released only now: releasing right after the click can cancel the download.
      if (textUrl.current) URL.revokeObjectURL(textUrl.current);
      textUrl.current = null;
    };
  }, []);

  function copyFailed() {
    setCopied(false);
    setProblem("copyFailed");
  }

  // Browsers allow copying and sharing only during the tap, so neither waits for anything first.
  function copyPrayer() {
    setProblem(null);
    if (!navigator.clipboard) {
      copyFailed();
      return;
    }
    navigator.clipboard.writeText(prayerText).then(() => {
      setCopied(true);
      clearTimeout(copiedTimer.current);
      copiedTimer.current = setTimeout(() => setCopied(false), COPIED_FOR_MS);
    }, copyFailed);
  }

  function saveText() {
    textUrl.current ??= URL.createObjectURL(
      new Blob([`${prayerText}\n\n${aiDisclaimer[prayerLanguage]}`], {
        type: "text/plain;charset=utf-8",
      }),
    );
    download(textUrl.current, textFileName(new Date()));
  }

  function saveVoice() {
    if (audio.prayerClip) download(audio.prayerClip.url, VOICE_FILE);
  }

  function sharePrayer() {
    setProblem(null);
    if (typeof navigator.share !== "function") {
      saveText();
      return;
    }
    const data: ShareData = { text: prayerText };
    if (audio.prayerClip) {
      const files = [new File([audio.prayerClip.blob], VOICE_FILE, { type: "audio/mpeg" })];
      if (navigator.canShare?.({ files })) data.files = files;
    }
    navigator.share(data).catch((error: unknown) => {
      // Closing the share sheet is a choice, not a failure.
      if ((error as { name?: unknown } | null)?.name !== "AbortError") setProblem("shareFailed");
    });
  }

  return (
    <div className="prayer-actions">
      <div className="prayer-actions-row" role="group" aria-label={labels.group}>
        <Button variant="ghost" className="prayer-action" onClick={copyPrayer}>
          {copied ? <Check /> : <Copy />}
          {copied ? labels.copied : labels.copy}
        </Button>
        <Button variant="ghost" className="prayer-action" onClick={sharePrayer}>
          <Share2 />
          {labels.share}
        </Button>
        {audio.prayerClip && (
          <Button variant="ghost" className="prayer-action" onClick={saveVoice}>
            <Download />
            {labels.saveVoice}
          </Button>
        )}
        <Button variant="ghost" className="prayer-action" onClick={saveText}>
          <FileText />
          {labels.saveText}
        </Button>
      </div>
      <p className="prayer-actions-note">{labels.note}</p>
      <div role="status" aria-live="polite" aria-atomic="true">
        {copied && <span className="sr-only">{labels.copied}</span>}
        {problem && <p className="prayer-actions-note">{labels[problem]}</p>}
      </div>
    </div>
  );
}
