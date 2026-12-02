import { useRef } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { DawnFigures } from "@/components/dawn-figures";
import { SanctuaryArch } from "@/components/sanctuary-arch";
import { VigilDust } from "@/components/vigil-dust";
import { useStageProgress } from "@/hooks/use-stage-progress";
import { useLanguage } from "@/lib/language";

// "Vigil to Dawn": one continuous scroll walk from velvet-indigo night outside a Kerala
// sanctuary doorway, through the arch into first light over the backwaters, arriving in
// the sunlit alabaster morning room that leads straight into /pray.
export function HomePage() {
  const { language } = useLanguage();
  const ml = language === "ml";

  const vigilRef = useRef<HTMLElement>(null);
  const thresholdRef = useRef<HTMLElement>(null);
  const dawnRef = useRef<HTMLElement>(null);
  const morningRef = useRef<HTMLElement>(null);

  useStageProgress(vigilRef, { mode: "sticky", reducedValue: 0 });
  useStageProgress(thresholdRef, { mode: "pass", reducedValue: 0.5 });
  useStageProgress(dawnRef, { mode: "pass", reducedValue: 0.55 });
  useStageProgress(morningRef, { mode: "pass", reducedValue: 0.5 });

  return (
    <main className="home-walk">
      {/* Beat 1 · Vigil — sticky night sanctuary courtyard with warm golden doorway & rising dust */}
      <section ref={vigilRef} className="vigil-stage" aria-labelledby="home-hero-heading">
        <div className="vigil-sticky">
          <div className="vigil-backdrop" aria-hidden="true">
            <img
              src="/images/vigil-threshold.webp"
              alt=""
              width={1920}
              height={1072}
              fetchPriority="high"
              decoding="async"
              className="vigil-scene-img"
            />
            <div className="vigil-sky-scrim" />
            <div className="vigil-door-halo" />
            <VigilDust />
          </div>

          <div className="page-width vigil-content">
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
        </div>
      </section>

      {/* Beat 2 · Threshold — passing through the sanctuary arch from indigo night into laterite & dawn gold */}
      <section
        ref={thresholdRef}
        className="threshold-stage"
        aria-labelledby="home-threshold-heading"
      >
        <div className="threshold-glow" aria-hidden="true" />
        <div className="page-width threshold-inner">
          <div className="threshold-arch-frame">
            <SanctuaryArch />
          </div>

          <div className="threshold-copy">
            <h2 id="home-threshold-heading" className="threshold-heading font-display">
              {ml ? "മനോഹരമായ വാക്കുകൾ തിരയേണ്ടതില്ല." : "You do not have to find the right words."}
            </h2>
            <ul className="threshold-whispers">
              <li className="threshold-whisper threshold-whisper-1">
                {ml
                  ? "ഒരു വരി എഴുതാം, അല്ലെങ്കിൽ ഒരു നെടുവീർപ്പ് മാത്രം."
                  : "Write a line, or only a sigh."}
              </li>
              <li className="threshold-whisper threshold-whisper-2">
                {ml ? "പേരുകൾ നിങ്ങളുടെ ഉപകരണത്തിൽ തന്നെ സുരക്ഷിതം." : "Names stay on your device."}
              </li>
              <li className="threshold-whisper threshold-whisper-3">
                {ml
                  ? "ശാന്തമായ പ്രാർത്ഥനയും ആശ്വാസമേകുന്ന തിരുവചനവും സ്വീകരിക്കാം."
                  : "Receive a prayer, and Scripture to rest in."}
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Beat 3 · Dawn on Water — Kerala backwater at first light, gliding egrets & expanding water ripple */}
      <section ref={dawnRef} className="dawn-stage" aria-labelledby="home-privacy-heading">
        <div className="dawn-backdrop" aria-hidden="true">
          <img
            src="/images/dawn-backwater.webp"
            alt=""
            width={1920}
            height={1072}
            loading="lazy"
            decoding="async"
            className="dawn-scene-img"
          />
          <div className="dawn-edge-blend" />
          <DawnFigures />
        </div>

        <div className="page-width dawn-content">
          <div className="dawn-scrim-card">
            <h2 id="home-privacy-heading" className="dawn-heading font-display">
              {ml
                ? "നിങ്ങളുടെ നൊമ്പരങ്ങൾ എവിടെയും രേഖയാകുന്നില്ല."
                : "Nothing you carry becomes a record."}
            </h2>
            <p className="dawn-facts">
              {ml
                ? "അക്കൗണ്ടില്ല · ചരിത്രമില്ല · പേജ് വിടുമ്പോൾ മായും"
                : "No account · No history · Cleared when you leave"}
            </p>
            <a href="/privacy" className="dawn-privacy-link">
              <span>{ml ? "സ്വകാര്യതയും വിശ്വാസവും വായിക്കുക" : "Read Privacy & Trust"}</span>
              <ArrowRight className="size-4" strokeWidth={1.7} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Beat 4 · Morning Room — sunlit teak jali wall, honest care boundaries, enter /pray */}
      <section ref={morningRef} className="morning-stage" aria-labelledby="home-morning-heading">
        <div className="morning-backdrop" aria-hidden="true">
          <img
            src="/images/jali-morning.webp"
            alt=""
            width={1920}
            height={1072}
            loading="lazy"
            decoding="async"
            className="morning-scene-img"
          />
          <div className="morning-jali-sweep" />
          <div className="morning-wall-scrim" />
        </div>

        <div className="page-width morning-content">
          <div className="morning-copy">
            <h2 id="home-morning-heading" className="morning-heading font-display">
              {ml
                ? "ചികിത്സയ്ക്കും കരുതലിനുമൊപ്പം; ഒരിക്കലും അതിന് പകരമല്ല."
                : "Prayer beside care, never instead of it."}
            </h2>
            <p className="morning-traditions">
              {ml
                ? "കത്തോലിക്കാ, ഓർത്തഡോക്സ്, പ്രൊട്ടസ്റ്റന്റ് പാരമ്പര്യങ്ങൾ. ഇംഗ്ലീഷിലും മലയാളത്തിലും."
                : "Catholic, Orthodox, Protestant. English or Malayalam."}
            </p>
            <p className="morning-honesty">
              {ml
                ? "AI സഹായത്തോടെയും കർശന പരിശോധനയോടെയും എഴുതിയത്. നിങ്ങളുടെ വൈദികനോ പാസ്റ്റർക്കോ ഡോക്ടർക്കോ കൗൺസിലർക്കോ പകരമല്ല."
                : "Written with AI help, checked by strict rules. Never a replacement for your priest, pastor, doctor, or counsellor."}
            </p>

            <div className="morning-actions">
              <a href="/pray" className="morning-primary-cta">
                <span>{ml ? "പ്രാർത്ഥനാ മുറിയിലേക്ക് പ്രവേശിക്കുക" : "Enter the prayer room"}</span>
                <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
              </a>
            </div>

            <details className="morning-details">
              <summary className="morning-details-summary">
                {ml ? "ഇത് എങ്ങനെ പ്രവർത്തിക്കുന്നു — വിശദമായി" : "How it works, in full"}
              </summary>
              <ol className="morning-details-list">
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

            <p className="morning-helpline" role="note">
              {ml ? (
                <>
                  അടിയന്തര അപകടത്തിലോ കടുത്ത മാനസിക വിഷമത്തിലോ ആണെങ്കിൽ ഉടൻ വിളിക്കുക: അടിയന്തര
                  സഹായം{" "}
                  <a href="tel:112" className="morning-tel-link">
                    112
                  </a>
                  , ടെലി-മനസ്സ്{" "}
                  <a href="tel:14416" className="morning-tel-link">
                    14416
                  </a>{" "}
                  (24 മണിക്കൂറും), ദിശ കേരളം{" "}
                  <a href="tel:1056" className="morning-tel-link">
                    1056
                  </a>
                  .
                </>
              ) : (
                <>
                  In immediate danger or deep distress? Reach real people anytime: Emergency{" "}
                  <a href="tel:112" className="morning-tel-link">
                    112
                  </a>
                  , Tele-MANAS{" "}
                  <a href="tel:14416" className="morning-tel-link">
                    14416
                  </a>{" "}
                  (24/7), or Kerala DISHA{" "}
                  <a href="tel:1056" className="morning-tel-link">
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
