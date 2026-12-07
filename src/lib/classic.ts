// Classic mode: the script scrolls on its own at a steady speed, no
// microphone, the way a plain teleprompter does. What is set is how long
// the reading should last; the speed follows from it in words per minute,
// turned into pixels per second from how much height the words take, so it
// holds when the text size changes.

export type ReadingMode = 'voice' | 'classic'

// Minutes the reading lasts; 0 means as long as the script takes at an
// ordinary speaking rate
export const CLASSIC_MINUTES = { min: 0.5, max: 180, step: 0.5 }

// Ordinary speaking rate, for scripts with no duration set
export const SPEAKING_WPM = 130

export const clampMinutes = (minutes: number) =>
    Math.max(
        CLASSIC_MINUTES.min,
        Math.min(
            CLASSIC_MINUTES.max,
            Math.round(minutes / CLASSIC_MINUTES.step) * CLASSIC_MINUTES.step,
        ),
    )

// How long the reading lasts: the minutes set, or else the script's own
// length at an ordinary speaking rate, in half minutes
export const classicMinutes = (set: number, words: number) =>
    set > 0 ? clampMinutes(set) : clampMinutes(words / SPEAKING_WPM)

// Words per minute that read `words` in `minutes`
export const speedFor = (minutes: number, words: number) => (minutes > 0 ? words / minutes : 0)

// A step faster (shorter) or slower (longer) from `minutes`
export const stepMinutes = (minutes: number, faster: 1 | -1) =>
    clampMinutes(minutes - faster * CLASSIC_MINUTES.step)

// Average height per word, from the tops of the words in reading order
// (the last line counted too, by `lineHeight`)
export function pixelsPerWord(tops: number[], lineHeight: number): number {
    if (tops.length === 0) return 0
    const height = tops[tops.length - 1] - tops[0] + lineHeight
    return height / tops.length
}

export const pixelsPerSecond = (wpm: number, perWord: number) => (wpm / 60) * perWord

// How many words have scrolled past the reading line at `line`, less one:
// the index of the last word read, -1 for none. The tops come in reading
// order, so they never go down.
export function wordBefore(tops: number[], line: number): number {
    let low = 0
    let high = tops.length
    // First word whose top is at the line or below it
    while (low < high) {
        const mid = (low + high) >> 1
        if (tops[mid] < line) low = mid + 1
        else high = mid
    }
    return low - 1
}
