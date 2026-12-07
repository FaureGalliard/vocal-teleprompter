import { describe, expect, it } from 'vitest'
import { scriptProgress } from '../hooks/usePace'

describe('scriptProgress', () => {
    it('is the share of the words read', () => {
        expect(scriptProgress(25, 100)).toBe(0.25)
    })

    it('stays between 0 and 1', () => {
        // Before the first word (the position starts at -1, so 0 words)
        expect(scriptProgress(0, 100)).toBe(0)
        expect(scriptProgress(120, 100)).toBe(1)
    })

    it('is 0 for an empty script', () => {
        expect(scriptProgress(0, 0)).toBe(0)
    })
})
