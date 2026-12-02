import type { LegalPageContent } from "./types";

// Licence names, attribution text, and publisher links are NOT typed here. The Scripture page
// reads them from src/lib/scripture.ts and src/lib/scripture-provenance.json. The English clauses
// are the authoritative text. Malayalam text is a plain-language summary awaiting native review.
export const scripturePage: LegalPageContent = {
  titleEn: "Scripture Credits",
  titleMl: "തിരുവചന കടപ്പാട്",
  introEn:
    "Every Bible passage shown in Kripalayam comes from a published edition. This page names each source, its licence, how the text was prepared, and what is still pending.",
  introMl:
    "കൃപാലയത്തിൽ കാണിക്കുന്ന ഓരോ ബൈബിൾ വാക്യവും പ്രസിദ്ധീകൃത പതിപ്പിൽ നിന്നുള്ളതാണ്. ഉറവിടം, ലൈസൻസ്, വാചകം തയ്യാറാക്കിയ രീതി, ബാക്കിയുള്ളവ എന്നിവ ഈ പേജ് പറയുന്നു.",
  mlReviewed: false,
  cards: [
    {
      id: "two-editions",
      titleEn: "One edition per language",
      bodyEn:
        "English passages come from one published edition. Malayalam passages come from another. Each is shown in full below.",
      titleMl: "ഓരോ ഭാഷയ്ക്കും ഒരു പതിപ്പ്",
      bodyMl:
        "ഇംഗ്ലീഷ് വാക്യങ്ങൾ ഒരു പ്രസിദ്ധീകൃത പതിപ്പിൽ നിന്നാണ്. മലയാളം വാക്യങ്ങൾ മറ്റൊന്നിൽ നിന്നാണ്. രണ്ടിന്റെയും പൂർണ്ണ വിവരങ്ങൾ താഴെയുണ്ട്.",
    },
    {
      id: "unchanged",
      titleEn: "Wording unchanged",
      bodyEn:
        "Verse text comes from the publisher's files. It is not typed by hand or written by AI. Only layout spaces are tidied.",
      titleMl: "വാചകം മാറ്റിയിട്ടില്ല",
      bodyMl:
        "വാക്യങ്ങൾ പ്രസാധകരുടെ ഫയലുകളിൽ നിന്നാണ്. കൈകൊണ്ട് ടൈപ്പ് ചെയ്തതല്ല, AI എഴുതിയതുമല്ല. ലേഔട്ട് സ്ഥലങ്ങൾ മാത്രം ക്രമപ്പെടുത്തി.",
    },
    {
      id: "pending",
      titleEn: "Pastoral review pending",
      bodyEn: "The passages have passed source checks. No pastoral reviewer has approved them yet.",
      titleMl: "പാസ്റ്ററൽ അവലോകനം ബാക്കി",
      bodyMl: "ഉറവിട പരിശോധന പൂർത്തിയായി. ഇതുവരെ ഒരു പാസ്റ്ററൽ അവലോകകനും ഇവ അംഗീകരിച്ചിട്ടില്ല.",
    },
    {
      id: "catholic",
      titleEn: "Catholic editions not shown",
      bodyEn: "Catholic Bible text is not shown, and no substitute is used.",
      titleMl: "കത്തോലിക്കാ പതിപ്പുകൾ കാണിക്കുന്നില്ല",
      bodyMl: "കത്തോലിക്കാ ബൈബിൾ വാചകം കാണിക്കുന്നില്ല. പകരം മറ്റൊന്നും ഉപയോഗിക്കുന്നില്ല.",
    },
  ],
  sections: [
    {
      id: "editions",
      titleEn: "Editions and licences",
      titleMl: "പതിപ്പുകളും ലൈസൻസുകളും",
      summaryMl:
        "ഇംഗ്ലീഷ് വാക്യങ്ങൾ വേൾഡ് ഇംഗ്ലീഷ് ബൈബിളിൽ നിന്നും മലയാളം വാക്യങ്ങൾ ഇന്ത്യൻ റിവൈസ്ഡ് വേർഷനിൽ നിന്നുമാണ്. ഓരോന്നിന്റെയും കടപ്പാടും ലൈസൻസും താഴെ നൽകിയിരിക്കുന്നു.",
      blocks: [
        {
          type: "p",
          content: [
            "The attribution text below is copied from the app's source record and shown exactly as recorded.",
          ],
        },
      ],
    },
    {
      id: "preparation",
      titleEn: "How the text was prepared",
      titleMl: "വാചകം എങ്ങനെ തയ്യാറാക്കി",
      summaryMl:
        "വാക്യങ്ങൾ പ്രസാധകരുടെ ഫയലുകളിൽ നിന്ന് പകർത്തി. ലേഔട്ട് സ്ഥലങ്ങൾ ക്രമപ്പെടുത്തി. തലക്കെട്ടുകളും അടിക്കുറിപ്പുകളും ഒഴിവാക്കി. വാക്കുകൾ മാറ്റിയിട്ടില്ല.",
      blocks: [
        {
          type: "ul",
          items: [
            [
              "Passages were copied from the publisher's published files. They were not typed or generated.",
            ],
            [
              "Layout whitespace was normalized: extra spaces and line breaks were tidied. Words and punctuation were not changed.",
            ],
            ["Editorial headings, footnotes, notes and cross-references are left out."],
            [
              "Each passage has a SHA-256 fingerprint. It is a short code that changes if even one character changes. The test suite checks every fingerprint.",
            ],
            [
              "The name World English Bible is a trademark of eBible.org. Kripalayam uses that name only on unchanged text.",
            ],
          ],
        },
      ],
    },
    {
      id: "verification",
      titleEn: "Source checks",
      titleMl: "ഉറവിട പരിശോധനകൾ",
      summaryMl:
        "ഉറവിട ഫയലുകളുടെ തീയതിയും അവയുടെ കോഡുകളും താഴെയുണ്ട്. ഇത് ഉറവിട പരിശോധന മാത്രമാണ്, പാസ്റ്ററൽ അംഗീകാരമല്ല.",
      blocks: [
        {
          type: "p",
          content: [
            "Source integrity is not pastoral approval. These checks show that the text matches the publisher's files. They do not approve any passage for prayer use.",
          ],
        },
      ],
    },
    {
      id: "catholic",
      titleEn: "Catholic editions",
      titleMl: "കത്തോലിക്കാ പതിപ്പുകൾ",
      summaryMl:
        "POC ബൈബിളിനും RSV-CE-നും ഈ ആപ്പിൽ ഉപയോഗിക്കാനുള്ള അനുമതി ഇതുവരെ സ്ഥിരീകരിച്ചിട്ടില്ല. അതുകൊണ്ട് കത്തോലിക്കാ ഉപയോക്താക്കൾക്ക് ബൈബിൾ വാക്യമൊന്നും കാണിക്കുന്നില്ല. മറ്റൊരു പതിപ്പ് രഹസ്യമായി പകരം വെക്കില്ല.",
      blocks: [
        {
          type: "callout",
          tone: "care",
          content: [
            "Catholic preference shows no substitute Bible text. Kripalayam does not silently replace a chosen edition with another.",
          ],
        },
        {
          type: "p",
          content: [
            "The Catholic editions POC and RSV-CE are copyrighted. Their owners have not confirmed permission for use in an app like this, so their text is not shown here.",
          ],
        },
        {
          type: "p",
          content: [
            "Public reading websites for these editions do not give permission to reuse their text in an app. Kripalayam will not substitute another edition without a clear decision by the app's owner.",
          ],
        },
      ],
    },
    {
      id: "review",
      titleEn: "Pastoral review",
      titleMl: "പാസ്റ്ററൽ അവലോകനം",
      summaryMl:
        "ഓരോ പതിപ്പിലും 35 വാക്യങ്ങളുണ്ട്. എല്ലാം അവലോകനം ബാക്കിയാണ്. അവലോകകന്റെ പേരും പദവിയും ഉടമ ഇതുവരെ സ്ഥിരീകരിച്ചിട്ടില്ല.",
      blocks: [
        {
          type: "p",
          content: [
            "No reviewer has approved any passage yet. The reviewer's name and role will be published once confirmed, with their permission.",
          ],
        },
      ],
    },
    {
      id: "fonts",
      titleEn: "Fonts",
      titleMl: "ഫോണ്ടുകൾ",
      summaryMl:
        "DM Sans, Lora, Noto Sans Malayalam എന്നീ ഫോണ്ടുകൾ തുറന്ന ഫോണ്ട് ലൈസൻസ് പ്രകാരം ഉപയോഗിക്കുന്നു. ഫോണ്ട് ലൈസൻസ് കുറിപ്പുകൾ ഫോണ്ട് ഫയലുകൾക്കൊപ്പമുണ്ട്.",
      blocks: [
        {
          type: "p",
          content: [
            "Three font families are served from Kripalayam's own site: DM Sans, Lora, and Noto Sans Malayalam. Each is licensed under the SIL Open Font License, Version 1.1.",
          ],
        },
        {
          type: "p",
          content: [
            "The full font licence notes are kept on the site: ",
            { href: "/fonts/LICENSES.md", label: "font licence notes" },
            ".",
          ],
        },
      ],
    },
  ],
};
