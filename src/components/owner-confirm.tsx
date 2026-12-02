import { isFilledFact } from "@/content/legal/owner-facts";

// Shows the confirmed value as plain text. Until the owner fills it in, shows a calm placeholder.
// This component never guesses a value.
export function OwnerConfirm({ label, value }: { label: string; value: string | null }) {
  if (isFilledFact(value)) return <>{value}</>;
  return <span className="legal-owner-pending">{`[OWNER TO CONFIRM: ${label}]`}</span>;
}
