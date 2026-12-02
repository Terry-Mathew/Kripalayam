import { ArrowRight, Lock, Phone } from "lucide-react";
import { SanctuaryArch } from "@/components/sanctuary-arch";
import { useLanguage } from "@/lib/language";

export function HomeSections() {
  const { language } = useLanguage();
  const ml = language === "ml";

  const steps = ml
    ? [
        {
          num: "1",
          title: "മനസ്സിലുള്ളത് പങ്കുവയ്ക്കുക",
          body: "മലയാളത്തിലോ ഇംഗ്ലീഷിലോ സ്വന്തം വാക്കുകളിൽ എഴുതാം, നിങ്ങളുടെ കത്തോലിക്കാ, ഓർത്തഡോക്സ്, അല്ലെങ്കിൽ പ്രൊട്ടസ്റ്റന്റ് ബൈബിൾ പാരമ്പര്യം തിരഞ്ഞെടുക്കാം. ഒന്നും ടൈപ്പ് ചെയ്യാതെ തന്നെ മാതൃകാ പ്രാർത്ഥന വായിക്കാനും കഴിയും.",
        },
        {
          num: "2",
          title: "ആദ്യം നിങ്ങളുടെ ഉപകരണത്തിൽ തന്നെ സംരക്ഷിക്കുന്നു",
          body: "നിങ്ങളുടെ വാക്കുകൾ ബ്രൗസറിന് പുറത്തേക്ക് പോകുന്നതിന് മുമ്പ്, നിങ്ങൾ നൽകുന്ന പേരുകൾ, ഫോൺ നമ്പറുകൾ, ഇമെയിലുകൾ, തിരിച്ചറിയാവുന്ന സ്ഥലപ്പേരുകൾ എന്നിവ [N1] പോലുള്ള അടയാളങ്ങളാക്കി മാറ്റി നിങ്ങളുടെ സ്ക്രീനിൽ മാത്രം തിരികെ ചേർക്കുന്നു.",
        },
        {
          num: "3",
          title: "വായിക്കാം, ശ്രവിക്കാം, തിരുവചനത്തിൽ ആശ്വസിക്കാം",
          body: "ആത്മീയ കരുതലോടും സുരക്ഷാ പരിശോധനകളോടും കൂടി തയ്യാറാക്കിയ ശാന്തമായ മദ്ധ്യസ്ഥ പ്രാർത്ഥന വായിക്കാം, പേരുകൾ ഒഴിവാക്കിയ ശബ്ദരൂപം ശ്രവിക്കാം, ആധികാരിക ബൈബിൾ വചനത്തോടൊപ്പം ശാന്തമായി ഇരിക്കാം.",
        },
      ]
    : [
        {
          num: "1",
          title: "Share what is on your heart",
          body: "Write in your own words in English or Malayalam and choose your Catholic, Orthodox, or Protestant Bible tradition—or read a sample prayer first without typing anything.",
        },
        {
          num: "2",
          title: "Protected on your device first",
          body: "Before anything leaves your browser, names you list, phone numbers, emails, and places we recognise are replaced with simple markers like [N1] and restored only on your screen.",
        },
        {
          num: "3",
          title: "Read, listen, and rest in Scripture",
          body: "Receive a quiet intercessory prayer checked against pastoral safety rules, listen to a name-free spoken version if you wish, and sit with a sourced Bible passage.",
        },
      ];

  const pillars = ml
    ? [
        {
          title: "ചികിത്സയ്ക്കും കരുതലിനുമൊപ്പം",
          body: "വൈദ്യചികിത്സയ്ക്കും കൗൺസിലിംഗിനും പ്രായോഗിക അറിവിനും ഒപ്പം ശാന്തമായ കൂട്ടായി നിൽക്കാനാണ് പ്രാർത്ഥന—അവയ്ക്ക് പകരമാകാനല്ല. ഉറപ്പായ രോഗശാന്തിയോ ഫലങ്ങളോ കൃപാലയം ഒരിക്കലും വാഗ്ദാനം ചെയ്യുന്നില്ല.",
        },
        {
          title: "എല്ലാ ക്രൈസ്തവ പാരമ്പര്യങ്ങളോടും ആദരവ്",
          body: "കത്തോലിക്കാ, ഓർത്തഡോക്സ്, പ്രൊട്ടസ്റ്റന്റ് പാരമ്പര്യങ്ങളിലെ പ്രാർത്ഥനാ ശൈലിയെയും ഭക്തിയെയും ഞങ്ങൾ ആദരിക്കുന്നു—മലയാളത്തിലെ ‘ഈശോ’, ‘യേശു’ എന്നീ സംബോധനകൾ മുതൽ അനുവാദമില്ലാതെ മറ്റൊരു ബൈബിൾ പതിപ്പ് പകരം കാണിക്കാതിരിക്കുന്നതുവരെ.",
        },
        {
          title: "നിർമ്മിതബുദ്ധിയെക്കുറിച്ചുള്ള സത്യസന്ധത",
          body: "ഓരോ വ്യക്തിപരമായ പ്രാർത്ഥനയും നിർമ്മിതബുദ്ധിയുടെ (AI) സഹായത്തോടെ തയ്യാറാക്കി കർശനമായ പരിശോധനകൾക്ക് വിധേയമാക്കുന്നു; തിരുവചനം സ്വയം നിർമ്മിക്കില്ല. എങ്കിലും നിങ്ങളുടെ വൈദികനോ പാസ്റ്റർക്കോ ഡോക്ടർക്കോ കൗൺസിലർക്കോ ഇത് ഒരിക്കലും പകരമല്ല.",
        },
      ]
    : [
        {
          title: "Prayer alongside care, never instead of it",
          body: "Prayer offers quiet companionship beside medical treatment, counselling, and everyday wisdom—never in place of them. Kripalayam never promises guaranteed cures, outcomes, or material gain.",
        },
        {
          title: "Respect across Catholic, Orthodox, and Protestant life",
          body: "Words of faith carry family and parish history—from how Jesus is addressed in Malayalam (ഈശോ or യേശു) to respecting publisher permissions and never silently swapping Bible editions.",
        },
        {
          title: "Plain honesty about AI assistance",
          body: "Personal prayers are drafted with AI assistance and verified against strict rules so they never invent Scripture quotations. Still, software cannot pastor a person—human care comes from your priest, pastor, doctor, or counsellor.",
        },
      ];

  const privacyPoints = ml
    ? [
        {
          title: "അക്കൗണ്ടുകളോ ചരിത്രമോ ഇല്ല",
          body: "ലോഗിൻ ആവശ്യമില്ല, അനലിറ്റിക്സ് ട്രാക്കിംഗ് ഇല്ല, നിങ്ങളുടെ പ്രാർത്ഥനകളുടെ പട്ടിക എവിടെയും സൂക്ഷിക്കുന്നില്ല.",
        },
        {
          title: "അയയ്ക്കുന്നതിന് മുമ്പ് പേരുകൾ നീക്കുന്നു",
          body: "WaveSpeed വഴി ഭാഷാ മോഡലിലേക്ക് അയയ്ക്കുന്നതിന് മുമ്പ് വ്യക്തിപരമായ പേരുകളും നമ്പറുകളും ഉപകരണത്തിൽ വെച്ചുതന്നെ മാറ്റുന്നു.",
        },
        {
          title: "പേരുകളില്ലാത്ത ശബ്ദരൂപം മാത്രം",
          body: "ശ്രവിക്കുമ്പോൾ പേരുകൾ ഒഴിവാക്കിയ പ്രാർത്ഥന മാത്രമാണ് WaveSpeed ശബ്ദസേവനത്തിലേക്ക് അയയ്ക്കുന്നത്.",
        },
        {
          title: "പേജ് വിടുമ്പോൾ എല്ലാം മായുന്നു",
          body: "നിങ്ങൾ എഴുതുന്ന വാക്കുകൾ താൽക്കാലിക മെമ്മറിയിൽ മാത്രമാണുള്ളത്; ഭാഷയും പാരമ്പര്യവും മാത്രമേ ഉപകരണം ഓർത്തുവയ്ക്കൂ.",
        },
      ]
    : [
        {
          title: "No accounts and no prayer history",
          body: "There is no sign-up, no analytics tracking, and no database storing what you brought to prayer.",
        },
        {
          title: "Names stripped on your device before WaveSpeed",
          body: "Recognised names, contacts, and places become local markers on your phone or computer before de-identified words reach WaveSpeed.",
        },
        {
          title: "Name-free spoken audio",
          body: "When you press Listen, only a placeholder-free prayer without personal names is sent for voice synthesis.",
        },
        {
          title: "Cleared when you leave",
          body: "Your session lives only in temporary browser memory and clears when you start fresh or close the tab; your device saves only language and tradition.",
        },
      ];

  return (
    <div className="home-sections">
      {/* 1. Asymmetric Split Hero (--background) */}
      <section aria-labelledby="home-hero-heading" className="home-section bg-background">
        <div className="page-width py-12 sm:py-16 lg:py-20">
          <div className="home-hero-grid">
            <div className="min-w-0 space-y-6">
              <p className="text-sm font-medium text-gold-ink">
                {ml ? (
                  <>
                    <span className="font-malayalam">കൃപാലയം</span> · Kripalayam
                  </>
                ) : (
                  <>
                    Kripalayam ·{" "}
                    <span lang="ml" className="font-malayalam">
                      കൃപാലയം
                    </span>
                  </>
                )}
              </p>

              <h1
                id="home-hero-heading"
                className="font-display text-4xl font-normal leading-[1.15] text-foreground sm:text-5xl lg:text-[52px]"
              >
                {ml ? "ഹൃദയത്തിലെ ഭാരം ഇവിടെ ഇറക്കിവയ്ക്കാം" : "Bring what feels heavy"}
              </h1>

              <p className="max-w-xl text-lg leading-8 text-ink-soft sm:text-xl">
                {ml
                  ? "വിശ്വാസത്തിനും ബന്ധങ്ങൾക്കും ജീവിതത്തിലെ പ്രധാന നിമിഷങ്ങൾക്കുമായി ഒരു ശാന്തമായ ഇടം."
                  : "A quiet place for faith, relationships, and life’s important moments."}
              </p>

              <p className="max-w-xl text-base leading-7 text-muted-foreground">
                {ml
                  ? "മലയാളത്തിലോ ഇംഗ്ലീഷിലോ നിങ്ങളുടെ മനസ്സിലുള്ളത് പങ്കുവയ്ക്കാം. സ്വകാര്യത സംരക്ഷിച്ചുകൊണ്ട്, നിങ്ങളുടെ ക്രൈസ്തവ പാരമ്പര്യത്തിനനുസരിച്ചുള്ള ശാന്തമായ പ്രാർത്ഥനയും തിരുവചനവും സ്വീകരിക്കാം."
                  : "Share what is on your mind in English or Malayalam, and receive a quiet Christian prayer written with pastoral restraint and paired with sourced Scripture."}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a href="/pray" className="home-btn-primary">
                  <span>{ml ? "എനിക്കായി പ്രാർത്ഥിക്കുക" : "Pray for me"}</span>
                  <ArrowRight className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                </a>
                <a href="/privacy" className="home-btn-secondary">
                  <Lock
                    className="size-4 shrink-0 text-gold-ink"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <span>
                    {ml ? "നിങ്ങളുടെ സ്വകാര്യത എങ്ങനെ സംരക്ഷിക്കുന്നു" : "How your privacy works"}
                  </span>
                </a>
              </div>
            </div>

            <div className="min-w-0">
              <div className="hero-alcove-panel">
                <SanctuaryArch />
                <p className="mt-3 border-t border-border pt-3 text-center text-xs leading-5 text-muted-foreground">
                  {ml
                    ? "അക്കൗണ്ടോ പ്രാർത്ഥനാ ചരിത്രമോ ഇല്ല; പേരുകൾ നിങ്ങളുടെ ഉപകരണത്തിൽ തന്നെ സുരക്ഷിതമായി തുടരുന്നു."
                    : "No account, no prayer history, and personal names stay on your device."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. How a Personal Prayer Works (--parchment) */}
      <section
        aria-labelledby="home-how-heading"
        className="home-section border-y border-border bg-parchment"
      >
        <div className="page-width py-16 sm:py-20">
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-medium text-gold-ink">
              {ml ? "ലളിതമായ മൂന്ന് ഘട്ടങ്ങൾ" : "Three quiet steps"}
            </p>
            <h2
              id="home-how-heading"
              className="font-display text-3xl font-normal leading-snug text-foreground sm:text-4xl"
            >
              {ml
                ? "വ്യക്തിപരമായ പ്രാർത്ഥന എങ്ങനെ പ്രവർത്തിക്കുന്നു"
                : "How a personal prayer works"}
            </h2>
          </div>

          <ol className="home-steps-list mt-10">
            {steps.map((step) => (
              <li key={step.num} className="home-step-row">
                <span className="home-step-num font-display" aria-hidden="true">
                  {step.num}
                </span>
                <div className="min-w-0 space-y-2">
                  <h3 className="font-display text-xl font-normal text-foreground sm:text-2xl">
                    {step.title}
                  </h3>
                  <p className="max-w-2xl text-base leading-7 text-ink-soft">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 3. Our Perspective / Philosophy (--background) */}
      <section aria-labelledby="home-philosophy-heading" className="home-section bg-background">
        <div className="page-width py-16 sm:py-20">
          <div className="max-w-3xl space-y-4">
            <p className="text-sm font-medium text-gold-ink">
              {ml ? "ഞങ്ങളുടെ കാഴ്ചപ്പാട്" : "Our perspective"}
            </p>
            <h2
              id="home-philosophy-heading"
              className="font-display text-3xl font-normal leading-snug text-foreground sm:text-4xl"
            >
              {ml
                ? "വിശ്വാസത്തിന് അതിന്റേതായ സ്ഥാനം. ശാസ്ത്രത്തിന് അതിന്റേതായ സ്ഥാനം. ഓരോ വാക്കിലും കരുണ."
                : "Faith in its place. Science in its place. Compassion in every word."}
            </h2>
          </div>

          <div className="home-pillars-grid mt-10">
            {pillars.map((pillar) => (
              <article key={pillar.title} className="home-pillar-card">
                <h3 className="font-display text-xl font-normal leading-snug text-foreground">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-ink-soft sm:text-base">{pillar.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Privacy Promise (--parchment) */}
      <section
        aria-labelledby="home-privacy-heading"
        className="home-section border-y border-border bg-parchment"
      >
        <div className="page-width py-16 sm:py-20">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <p className="text-sm font-medium text-gold-ink">
                {ml ? "സ്വകാര്യതാ വാഗ്ദാനം" : "Privacy by design"}
              </p>
              <h2
                id="home-privacy-heading"
                className="font-display text-3xl font-normal leading-snug text-foreground sm:text-4xl"
              >
                {ml
                  ? "നിങ്ങൾ പങ്കുവയ്ക്കുന്നതൊന്നും ഒരു രേഖയായി സൂക്ഷിക്കുന്നില്ല"
                  : "Nothing you carry becomes a record"}
              </h2>
              <p className="text-base leading-7 text-ink-soft">
                {ml
                  ? "കൃപാലയം നിങ്ങളുടെ വാക്കുകളുടെ പകർപ്പ് സൂക്ഷിക്കുന്നില്ല. പ്രാർത്ഥനയ്ക്ക് താഴെയുള്ള ‘അയച്ചത്’ എന്ന ഭാഗത്ത് എന്താണ് പുറത്തേക്ക് അയച്ചതെന്ന് സുതാര്യമായി കാണാം."
                  : "Kripalayam keeps no copy of your words, and every prayer includes a transparent “What was shared” note showing the exact de-identified text that was sent."}
              </p>
            </div>

            <a href="/privacy" className="home-btn-secondary shrink-0 self-start lg:self-auto">
              <span>{ml ? "സ്വകാര്യതാ വിവരങ്ങൾ വായിക്കുക" : "Read Privacy & Trust"}</span>
              <ArrowRight className="size-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
            </a>
          </div>

          <div className="home-privacy-grid mt-10">
            {privacyPoints.map((item) => (
              <div key={item.title} className="home-privacy-item">
                <h3 className="text-base font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Gentle Invitation to Pray + Quiet Helpline Line (--background) */}
      <section aria-labelledby="home-invite-heading" className="home-section bg-background">
        <div className="page-width py-16 sm:py-20">
          <div className="max-w-2xl space-y-5">
            <h2
              id="home-invite-heading"
              className="font-display text-3xl font-normal leading-snug text-foreground sm:text-4xl"
            >
              {ml
                ? "ശരിയായ വാക്കുകൾ കണ്ടെത്താൻ നിങ്ങൾ ബുദ്ധിമുട്ടേണ്ടതില്ല"
                : "You do not have to find the right words"}
            </h2>
            <p className="text-base leading-7 text-ink-soft sm:text-lg">
              {ml
                ? "ഒരു ചെറിയ വാചകമോ നിശബ്ദമായ ഒരു നെടുവീർപ്പോ മതിയാകും. എപ്പോൾ വേണമെങ്കിലും ശാന്തമായി പ്രാർത്ഥനയിലേക്ക് പ്രവേശിക്കാം."
                : "A short phrase, a quiet worry, or a simple thank-you is enough to begin whenever you are ready."}
            </p>
            <div className="pt-1">
              <a href="/pray" className="home-btn-primary">
                <span>
                  {ml ? "പ്രാർത്ഥനാ ഇടത്തിലേക്ക് പ്രവേശിക്കുക" : "Enter the prayer sanctuary"}
                </span>
                <ArrowRight className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              </a>
            </div>
          </div>

          <p
            role="note"
            className="mt-12 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-border pt-6 text-xs leading-6 text-muted-foreground"
          >
            <Phone className="size-4 shrink-0 text-gold-ink" strokeWidth={1.6} aria-hidden="true" />
            <span>
              {ml
                ? "കൃപാലയം ഒരു പ്രാർത്ഥനാ ഇടമാണ്, അടിയന്തര സേവനമല്ല. ഉടനടി സഹായം ആവശ്യമെങ്കിൽ "
                : "Kripalayam is a quiet place for prayer, not a crisis service. If you are in danger or distress, call "}
              <a
                href="tel:112"
                className="font-medium text-foreground underline underline-offset-4"
              >
                112
              </a>
              {ml ? " (അടിയന്തരം), ടെലി-മനസ് " : " (emergency), Tele-MANAS "}
              <a
                href="tel:14416"
                className="font-medium text-foreground underline underline-offset-4"
              >
                14416
              </a>
              {ml
                ? " (24/7 മാനസികാരോഗ്യ പിന്തുണ), അല്ലെങ്കിൽ ദിശ "
                : " (24/7 mental health), or Kerala DISHA "}
              <a
                href="tel:1056"
                className="font-medium text-foreground underline underline-offset-4"
              >
                1056
              </a>
              {ml ? " വിളിക്കുക." : "."}
            </span>
          </p>
        </div>
      </section>
    </div>
  );
}
