// Unknown errors and context can embed prayer text; never serialize them.
export const PRIVATE_ERROR_MESSAGE = "Kripalayam application error; details withheld for privacy.";
export function privateErrorSummary(_error: unknown): string {
  return PRIVATE_ERROR_MESSAGE;
}
