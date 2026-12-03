import { savedFilesSentence } from "@/lib/prayer-copy";
import type { LegalPageContent } from "./types";

// English clauses are the authoritative text. Malayalam text is a plain-language summary that
// awaits native review, so it is never presented as the legal wording.
export const privacyPage: LegalPageContent = {
  titleEn: "Privacy and Trust",
  titleMl: "സ്വകാര്യതയും വിശ്വാസവും",
  introEn:
    "This page says what Kripalayam keeps, what leaves your device, and what we cannot promise. It describes the app as it works today. Where the English and Malayalam differ, the English applies.",
  introMl:
    "ഈ പേജ് കൃപാലയം എന്ത് സൂക്ഷിക്കുന്നു, ഉപകരണത്തിന് പുറത്ത് എന്ത് പോകുന്നു, ഞങ്ങൾക്ക് എന്ത് ഉറപ്പ് നൽകാനാവില്ല എന്നിവ വിശദീകരിക്കുന്നു. ഇന്നത്തെ പ്രവർത്തനം അനുസരിച്ചാണ് വിവരണം. ഇംഗ്ലീഷ് പാഠമാണ് ബാധകം.",
  mlReviewed: false,
  cards: [
    {
      id: "no-accounts",
      titleEn: "No accounts, no history",
      bodyEn:
        "Kripalayam has no sign-in and no database. Your need stays in the open page only. It is cleared when you start a new prayer or leave the page.",
      titleMl: "അക്കൗണ്ടില്ല, ചരിത്രമില്ല",
      bodyMl:
        "കൃപാലയത്തിന് സൈൻ-ഇൻ ഇല്ല, ഡാറ്റാബേസും ഇല്ല. നിങ്ങളുടെ വാക്കുകൾ തുറന്നിരിക്കുന്ന പേജിൽ മാത്രം നിൽക്കും. പുതിയ പ്രാർത്ഥന തുടങ്ങുമ്പോഴോ പേജ് വിടുമ്പോഴോ അവ മായും.",
    },
    {
      id: "names-first",
      titleEn: "Names removed on your device",
      bodyEn:
        "Names, places, phone numbers, emails and links are changed or removed on your device before anything is sent. Automatic removal can miss some names.",
      titleMl: "പേരുകൾ ഉപകരണത്തിൽ തന്നെ നീക്കുന്നു",
      bodyMl:
        "അയയ്ക്കുന്നതിന് മുമ്പ് പേരുകൾ, സ്ഥലങ്ങൾ, ഫോൺ നമ്പറുകൾ, ഇമെയിലുകൾ, ലിങ്കുകൾ എന്നിവ നിങ്ങളുടെ ഉപകരണത്തിൽ തന്നെ മാറ്റുകയോ നീക്കുകയോ ചെയ്യുന്നു. യാന്ത്രിക രീതി ചില പേരുകൾ വിട്ടുപോയേക്കാം.",
    },
    {
      id: "two-settings",
      titleEn: "Two settings on your device",
      bodyEn:
        "Your browser keeps only your language and your Bible edition choice. Nothing about your prayers is saved there.",
      titleMl: "ഉപകരണത്തിൽ രണ്ട് ക്രമീകരണങ്ങൾ മാത്രം",
      bodyMl:
        "നിങ്ങളുടെ ഭാഷയും ബൈബിൾ പതിപ്പിന്റെ തിരഞ്ഞെടുപ്പും മാത്രമേ ബ്രൗസർ സൂക്ഷിക്കുന്നുള്ളൂ. പ്രാർത്ഥനകളെക്കുറിച്ചുള്ള ഒന്നും അവിടെ സേവ് ചെയ്യുന്നില്ല.",
    },
    {
      id: "outside-services",
      titleEn: "Some services receive the text",
      bodyEn:
        "After names are removed, the text goes to WaveSpeed and its AI model to write the prayer. Listening sends the name-free prayer to WaveSpeed's voice service. Those services keep records under their own terms.",
      titleMl: "ചില സേവനങ്ങൾക്ക് വാചകം ലഭിക്കും",
      bodyMl:
        "പേരുകൾ നീക്കിയ ശേഷം പ്രാർത്ഥന എഴുതാൻ വാചകം WaveSpeed-ഉം അതിന്റെ AI മോഡലും വഴി പോകുന്നു. കേൾക്കുമ്പോൾ പേരില്ലാത്ത പ്രാർത്ഥന WaveSpeed-ന്റെ ശബ്ദസേവനത്തിലേക്ക് പോകുന്നു. ആ സേവനങ്ങൾ സ്വന്തം നിബന്ധനകൾ പ്രകാരം രേഖകൾ സൂക്ഷിച്ചേക്കാം.",
    },
  ],
  sections: [
    {
      id: "device",
      titleEn: "What stays on your device",
      titleMl: "നിങ്ങളുടെ ഉപകരണത്തിൽ മാത്രമുള്ളത്",
      summaryMl:
        "കൃപാലയം നിങ്ങളുടെ വാക്കുകൾ ഈ പേജ് തുറന്നിരിക്കുന്ന സമയത്ത് മാത്രം സൂക്ഷിക്കുന്നു. ബ്രൗസറിൽ ഭാഷയും ബൈബിൾ പതിപ്പും മാത്രം സേവ് ചെയ്യുന്നു. പേരുകൾ, ഫോൺ നമ്പർ, ഇമെയിൽ, ലിങ്കുകൾ എന്നിവ അയയ്ക്കുന്നതിന് മുമ്പ് ഉപകരണത്തിൽ മാറ്റുന്നു. ഓട്ടോമാറ്റിക് രീതി വിട്ടുപോകുന്ന പേരുകൾ പേരുകളുടെ കള്ളിയിൽ ചേർക്കുക. " +
        savedFilesSentence.ml,
      blocks: [
        {
          type: "p",
          content: [
            "The need you type stays in the open page only. Kripalayam does not write it to a file, a database, or your device storage. It is cleared when you start a new prayer or leave the page.",
          ],
        },
        { type: "p", content: [savedFilesSentence.en] },
        {
          type: "p",
          content: [
            "Your browser's local storage holds only two keys. ",
            { code: "kripalayam_language_pref" },
            " stores your language. ",
            { code: "kripalayam_tradition_pref" },
            " stores your Bible edition choice. The app saves no other data there.",
          ],
        },
        {
          type: "p",
          content: ["Before anything leaves your device, the page changes what it recognises:"],
        },
        {
          type: "ul",
          items: [
            ["Names you list in the names box, shown as markers such as [N1]."],
            [
              "Names recognised in English after words such as 'my mother', 'named' or 'Dr', shown as markers.",
            ],
            [
              "Hospital, clinic, school, college, church and company names in English, shown as markers such as [P1].",
            ],
            ["Phone numbers, emails, web links and social handles, which are removed completely."],
          ],
        },
        {
          type: "callout",
          tone: "care",
          content: [
            "Malayalam names are not recognised automatically. Add every Malayalam name, and any other name, to the names box before you write your prayer.",
          ],
        },
        {
          type: "p",
          content: ["Under each prayer, the 'What was shared' panel shows exactly what was sent."],
        },
      ],
    },
    {
      id: "leaves",
      titleEn: "What leaves your device",
      titleMl: "ഉപകരണത്തിന് പുറത്ത് പോകുന്നത്",
      summaryMl:
        "പ്രാർത്ഥന എഴുതാൻ പേരുകളില്ലാത്ത വാചകം WaveSpeed-ലേക്ക് പോകുന്നു. കേൾക്കാൻ ശബ്ദഫയൽ WaveSpeed-ൽ 7 ദിവസം വരെ ഉണ്ടാകാം. സൈറ്റ് Cloudflare വഴിയാണ് പ്രവർത്തിക്കുന്നത്. പ്രാർത്ഥനാ പേജിൽ Cloudflare Turnstile മനുഷ്യപരിശോധന നടത്തുന്നു.",
      blocks: [
        {
          type: "p",
          content: ["This table lists every outside service the app uses today."],
        },
        {
          type: "table",
          caption: "Services, what they receive, and what they keep",
          headers: ["Service", "What it receives", "What it keeps"],
          rows: [
            [
              ["Cloudflare, the website host"],
              [
                "Ordinary web requests to the site. When you press Write, the name-free prayer request reaches the site server first.",
              ],
              [
                "Kripalayam keeps no prayer history. Cloudflare request logging: ",
                { owner: "cloudflareLoggingConfirmation" },
              ],
            ],
            [
              ["Cloudflare Turnstile, on the prayer page"],
              ["A human-check token from your browser when you submit a prayer."],
              [
                "Kripalayam checks the token on its server and does not store it. Cloudflare's own handling follows Cloudflare's terms.",
              ],
            ],
            [
              ["WaveSpeed language model, which writes the prayer"],
              [
                "The name-free prayer request. The model is OpenAI's gpt-6.2-sol, reached through WaveSpeed.",
              ],
              [
                "WaveSpeed and the model provider may keep request records under their own terms. Written confirmation of WaveSpeed's retention: ",
                { owner: "wavespeedRetentionConfirmation" },
              ],
            ],
            [
              ["WaveSpeed voice, only when you press Listen"],
              [
                "The name-free prayer text to be spoken, using a synthetic voice (ElevenLabs v4, through WaveSpeed).",
              ],
              [
                "The audio file may stay on WaveSpeed's storage for up to 7 days. Kripalayam asks WaveSpeed to delete each voice task as soon as the audio is made. Whether that also removes the stored file is still being checked with WaveSpeed.",
              ],
            ],
            [
              ["Cloudflare rate limiting"],
              [
                "A scrambled (hashed) version of your internet address, used to count requests. For IPv6 addresses, only the first 64 bits are used.",
              ],
              ["The raw address is not stored or logged."],
            ],
          ],
        },
        {
          type: "p",
          content: [
            "Pressing Listen also gets a signed playback permit that lasts 10 minutes. The permit is a signature over a fingerprint of the spoken text. It holds no personal details.",
          ],
        },
        {
          type: "callout",
          tone: "care",
          content: [
            "Kripalayam does not use your microphone. Speaking your need is not available yet, because a recording cannot have names removed on your device before it is sent.",
          ],
        },
      ],
    },
    {
      id: "fonts",
      titleEn: "Fonts and other requests",
      titleMl: "ഫോണ്ടുകളും മറ്റ് അഭ്യർത്ഥനകളും",
      summaryMl:
        "ഫോണ്ടുകൾ കൃപാലയത്തിന്റെ സ്വന്തം സൈറ്റിൽ നിന്നാണ് നൽകുന്നത്. Google Fonts-ലേക്ക് അഭ്യർത്ഥനകൾ പോകുന്നില്ല. വിശകലന (analytics) അല്ലെങ്കിൽ പരസ്യ ട്രാക്കിംഗ് കോഡ് ഞങ്ങൾ ചേർത്തിട്ടില്ല.",
      blocks: [
        {
          type: "p",
          content: [
            "Fonts are served from Kripalayam's own website. The page makes no requests to Google Fonts.",
          ],
        },
        {
          type: "p",
          content: [
            "Kripalayam adds no analytics, advertising, or tracking code. Cloudflare may keep standard request logs, as the table above describes.",
          ],
        },
      ],
    },
    {
      id: "rights",
      titleEn: "Your rights under Indian law",
      titleMl: "ഇന്ത്യൻ നിയമപ്രകാരമുള്ള നിങ്ങളുടെ അവകാശങ്ങൾ",
      summaryMl:
        "ഇന്ത്യയുടെ ഡിജിറ്റൽ വ്യക്തിഗത വിവര സംരക്ഷണ നിയമം, 2023 (DPDP Act) വ്യക്തികൾക്ക് അവകാശങ്ങൾ നൽകുന്നു. കൃപാലയം അവ ബഹുമാനിക്കാൻ ശ്രമിക്കുന്നു. ഈ പേജ് DPDP നിയമം പാലിക്കുന്നു എന്ന് ഞങ്ങൾ അവകാശപ്പെടുന്നില്ല.",
      blocks: [
        {
          type: "p",
          content: [
            "The Digital Personal Data Protection Act, 2023 of India (the DPDP Act) gives people rights over their personal data. You may ask for:",
          ],
        },
        {
          type: "ul",
          items: [
            ["A summary of the personal data Kripalayam holds about you."],
            ["Correction of inaccurate data."],
            ["Erasure of data, where the law allows."],
            ["A response to your grievance from our Grievance Officer."],
          ],
        },
        {
          type: "p",
          content: ["The Act also provides for complaints to the Data Protection Board of India."],
        },
        {
          type: "callout",
          tone: "care",
          content: [
            "Kripalayam does not yet claim compliance with the DPDP Act. A lawyer will review this page before launch.",
          ],
        },
        {
          type: "p",
          content: [
            "Kripalayam keeps no prayer history, so it usually holds nothing that can be shown back to you. For records kept by WaveSpeed or the model provider, you may need to ask them directly.",
          ],
        },
      ],
    },
    {
      id: "grievance",
      titleEn: "Grievance Officer and contact",
      titleMl: "പരാതി അധികാരിയും ബന്ധപ്പെടലും",
      summaryMl:
        "പരാതികൾക്കും അവകാശ അഭ്യർത്ഥനകൾക്കും ഗ്രീവൻസ് ഓഫീസറെ ബന്ധപ്പെടുക. ഈ വിവരങ്ങൾ ഉടമ ഇതുവരെ സ്ഥിരീകരിച്ചിട്ടില്ല.",
      blocks: [
        { type: "p", content: ["Legal entity: ", { owner: "legalEntityName" }, "."] },
        { type: "p", content: ["Postal address: ", { owner: "postalAddress" }, "."] },
        { type: "p", content: ["Contact email: ", { owner: "contactEmail" }, "."] },
        {
          type: "p",
          content: [
            "Grievance Officer: ",
            { owner: "grievanceOfficerName" },
            ", email ",
            { owner: "grievanceOfficerEmail" },
            ".",
          ],
        },
        {
          type: "p",
          content: [
            "We aim to answer a grievance within ",
            { owner: "grievanceResponseDays" },
            " days.",
          ],
        },
        {
          type: "callout",
          tone: "care",
          content: [
            "If someone is in immediate danger, call 112. For emotional distress, call Tele-MANAS on 14416. Kripalayam is a prayer app. It is not a crisis service.",
          ],
        },
      ],
    },
    {
      id: "limits",
      titleEn: "What we cannot promise",
      titleMl: "ഞങ്ങൾക്ക് ഉറപ്പ് നൽകാൻ കഴിയാത്തത്",
      summaryMl:
        "കൃപാലയം നിങ്ങളുടെ വാക്കുകളുടെ പകർപ്പ് സൂക്ഷിക്കുന്നില്ല. എന്നാൽ WaveSpeed, മോഡൽ ദാതാവ്, ബ്രൗസർ, ഉപകരണ ബാക്കപ്പുകൾ എന്നിവ ഞങ്ങളുടെ നിയന്ത്രണത്തിലല്ല. അതിനാൽ എവിടെയും പകർപ്പില്ലെന്ന് ഉറപ്പ് നൽകാനാവില്ല.",
      blocks: [
        {
          type: "p",
          content: [
            "Kripalayam keeps no copy of your words. We cannot promise that no copy exists anywhere. WaveSpeed, the model provider, your browser, and your device backups are outside our control.",
          ],
        },
        {
          type: "p",
          content: ["Do not share anything you would not want these services to keep for a while."],
        },
      ],
    },
    {
      id: "changes",
      titleEn: "Changes and effective date",
      titleMl: "മാറ്റങ്ങളും പ്രാബല്യ തീയതിയും",
      summaryMl:
        "സേവനമോ ദാതാവോ ആപ്പ് ഡാറ്റ കൈകാര്യം ചെയ്യുന്ന രീതിയോ മാറുമ്പോൾ ഈ പേജ് പുതുക്കും. പ്രാബല്യ തീയതി ഇതുവരെ സ്ഥിരീകരിച്ചിട്ടില്ല.",
      blocks: [
        { type: "p", content: ["Effective date: ", { owner: "effectiveDate" }, "."] },
        {
          type: "p",
          content: [
            "We will update this page when a service, a provider, or the way the app handles data changes.",
          ],
        },
        {
          type: "p",
          content: [
            "See also ",
            { href: "/terms", label: "Terms and Conditions" },
            " and ",
            { href: "/scripture", label: "Scripture credits" },
            ".",
          ],
        },
      ],
    },
  ],
};
