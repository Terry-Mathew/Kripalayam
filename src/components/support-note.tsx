// One quiet line, shown when the need mentions self-harm or danger. Kripalayam is a prayer app,
// not a crisis service: the prayer is always written, and this line points to real help.
export function SupportNote({ ml }: { ml: boolean }) {
  return (
    <p
      className="mt-6 rounded-md border border-border border-l-2 border-l-gold bg-[oklch(0.84_0.105_80/8%)] px-4 py-3 text-xs leading-6"
      role="note"
    >
      {ml
        ? "നിങ്ങൾ അപകടത്തിലാണെങ്കിലോ ജീവിതം അവസാനിപ്പിക്കാൻ ചിന്തിക്കുന്നുണ്ടെങ്കിലോ, ദയവായി "
        : "If you are in danger or thinking of ending your life, please call "}
      <a className="font-medium underline" href="tel:112">
        112
      </a>
      {ml ? " (അടിയന്തരം) അല്ലെങ്കിൽ ടെലി-മനസ് " : " (emergency) or Tele-MANAS "}
      <a className="font-medium underline" href="tel:14416">
        14416
      </a>
      {ml ? " (സൗജന്യം, എപ്പോഴും) വിളിക്കുക." : " (free, any time)."}
    </p>
  );
}
