// What to tell the user about a listening error: the app's own words for
// the errors it knows, or else a general explanation with the system's
// message kept as a detail, so nothing is hidden behind a code
export function describeError(
    error: string,
    known: Record<string, string>,
    general: string,
): { message: string; detail: string | null } {
    const message = known[error]
    if (message) return { message, detail: null }
    return { message: general, detail: error }
}
