import { useEffect, useRef } from "react";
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

type Props = {
  siteKey: string | undefined;
  onToken: (token: string | null) => void;
  // Increment after each submit: every token is single-use, so the widget issues a fresh one.
  resetKey: number;
};

export function Turnstile({ siteKey, onToken, resetKey }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const tokenListener = useRef(onToken);
  tokenListener.current = onToken;

  useEffect(() => {
    if (!siteKey || !container.current) return;
    const element = container.current;
    let active = true;
    loadScript()
      .then(() => {
        if (!active || !window.turnstile) return;
        widgetId.current = window.turnstile.render(element, {
          sitekey: siteKey,
          action: TURNSTILE_ACTION_NAME,
          callback: (token: string) => tokenListener.current(token),
          "expired-callback": () => tokenListener.current(null),
          "error-callback": () => tokenListener.current(null),
        });
      })
      .catch(() => tokenListener.current(null));
    return () => {
      active = false;
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [siteKey]);

  useEffect(() => {
    if (resetKey > 0 && widgetId.current && window.turnstile) {
      window.turnstile.reset(widgetId.current);
    }
  }, [resetKey]);

  return <div ref={container} className="min-h-[65px]" />;
}
