import { describe, expect, it } from 'vitest'
import {
    classicMinutes,
    pixelsPerSecond,
    pixelsPerWord,
    speedFor,
    stepMinutes,
    wordBefore,
} from './classic'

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
})

describe('duration', () => {
    it('takes the minutes set, in half minutes', () => {
        expect(classicMinutes(3, 500)).toBe(3)
        expect(classicMinutes(2.3, 500)).toBe(2.5)
    })

    it('lasts as long as the script at a speaking rate when none is set', () => {
        // 390 words at 130 wpm
        expect(classicMinutes(0, 390)).toBe(3)
        // Never shorter than half a minute
        expect(classicMinutes(0, 5)).toBe(0.5)
    })

    it('gives the speed that reads the script in that time', () => {
        expect(speedFor(3, 390)).toBe(130)
        expect(speedFor(0, 390)).toBe(0)
    })

    it('steps faster by shortening the time, within range', () => {
        expect(stepMinutes(3, 1)).toBe(2.5)
        expect(stepMinutes(3, -1)).toBe(3.5)
        expect(stepMinutes(0.5, 1)).toBe(0.5)
        expect(stepMinutes(180, -1)).toBe(180)
    })
})
