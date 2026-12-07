// How many of `bars` bars a microphone level (0 to 1) lights up: the first
// one as soon as there is a sound, all of them for loud speech
export const barsLit = (level: number, bars: number) =>
    Math.max(0, Math.min(bars, Math.ceil(level * bars - 0.5)))
