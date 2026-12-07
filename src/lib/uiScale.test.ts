import { describe, expect, it } from 'vitest'
import { uiScale } from './uiScale'

describe('uiScale', () => {
    it('keeps the text as it is up to a 1080-pixel screen', () => {
        expect(uiScale(768)).toBe(1)
        expect(uiScale(1080)).toBe(1)
    })

    it('grows the text on taller screens, in steps of 0.05', () => {
        expect(uiScale(1440)).toBe(1.35)
        expect(uiScale(1200)).toBe(1.1)
    })

    it('stops growing at one and a half', () => {
        expect(uiScale(2160)).toBe(1.5)
    })
})
