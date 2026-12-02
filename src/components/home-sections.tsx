import { useRef } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { VigilDust } from "@/components/vigil-dust";
import { usePortalJourney } from "@/hooks/use-portal-journey";
import { useLanguage } from "@/lib/language";

// "Through the Door": one continuous candlelit sanctuary journey. Scrolling zooms into the open
// golden doorway of the Kerala night courtyard and steps straight inside the candlelit church nave,
// arriving before the quiet altar without ever leaving the sanctuary lighting.
export function HomePage() {
  const { language } = useLanguage();
  const ml = language === "ml";

  const mainRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const artboardRef = useRef<HTMLDivElement>(null);
  const gapRef = useRef<HTMLElement>(null);
  const interiorRef = useRef<HTMLDivElement>(null);
  const altarChapterRef = useRef<HTMLElement>(null);
  const exteriorVisibleRef = useRef(true);

  usePortalJourney({
    mainRef,
    stageRef,
    artboardRef,
    gapRef,
    interiorRef,
    altarChapterRef,
    exteriorVisibleRef,
  });

  return (
    <main ref={mainRef} className="portal-walk">
      {/* Pinned purely visual stage (zero focusable elements — all copy & links stay in page flow) */}
      <div ref={stageRef} className="portal-stage" aria-hidden="true">
        <div ref={artboardRef} className="portal-artboard">
          <img
            src="/images/vigil-threshold.webp"
            alt=""
            width={1920}
            height={1072}
            fetchPriority="high"
            decoding="async"
            className="portal-exterior"
          />
          <div className="portal-door-halo" />
          <i ref={gapRef} className="portal-door-gap" />
          <VigilDust activeRef={exteriorVisibleRef} />
        </div>

        <div ref={interiorRef} className="portal-interior">
          <img
            src="/images/sanctuary-nave.webp"
            alt=""
            width={1376}
            height={768}
            decoding="async"
            className="portal-nave"
          />
          <img
            src="/images/sanctuary-altar.webp"
            alt=""
            width={1376}
            height={768}
            loading="lazy"
            decoding="async"
            className="portal-altar"
          />
          <div className="portal-candles" />
          <div className="portal-beams" />
        </div>

        <div className="portal-sky-scrim" />
        <div className="portal-veil" />
        <div className="portal-vignette" />
        <div className="portal-floor" />
      </div>

      {/* Chapter 1 · Courtyard Threshold */}
      <section className="chapter chapter--hero" aria-labelledby="home-hero-heading">
        <div className="page-width chapter-inner">
          <p className="vigil-kicker">{ml ? "കൃപാലയം · Kripalayam" : "Kripalayam · കൃപാലയം"}</p>
          <h1 id="home-hero-heading" className="vigil-headline font-display">
            {ml ? "ഹൃദയത്തിലെ ഭാരം ഇവിടെ ഇറക്കിവയ്ക്കാം." : "Bring what feels heavy."}
          </h1>
          <p className="vigil-lead">
            {ml ? "പ്രാർത്ഥിക്കാനൊരു ശാന്തമായ ഇടം." : "A quiet place to pray."}
          </p>
          <div className="vigil-actions">
            <a href="/pray" className="vigil-primary-cta">
              <span>{ml ? "എനിക്കായി പ്രാർത്ഥിക്കുക" : "Pray for me"}</span>
              <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </a>
            <a href="/privacy" className="vigil-secondary-link">
              {ml ? "നിങ്ങളുടെ സ്വകാര്യത എങ്ങനെ സംരക്ഷിക്കുന്നു" : "How your privacy works"}
            </a>
          </div>
        </div>

        <div className="vigil-scroll-cue" aria-hidden="true">
          <span>
            {ml ? "ഉള്ളിലേക്ക് കടക്കാൻ താഴേക്ക് സ്ക്രോൾ ചെയ്യുക" : "Scroll to step inside"}
          </span>
          <ChevronDown className="size-4" strokeWidth={1.6} />
        </div>
      </section>

      {/* Pure travel distance while zooming through the glowing arched doorway into the nave */}
      <div className="portal-spacer" aria-hidden="true" />

      {/* Chapter 2 · Inside the Nave (left side, leaving the candlelit central aisle clear) */}
      <section className="chapter chapter--left" aria-labelledby="home-threshold-heading">
        <div className="page-width chapter-grid">
          <div className="chapter-card">
            <h2 id="home-threshold-heading" className="chapter-heading font-display">
              {ml ? "മനോഹരമായ വാക്കുകൾ തിരയേണ്ടതില്ല." : "You do not have to find the right words."}
            </h2>
            <ul className="threshold-whispers">
              <li className="threshold-whisper">
                {ml
                  ? "ഒരു വരി എഴുതാം, അല്ലെങ്കിൽ ഒരു നെടുവീർപ്പ് മാത്രം."
                  : "Write a line, or only a sigh."}
              </li>
              <li className="threshold-whisper">
                {ml ? "പേരുകൾ നിങ്ങളുടെ ഉപകരണത്തിൽ തന്നെ സുരക്ഷിതം." : "Names stay on your device."}
              </li>
              <li className="threshold-whisper">
                {ml
                  ? "ശാന്തമായ പ്രാർത്ഥനയും ആശ്വാസമേകുന്ന തിരുവചനവും സ്വീകരിക്കാം."
                  : "Receive a prayer, and Scripture to rest in."}
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Chapter 3 · Quiet Privacy in the Nave (right side, keeping the altar glow clear) */}
      <section className="chapter chapter--right" aria-labelledby="home-privacy-heading">
        <div className="page-width chapter-grid">
          <div className="chapter-card">
            <h2 id="home-privacy-heading" className="chapter-heading font-display">
              {ml
                ? "നിങ്ങളുടെ നൊമ്പരങ്ങൾ എവിടെയും രേഖയാകുന്നില്ല."
                : "Nothing you carry becomes a record."}
            </h2>
            <p className="chapter-facts">
              {ml
                ? "അക്കൗണ്ടില്ല · ചരിത്രമില്ല · പേജ് വിടുമ്പോൾ മായും"
                : "No account · No history · Cleared when you leave"}
            </p>
            <a href="/privacy" className="chapter-link">
              <span>{ml ? "സ്വകാര്യതയും വിശ്വാസവും വായിക്കുക" : "Read Privacy & Trust"}</span>
              <ArrowRight className="size-4" strokeWidth={1.7} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Chapter 4 · Before the Sanctuary Altar (centered over the calm shadowed stone floor) */}
      <section
        ref={altarChapterRef}
        className="chapter chapter--center"
        aria-labelledby="home-morning-heading"
      >
        <div className="page-width chapter-grid">
          <div className="chapter-card chapter-card--center">
            <h2 id="home-morning-heading" className="chapter-heading font-display">
              {ml
                ? "ചികിത്സയ്ക്കും കരുതലിനുമൊപ്പം; ഒരിക്കലും അതിന് പകരമല്ല."
                : "Prayer beside care, never instead of it."}
            </h2>
            <p className="chapter-traditions">
              {ml
                ? "കത്തോലിക്കാ, ഓർത്തഡോക്സ്, പ്രൊട്ടസ്റ്റന്റ് പാരമ്പര്യങ്ങൾ. ഇംഗ്ലീഷിലും മലയാളത്തിലും."
                : "Catholic, Orthodox, Protestant. English or Malayalam."}
            </p>
            <p className="chapter-honesty">
              {ml
                ? "AI സഹായത്തോടെയും കർശന പരിശോധനയോടെയും എഴുതിയത്. നിങ്ങളുടെ വൈദികനോ പാസ്റ്റർക്കോ ഡോക്ടർക്കോ കൗൺസിലർക്കോ പകരമല്ല."
                : "Written with AI help, checked by strict rules. Never a replacement for your priest, pastor, doctor, or counsellor."}
            </p>

            <div className="chapter-actions">
              <a href="/pray" className="vigil-primary-cta">
                <span>{ml ? "പ്രാർത്ഥനാ മുറിയിലേക്ക് പ്രവേശിക്കുക" : "Enter the prayer room"}</span>
                <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
              </a>
            </div>

            <details className="sanctuary-details">
              <summary className="sanctuary-details-summary">
                {ml ? "ഇത് എങ്ങനെ പ്രവർത്തിക്കുന്നു — വിശദമായി" : "How it works, in full"}
              </summary>
              <ol className="sanctuary-details-list">
                <li>
                  <strong>{ml ? "1. പങ്കുവയ്ക്കുക:" : "1. Share:"}</strong>{" "}
                  {ml
                    ? "മലയാളത്തിലോ ഇംഗ്ലീഷിലോ മനസ്സിലുള്ളത് എഴുതി, നിങ്ങളുടെ ബൈബിൾ പാരമ്പര്യം തിരഞ്ഞെടുക്കാം."
                    : "Write what you carry in English or Malayalam and choose your Bible tradition."}
                </li>
                <li>
                  <strong>{ml ? "2. ഉപകരണത്തിൽ സുരക്ഷ:" : "2. Protected on your device:"}</strong>{" "}
                  {ml
                    ? "പേരുകളും ഫോൺ നമ്പറുകളും ഇമെയിലുകളും ആശുപത്രിപ്പേരുകളും ഉപകരണത്തിൽ വെച്ചുതന്നെ [N1] അടയാളങ്ങളാക്കും; പേരുകൾ നിങ്ങളുടെ സ്ക്രീനിൽ മാത്രം തിരികെ ചേർക്കും."
                    : "Names, phone numbers, emails, and recognised places become placeholders like [N1] on your device before anything reaches WaveSpeed’s prayer and voice services, and return only on your screen."}
                </li>
                <li>
                  <strong>{ml ? "3. കൃത്യമായ തിരുവചനം:" : "3. Sourced Scripture:"}</strong>{" "}
                  {ml
                    ? "പ്രസാധകരിൽ നിന്ന് നേരിട്ട് എടുത്ത ബൈബിൾ വചനങ്ങൾ മാത്രമാണ് നൽകുന്നത്; അനുവാദമില്ലാതെ മറ്റൊരു പതിപ്പ് പകരം കാണിക്കില്ല."
                    : "Verses come directly from checked publisher texts with no silent substitution for unavailable editions, and prayers never promise cures or miracles."}
                </li>
              </ol>
            </details>

            <p className="sanctuary-helpline" role="note">
              {ml ? (
                <>
                  അടിയന്തര അപകടത്തിലോ കടുത്ത മാനസിക വിഷമത്തിലോ ആണെങ്കിൽ ഉടൻ വിളിക്കുക: അടിയന്തര
                  സഹായം{" "}
                  <a href="tel:112" className="sanctuary-tel-link">
                    112
                  </a>
                  , ടെലി-മനസ്സ്{" "}
                  <a href="tel:14416" className="sanctuary-tel-link">
                    14416
                  </a>{" "}
                  (24 മണിക്കൂറും), ദിശ കേരളം{" "}
                  <a href="tel:1056" className="sanctuary-tel-link">
                    1056
                  </a>
                  .
                </>
              ) : (
                <>
                  In immediate danger or deep distress? Reach real people anytime: Emergency{" "}
                  <a href="tel:112" className="sanctuary-tel-link">
                    112
                  </a>
                  , Tele-MANAS{" "}
                  <a href="tel:14416" className="sanctuary-tel-link">
                    14416
                  </a>{" "}
                  (24/7), or Kerala DISHA{" "}
                  <a href="tel:1056" className="sanctuary-tel-link">
                    1056
                  </a>
                  .
                </>
              )}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
