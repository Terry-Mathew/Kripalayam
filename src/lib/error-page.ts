// Catastrophic SSR fallback HTML: fixed copy only, zero inline JavaScript (CSP-safe),
// Candlelit Vigil palette, stacked English and Malayalam, and direct India helplines.
export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="en" class="dark">
  <head>
    <meta charset="utf-8" />
    <title>Kripalayam — This page did not load</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#080c22" />
    <style>
      :root { color-scheme: dark; }
      body {
        font: 16px/1.7 system-ui, -apple-system, sans-serif;
        background: radial-gradient(120% 55% at 50% -10%, rgba(164, 126, 62, 0.16), transparent 60%), #080c22;
        color: #ebe6dc;
        display: grid;
        place-items: center;
        min-height: 100vh;
        margin: 0;
        padding: 1.5rem;
      }
      .card {
        max-width: 32rem;
        width: 100%;
        text-align: center;
        padding: 2.25rem 1.75rem;
        border-radius: 1rem;
        background: rgba(16, 20, 46, 0.86);
        border: 1px solid rgba(224, 187, 114, 0.22);
      }
      .kicker { color: #e0bb72; font-size: 0.8rem; letter-spacing: 0.04em; margin: 0 0 0.75rem; }
      h1 { font-size: 1.5rem; font-weight: 500; margin: 0 0 0.5rem; }
      p { color: #cfc9bd; margin: 0 0 1rem; }
      .ml { font-size: 0.95rem; line-height: 1.85; color: #c7c1b5; margin-top: 1rem; padding-top: 1rem; border-top: 1px solid rgba(235, 230, 220, 0.12); }
      .actions { display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap; margin-top: 1.5rem; }
      a.btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 44px;
        padding: 0 1.25rem;
        border-radius: 999px;
        font-size: 0.9rem;
        font-weight: 600;
        text-decoration: none;
        border: 1px solid transparent;
      }
      a.primary { background: #d9b56a; color: #10142e; }
      a.secondary { background: transparent; color: #ebe6dc; border-color: rgba(235, 230, 220, 0.24); }
      .helplines {
        margin-top: 1.75rem;
        padding-top: 1.25rem;
        border-top: 1px solid rgba(235, 230, 220, 0.12);
        font-size: 0.82rem;
        color: #b7b1a5;
      }
      .helplines a { color: #e0bb72; font-weight: 600; text-underline-offset: 3px; }
    </style>
  </head>
  <body>
    <main class="card">
      <p class="kicker">Kripalayam · കൃപാലയം</p>
      <h1>This page did not load.</h1>
      <p>Something went wrong on our end. Nothing you typed was saved. You can try again or return home.</p>
      <p class="ml" lang="ml">ഈ പേജ് തുറക്കാനായില്ല. നിങ്ങൾ എഴുതിയതൊന്നും സൂക്ഷിച്ചിട്ടില്ല. വീണ്ടും ശ്രമിക്കുകയോ പൂമുഖത്തേക്ക് മടങ്ങുകയോ ചെയ്യാം.</p>
      <div class="actions">
        <a class="btn primary" href="">Try again · വീണ്ടും ശ്രമിക്കുക</a>
        <a class="btn secondary" href="/">Return home · പൂമുഖം</a>
      </div>
      <p class="helplines">
        Immediate human support in India:
        Emergency <a href="tel:112">112</a> ·
        Tele-MANAS <a href="tel:14416">14416</a> (24/7)
      </p>
    </main>
  </body>
</html>`;
}
