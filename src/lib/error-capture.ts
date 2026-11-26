import { PRIVATE_ERROR_MESSAGE, privateErrorSummary } from "./privacy";
export const describeError = privateErrorSummary;
// Drop every argument, including strings and plain objects. Pattern matching
// cannot reliably identify sensitive English and Malayalam personal needs.
const originalConsoleError = console.error.bind(console);
console.error = (..._args: unknown[]) => originalConsoleError(PRIVATE_ERROR_MESSAGE);
