// Facts that the owner must confirm before public launch. Each one stays null until the owner
// fills it in with confirmed text. Never put a guess here.
//
// While any fact is empty, the legal pages show a placeholder, a draft banner, and noindex.
// Release checks (RELEASE_CHECK=1 bun run test) fail until every fact is filled in.
export type OwnerFacts = {
  legalEntityName: string | null;
  postalAddress: string | null;
  contactEmail: string | null;
  grievanceOfficerName: string | null;
  grievanceOfficerEmail: string | null;
  grievanceResponseDays: string | null;
  governingLawAndCourts: string | null;
  wavespeedRetentionConfirmation: string | null;
  cloudflareLoggingConfirmation: string | null;
  ageRule: string | null;
  prayerSharingLicense: string | null;
  pastoralReviewer: string | null;
  effectiveDate: string | null;
};

export type OwnerFactKey = keyof OwnerFacts;

export const ownerFacts: OwnerFacts = {
  legalEntityName: null,
  postalAddress: null,
  contactEmail: null,
  grievanceOfficerName: null,
  grievanceOfficerEmail: null,
  grievanceResponseDays: null,
  governingLawAndCourts: null,
  wavespeedRetentionConfirmation: null,
  cloudflareLoggingConfirmation: null,
  ageRule: null,
  prayerSharingLicense: null,
  pastoralReviewer: null,
  effectiveDate: null,
};

// The text shown inside each placeholder: [OWNER TO CONFIRM: <label>].
export const ownerFactLabels: Record<OwnerFactKey, string> = {
  legalEntityName: "Legal entity name",
  postalAddress: "Postal address",
  contactEmail: "Contact email",
  grievanceOfficerName: "Grievance Officer name",
  grievanceOfficerEmail: "Grievance Officer email",
  grievanceResponseDays: "Grievance response time in days",
  governingLawAndCourts: "Governing law and courts",
  wavespeedRetentionConfirmation: "WaveSpeed retention confirmed in writing",
  cloudflareLoggingConfirmation: "Cloudflare logging confirmed",
  ageRule: "Age rule",
  prayerSharingLicense: "Licence for shared prayers",
  pastoralReviewer: "Pastoral reviewer name & role",
  effectiveDate: "Effective date",
};

export function isFilledFact(value: string | null): value is string {
  return value !== null && value.trim().length > 0;
}

export function hasPendingOwnerFacts(facts: OwnerFacts = ownerFacts): boolean {
  return Object.values(facts).some((value) => !isFilledFact(value));
}
