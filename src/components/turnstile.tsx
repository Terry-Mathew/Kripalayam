import { useEffect, useRef, useState } from "react";
import { TURNSTILE_ACTION_NAME } from "@/lib/turnstile-action";

// Cloudflare Turnstile widget. The server verifies every token, so this component only produces
// tokens; a missing site key simply means no token, and the prayer request fails closed.
const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type TurnstileApi = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptPromise: Promise<void> | undefined;

function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = undefined;
      reject(new Error("turnstile unavailable"));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

export type TurnstileState = "loading" | "ready" | "error";

type Props = {
  siteKey: string | undefined;
  onToken: (token: string | null) => void;
  onStateChange?: (state: TurnstileState) => void;
  // Increment after each submit: every token is single-use, so the widget issues a fresh one.
  // It also retries a check that failed.
  resetKey: number;
};

function resetWidget(widgetId: string | null, onStateChange: Props["onStateChange"]) {
  if (!widgetId || !window.turnstile) return;
  onStateChange?.("loading");
  window.turnstile.reset(widgetId);
}

export function Turnstile({ siteKey, onToken, onStateChange, resetKey }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const tokenListener = useRef(onToken);
  tokenListener.current = onToken;
  const stateListener = useRef(onStateChange);
  stateListener.current = onStateChange;
  // If the script never arrived there is no widget to reset, so we load it again.
  const scriptFailed = useRef(false);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    if (!siteKey || !container.current) return;
    const element = container.current;
    let active = true;
    function fail() {
      tokenListener.current(null);
      stateListener.current?.("error");
    }
    scriptFailed.current = false;
    stateListener.current?.("loading");
    loadScript()
      .then(() => {
        if (!active || !window.turnstile) return;
        widgetId.current = window.turnstile.render(element, {
          sitekey: siteKey,
          theme: "dark",
          action: TURNSTILE_ACTION_NAME,
          callback: (token: string) => {
            tokenListener.current(token);
            stateListener.current?.("ready");
          },
          // A token lasts 300 seconds. We refresh it ourselves, so a slow typist is never stuck.
          "refresh-expired": "never",
          "expired-callback": () => {
            tokenListener.current(null);
            resetWidget(widgetId.current, stateListener.current);
          },
          "error-callback": fail,
        });
      })
      .catch(() => {
        if (!active) return;
        scriptFailed.current = true;
        fail();
      });
    return () => {
      active = false;
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [siteKey, loadAttempt]);

  useEffect(() => {
    if (resetKey === 0) return;
    if (scriptFailed.current) setLoadAttempt((count) => count + 1);
    else resetWidget(widgetId.current, stateListener.current);
  }, [resetKey]);

  return <div ref={container} className="min-h-[65px]" />;
}
