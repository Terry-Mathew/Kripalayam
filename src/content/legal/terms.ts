import type { LegalPageContent } from "./types";

// English clauses are the authoritative text. Malayalam text is a plain-language summary that
// awaits native review, so it is never presented as the legal wording.
export const termsPage: LegalPageContent = {
  titleEn: "Terms and Conditions",
  titleMl: "നിബന്ധനകൾ",
  introEn:
    "These terms explain what Kripalayam is, what it cannot do, and how you may use it. The English text is the authoritative version.",
  introMl:
    "ഈ നിബന്ധനകൾ കൃപാലയം എന്താണ്, എന്ത് ചെയ്യില്ല, എങ്ങനെ ഉപയോഗിക്കാം എന്ന് വിശദീകരിക്കുന്നു. ഇംഗ്ലീഷ് പാഠമാണ് ആധികാരികം.",
  mlReviewed: false,
  cards: [
    {
      id: "free-preview",
      titleEn: "A free preview",
      bodyEn: "Kripalayam is free and in preview. Features may change or stop at any time.",
      titleMl: "സൗജന്യ പ്രിവ്യൂ",
      bodyMl:
        "കൃപാലയം സൗജന്യമാണ്; ഇപ്പോൾ പ്രിവ്യൂ ഘട്ടത്തിലാണ്. സവിശേഷതകൾ മാറാം അല്ലെങ്കിൽ നിർത്താം.",
    },
    {
      id: "ai-disclosure",
      titleEn: "Written by AI, voiced synthetically",
      bodyEn:
        "Prayers are written by AI and may be read by a synthetic voice. No priest, pastor, or church authority writes or approves them.",
      titleMl: "AI എഴുതുന്നു, കൃത്രിമ ശബ്ദത്തിൽ വായിക്കാം",
      bodyMl:
        "പ്രാർത്ഥനകൾ AI എഴുതുന്നു; കൃത്രിമ ശബ്ദത്തിൽ വായിക്കാം. ഒരു പുരോഹിതനോ പാസ്റ്ററോ സഭാ അധികാരിയോ ഇവ എഴുതുകയോ അംഗീകരിക്കുകയോ ചെയ്യുന്നില്ല.",
    },
    {
      id: "not-advice",
      titleEn: "Not medical or counselling advice",
      bodyEn:
        "Kripalayam does not replace a doctor, counsellor, lawyer, or emergency service. In danger, call 112.",
      titleMl: "വൈദ്യ, കൗൺസലിംഗ് ഉപദേശമല്ല",
      bodyMl:
        "കൃപാലയം ഡോക്ടറുടെയോ കൗൺസലറുടെയോ അഭിഭാഷകന്റെയോ അടിയന്തര സേവനത്തിന്റെയോ സ്ഥാനം എടുക്കുന്നില്ല. അപകടത്തിൽ 112 വിളിക്കുക.",
    },
  ],
  sections: [
    {
      id: "about",
      titleEn: "About Kripalayam",
      titleMl: "കൃപാലയത്തെക്കുറിച്ച്",
      summaryMl:
        "കൃപാലയം ഒരു സൗജന്യ പ്രാർത്ഥനാ സഹായിയാണ്. ഇപ്പോൾ പ്രിവ്യൂ ഘട്ടത്തിലാണ്. നിങ്ങൾ എഴുതുന്ന വാക്കുകൾ അനുസരിച്ച് AI ഒരു ചെറിയ പ്രാർത്ഥന എഴുതുന്നു. അത് കൃത്രിമ ശബ്ദത്തിൽ വായിച്ചുകേൾപ്പിക്കാനും കഴിയും.",
      blocks: [
        {
          type: "p",
          content: [
            "Kripalayam is a free prayer companion in English and Malayalam. It is in preview. You type a need, and it writes a short prayer for you using artificial intelligence (AI). You may also hear the prayer read aloud.",
          ],
        },
        {
          type: "p",
          content: [
            "Features can change, pause, or stop at any time. We may switch off prayer or voice to control cost or for safety.",
          ],
        },
      ],
    },
    {
      id: "ai",
      titleEn: "AI disclosure",
      titleMl: "AI സംബന്ധിച്ച വെളിപ്പെടുത്തൽ",
      summaryMl:
        "പ്രാർത്ഥനകൾ AI എഴുതുന്നു. ശബ്ദം കമ്പ്യൂട്ടർ നിർമ്മിതമാണ്. കൃപാലയം പുരോഹിതനോ പാസ്റ്ററോ സഭയോ അല്ല. ഓരോ പ്രാർത്ഥനയും നിങ്ങൾ കാണുന്നതിന് മുമ്പ് ഒരു മനുഷ്യൻ വായിക്കുന്നില്ല. AI തെറ്റുകൾ വരുത്താം.",
      blocks: [
        {
          type: "ul",
          items: [
            [
              "Prayers are written by an AI language model. A person does not read each prayer before you see it. Automatic checks run first.",
            ],
            ["The voice is synthetic. It is computer-generated, not a live person speaking."],
            [
              "Kripalayam is not a priest, pastor, church, or church authority. It does not give confession, absolution, sacraments, or pastoral direction.",
            ],
            [
              "AI can make mistakes, or write something that does not fit your situation. Use your own judgement and talk to a trusted person.",
            ],
            [
              "Generated prayers do not quote Scripture. Scripture passages shown in the app are copied from published editions, not written by AI.",
            ],
          ],
        },
      ],
    },
    {
      id: "care",
      titleEn: "Not medical or mental health care",
      titleMl: "വൈദ്യ, മാനസികാരോഗ്യ പരിചരണമല്ല",
      summaryMl:
        "കൃപാലയം വൈദ്യോപദേശമോ മാനസികാരോഗ്യ ചികിത്സയോ നിയമോപദേശമോ കൗൺസലിംഗോ അല്ല. പ്രാർത്ഥന കാരണം ചികിത്സയോ മരുന്നോ നിർത്തുകയോ വൈകിക്കുകയോ ചെയ്യരുത്. അപകടത്തിലാണെങ്കിൽ 112 അല്ലെങ്കിൽ Tele-MANAS 14416 വിളിക്കുക.",
      blocks: [
        {
          type: "callout",
          tone: "care",
          content: [
            { strong: "Not medical, mental health, legal, or counselling advice." },
            " Kripalayam is for prayer and reflection only.",
          ],
        },
        {
          type: "p",
          content: [
            "Never stop, change, delay, or replace medical treatment or medicine because of a prayer or anything Kripalayam writes. Keep taking your prescribed medicine and keep your appointments.",
          ],
        },
        {
          type: "p",
          content: [
            "If someone is in immediate danger, call 112. For emotional distress, call Tele-MANAS on 14416. A quiet helpline line may appear under a prayer. It is a reminder, not a crisis service.",
          ],
        },
      ],
    },
    {
      id: "promises",
      titleEn: "No promised outcomes",
      titleMl: "ഉറപ്പില്ലാത്ത ഫലങ്ങൾ",
      summaryMl:
        "കൃപാലയം അത്ഭുതമോ രോഗശാന്തിയോ സാമ്പത്തിക നേട്ടമോ ലോട്ടറിയോ വാഗ്ദാനം ചെയ്യുന്നില്ല. പ്രാർത്ഥന ഒരു ഫലത്തിനും ഉറപ്പല്ല.",
      blocks: [
        {
          type: "p",
          content: [
            "Kripalayam does not promise miracles, cures, healing, money, wealth, lottery wins, or any financial windfall. A prayer does not guarantee any outcome. Prayer requests are not guaranteed answers.",
          ],
        },
        {
          type: "p",
          content: ["If you ask for a guarantee, Kripalayam will not write one."],
        },
      ],
    },
    {
      id: "acceptable-use",
      titleEn: "Acceptable use",
      titleMl: "സ്വീകാര്യമായ ഉപയോഗം",
      summaryMl:
        "ആരെയും ശപിക്കാനോ ദ്രോഹിക്കാനോ കൃപാലയം ഉപയോഗിക്കരുത്. ബോട്ടുകളോ സ്ക്രിപ്റ്റുകളോ ഉപയോഗിച്ച് സുരക്ഷാ പരിശോധനകൾ മറികടക്കരുത്.",
      blocks: [
        {
          type: "ul",
          items: [
            [
              "Do not use Kripalayam to curse, hex, threaten, or harm any person, or to ask for harm to anyone.",
            ],
            [
              "Do not use it to tell anyone to stop or replace medical care, medicine, or professional help.",
            ],
            ["Do not try to get around the human check, the usage limits, or the safety checks."],
            ["Do not use bots, scripts, or automated tools to create prayers or voice audio."],
            ["Do not use the app to harass or target another person."],
          ],
        },
      ],
    },
    {
      id: "age",
      titleEn: "Who may use Kripalayam",
      titleMl: "കൃപാലയം ആർക്ക് ഉപയോഗിക്കാം",
      summaryMl: "ഉപയോഗത്തിനുള്ള പ്രായ നിയമം ഉടമ ഇതുവരെ സ്ഥിരീകരിച്ചിട്ടില്ല.",
      blocks: [{ type: "p", content: ["Age rule: ", { owner: "ageRule" }, "."] }],
    },
    {
      id: "ownership",
      titleEn: "Ownership and your words",
      titleMl: "ഉടമസ്ഥതയും നിങ്ങളുടെ വാക്കുകളും",
      summaryMl:
        "നിങ്ങൾ എഴുതുന്ന വാക്കുകൾ നിങ്ങളുടേതാണ്. ബൈബിൾ വാചകത്തിന് അതിന്റേതായ ലൈസൻസുണ്ട്. ഫോണ്ടുകൾക്കും ലൈസൻസുണ്ട്. പ്രാർത്ഥന പങ്കുവെക്കുന്നതിനുള്ള നിബന്ധന ഉടമ ഇതുവരെ സ്ഥിരീകരിച്ചിട്ടില്ല.",
      blocks: [
        {
          type: "p",
          content: [
            "Your words remain yours. Kripalayam does not claim ownership of what you type.",
          ],
        },
        {
          type: "p",
          content: ["Prayers written for you: ", { owner: "prayerSharingLicense" }, "."],
        },
        {
          type: "p",
          content: [
            "Scripture text remains under the licence of its own published edition. The licence and attribution for each edition are on the ",
            { href: "/scripture", label: "Scripture credits" },
            " page.",
          ],
        },
        {
          type: "p",
          content: [
            "Fonts remain under their own open font licence, described on that page as well.",
          ],
        },
        {
          type: "p",
          content: [
            "The Kripalayam application code is owned by ",
            { owner: "legalEntityName" },
            ".",
          ],
        },
      ],
    },
    {
      id: "liability",
      titleEn: "Limitation of liability",
      titleMl: "ബാധ്യതയുടെ പരിധി",
      summaryMl:
        "നിയമം അനുവദിക്കുന്ന പരിധി വരെ മാത്രമാണ് ബാധ്യത പരിമിതപ്പെടുത്തുന്നത്. ഈ ഭാഗം നിയമ അവലോകനത്തിനുള്ള കരടാണ്.",
      blocks: [
        {
          type: "callout",
          tone: "draft",
          content: [
            "Draft for lawyer review. This clause must not be published until a lawyer has checked it.",
          ],
        },
        {
          type: "p",
          content: [
            "To the extent the law allows, Kripalayam and the people who run it are not liable for loss arising from use of the service, including any decision you make because of a prayer. Nothing in these terms removes any liability that the law does not allow to be removed.",
          ],
        },
      ],
    },
    {
      id: "law",
      titleEn: "Governing law and courts",
      titleMl: "ബാധകമായ നിയമവും കോടതികളും",
      summaryMl: "ബാധകമായ നിയമവും കോടതികളും ഉടമ ഇതുവരെ സ്ഥിരീകരിച്ചിട്ടില്ല.",
      blocks: [
        {
          type: "p",
          content: ["Governing law and courts: ", { owner: "governingLawAndCourts" }, "."],
        },
      ],
    },
    {
      id: "contact",
      titleEn: "Contact and effective date",
      titleMl: "ബന്ധപ്പെടേണ്ട വിധവും പ്രാബല്യ തീയതിയും",
      summaryMl:
        "ബന്ധപ്പെടാനുള്ള വിവരങ്ങളും പ്രാബല്യ തീയതിയും ഉടമ ഇതുവരെ സ്ഥിരീകരിച്ചിട്ടില്ല. ഗ്രീവൻസ് ഓഫീസറുടെ വിവരങ്ങൾക്ക് സ്വകാര്യതാ പേജ് കാണുക.",
      blocks: [
        {
          type: "p",
          content: [
            "Contact: ",
            { owner: "contactEmail" },
            ". Postal address: ",
            { owner: "postalAddress" },
            ".",
          ],
        },
        { type: "p", content: ["Effective date: ", { owner: "effectiveDate" }, "."] },
        {
          type: "p",
          content: [
            "Read ",
            { href: "/privacy", label: "Privacy and Trust" },
            " and ",
            { href: "/scripture", label: "Scripture credits" },
            ".",
          ],
        },
      ],
    },
  ],
};
