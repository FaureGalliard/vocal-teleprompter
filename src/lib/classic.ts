// Classic mode: the script scrolls on its own at a steady speed, no
// microphone, the way a plain teleprompter does. The speed is set in words
// per minute, like a speaking rate, and turned into pixels per second from
// how much height the words take, so it holds when the text size changes.

export type ReadingMode = 'voice' | 'classic'

export const CLASSIC_SPEED = { min: 40, max: 300, step: 10, initial: 130 }

export const clampSpeed = (wpm: number) =>
    Math.max(CLASSIC_SPEED.min, Math.min(CLASSIC_SPEED.max, Math.round(wpm)))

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
