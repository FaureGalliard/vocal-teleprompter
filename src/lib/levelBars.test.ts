import { describe, expect, it } from 'vitest'
import { barsLit } from './levelBars'

describe('barsLit', () => {
    it('lights none in silence', () => {
        expect(barsLit(0, 5)).toBe(0)
        expect(barsLit(0.05, 5)).toBe(0)
    })

    it('lights the first bar for a quiet sound', () => {
        expect(barsLit(0.15, 5)).toBe(1)
    })

    it('lights them all for loud speech, and no more', () => {
        expect(barsLit(0.95, 5)).toBe(5)
        expect(barsLit(1, 5)).toBe(5)
        expect(barsLit(3, 5)).toBe(5)
    })
})
