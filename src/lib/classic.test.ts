import { describe, expect, it } from 'vitest'
import { clampSpeed, pixelsPerSecond, pixelsPerWord, wordBefore } from './classic'

// Three lines 40 px apart, three words on each
const tops = [0, 0, 0, 40, 40, 40, 80, 80, 80]

describe('wordBefore', () => {
    it('is -1 before any word has reached the line', () => {
        expect(wordBefore(tops, 0)).toBe(-1)
    })

    it('counts a whole line once its top passes the reading line', () => {
        expect(wordBefore(tops, 1)).toBe(2)
        expect(wordBefore(tops, 40)).toBe(2)
        expect(wordBefore(tops, 41)).toBe(5)
    })

    it('is the last word once every line has passed', () => {
        expect(wordBefore(tops, 500)).toBe(8)
    })

    it('is -1 for a script with no words', () => {
        expect(wordBefore([], 100)).toBe(-1)
    })
})

describe('speed', () => {
    it('spreads the text height over its words', () => {
        // 120 px for 9 words, the last line included
        expect(pixelsPerWord(tops, 40)).toBeCloseTo(120 / 9)
        expect(pixelsPerWord([], 40)).toBe(0)
    })

    it('turns words per minute into pixels per second', () => {
        // 120 wpm is 2 words a second
        expect(pixelsPerSecond(120, 10)).toBe(20)
    })

    it('keeps the speed in range and whole', () => {
        expect(clampSpeed(5)).toBe(40)
        expect(clampSpeed(1000)).toBe(300)
        expect(clampSpeed(131.6)).toBe(132)
    })
})
