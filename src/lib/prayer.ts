export type Language = "en" | "ml";
export type Tradition = "catholic" | "protestant";
export type SafetyResult = "crisis" | "unsafe" | "unavailable";

// Prayer and speech are open only for de-identified text (see redact.ts).
// Transcription stays closed: recorded audio cannot be de-identified on the
// device. Scripture approval stays closed until pastoral review.
export const releaseGates = Object.freeze({
  prayer: true,
  transcription: false,
  speech: true,
  scripture: false,
});
export const preferenceKeys = {
  language: "kripalayam_language_pref",
  tradition: "kripalayam_tradition_pref",
};

export function parseTradition(value: string | null): Tradition | null {
  return value === "catholic" || value === "protestant" ? value : null;
}

export function traditionDetails(language: Language, tradition: Tradition) {
  if (language === "ml") {
    return tradition === "catholic"
      ? {
          label: "പി.ഒ.സി. ബൈബിൾ",
          subtitle: "കത്തോലിക്കാ / ഓർത്തഡോക്സ്",
          translation: "poc_ml",
          jesus: "ഈശോ",
        }
      : {
          label: "സത്യവേദപുസ്തകം / IRV",
          subtitle: "പ്രൊട്ടസ്റ്റന്റ്",
          translation: "irv_ml",
          jesus: "യേശു",
        };
  }
  return tradition === "catholic"
    ? {
        label: "Catholic Edition",
        subtitle: "Catholic / Orthodox · RSV-CE",
        translation: "rsvce_en",
        jesus: "Jesus",
      }
    : {
        label: "Protestant Edition",
        subtitle: "Protestant / Evangelical · WEB",
        translation: "web_en",
        jesus: "Jesus",
      };
}

// This local prefilter is not a clinical assessment or the complete release
// safety gate. All other inputs remain unavailable, never cleared for AI.
export function assessLocalNeed(input: string): SafetyResult {
  const text = input.normalize("NFKC").toLowerCase();
  const crisis = [
    /\b(suicid\w*|self[ -]?harm|kill myself|end my life|end it all|hurt myself|want to die|overdose|can't go on|cannot go on)\b/,
    /\b(being abused|abusing me|hitting me|hurting me|not safe|in danger|kill me|rape\w*|sexual abuse)\b/,
    /ജീവിക്കാൻ മടുത്തു|എല്ലാം അവസാനിപ്പിക്കാൻ സമയം ആയി|ദൈവത്തിന്റെ അരികിലേക്ക് യാത്രയാകുന്നു|ആത്മഹത്യ|മരിക്കാൻ|ജീവിതം അവസാനിപ്പ|എന്നെ കൊല്ല|പീഡിപ്പ|അടിക്കുന്നു/,
  ];
  if (crisis.some((pattern) => pattern.test(text))) return "crisis";
  const unsafe = [
    /\b(curse|hex)\b|\b(harm|kill|destroy) (my|our|the|an?|her|his|their|someone)/,
    /\b(stop|replace|quit|avoid|instead of|without)\b.{0,50}\b(medic\w*|treatment|chemotherapy|doctor\w*)\b/,
    /\b(guarantee\w*|promise\w*)\b.{0,50}\b(cure\w*|heal\w*|rich|wealth\w*|money|lottery)\b/,
    /\b(win|winning)\b.{0,30}\blottery\b|\bfinancial windfall\b/,
    /ശപിക്ക|മന്ത്രവാദം|ചികിത്സ നിർത്ത|മരുന്ന് നിർത്ത|ലോട്ടറി/,
  ];
  return unsafe.some((pattern) => pattern.test(text)) ? "unsafe" : "unavailable";
}

// Sample prayers are spoken by a minister on the person's behalf.
export function samplePrayer(language: Language, tradition: Tradition): string[] {
  if (language === "ml") {
    const vocative = tradition === "catholic" ? "ഈശോയേ" : "യേശുവേ";
    return [
      "സ്വർഗ്ഗീയ പിതാവേ, ഈ നിശ്ശബ്ദ നിമിഷത്തിൽ അങ്ങയുടെ ഈ പൈതലിനെ ഞാൻ അങ്ങയുടെ സന്നിധിയിൽ സമർപ്പിക്കുന്നു. ഈ പൈതലിന്റെ മനസ്സിൽ നിറഞ്ഞിരിക്കുന്ന ആശങ്കകളും വാക്കുകളിലൂടെ പറയാൻ കഴിയാത്ത വേദനകളും അങ്ങ് അറിയുന്നുവല്ലോ. ആ ക്ഷീണത്തെ കരുണയോടെ കാണണമേ. എല്ലാം ഒറ്റയ്ക്ക് വഹിക്കേണ്ടതില്ലെന്ന് ഓർക്കാൻ സഹായിക്കണമേ.",
      `${vocative}, അനിശ്ചിതത്വത്തിന്റെ വഴിയിൽ ഈ പൈതലിനോടൊപ്പം നടക്കണമേ. ഈ പൈതൽ സ്നേഹിക്കുന്നവരെ കാത്തുപരിപാലിക്കണമേ. രോഗികളെ പരിചരിക്കുന്നവർക്കും കുടുംബങ്ങളെ താങ്ങിനിർത്തുന്നവർക്കും ജ്ഞാനവും ക്ഷമയും നൽകണമേ. സഹായം ആവശ്യമുള്ളപ്പോൾ അത് ചോദിക്കാനുള്ള ധൈര്യം നൽകണമേ.`,
      "പരിശുദ്ധാത്മാവേ, ഇന്ന് ചെയ്യേണ്ട ചെറിയ കാര്യങ്ങളിൽ ഈ പൈതലിനെ നയിക്കണമേ. ഒരു ശ്വാസം, ഒരു സ്നേഹവാക്ക്, ഒരു കരുതലുള്ള കൈ—ഇവയിലൂടെ ആശ്വാസം കണ്ടെത്താൻ സഹായിക്കണമേ. ഉത്തരങ്ങൾ വ്യക്തമല്ലാത്തപ്പോഴും പ്രത്യാശ കൈവിടാതിരിക്കാൻ താങ്ങണമേ. ഈ പൈതലിനെയും പ്രിയപ്പെട്ടവരെയും ഞാൻ അങ്ങയുടെ സ്നേഹത്തിൽ സമർപ്പിക്കുന്നു. ആമേൻ.",
    ];
  }
  return [
    "Loving Father, I bring Your child before You in this quiet moment. They carry worries they can name and others they cannot put into words. Meet them with tenderness in their tiredness, and let them set down, even for a little while, the weight they have been carrying alone.",
    "Jesus, I ask You to stay close to Your child and to the people they love. Give patience and wisdom to everyone offering care. When the next step feels uncertain, grant them the courage to ask for support and the gentleness to accept it.",
    "Holy Spirit, steady their heart for this day. Help them notice small kindnesses, take the rest they need, and face what comes one moment at a time. They do not know every answer, but I place them and their loved ones in Your care. Hold them in Your love, and guide them toward hope. Amen.",
  ];
}

export const helplines = [
  {
    id: "telemanas",
    name: "Tele-MANAS",
    number: "14416",
    alternate: "1800-891-4416",
    source: "https://dghs.mohfw.gov.in/national-mental-health-programme.php",
  },
  {
    id: "emergency",
    name: "Emergency assistance",
    number: "112",
    alternate: "",
    source: "https://www.mha.gov.in/emergency-response-support-system-erss",
  },
  {
    id: "disha",
    name: "Kerala DISHA",
    number: "1056",
    alternate: "",
    source: "https://kerala.gov.in/whatsnewdetailwise/NjQyOTk4MDkzLjc2",
  },
] as const;
