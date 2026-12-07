import { describe, expect, it, vi } from 'vitest'
import { applySettings } from './assistantSettings'
import type { Settings } from '../hooks/useSettings'

// Only the setters the tests look at; any other is a no-op
const fakeSettings = () => {
    const setters: Record<string, ReturnType<typeof vi.fn>> = {}
    const settings = new Proxy({} as Settings, {
        get: (_, key: string) => (setters[key] ??= vi.fn()),
    })
    return { settings, setters }
}

describe('applySettings: classic mode', () => {
    it('switches the reading mode and the speed', () => {
        const { settings, setters } = fakeSettings()
        const result = applySettings(settings, { readingMode: 'classic', classicMinutes: 2.5 })
        expect(result.applied).toEqual(['readingMode', 'classicMinutes'])
        expect(setters.setReadingMode).toHaveBeenCalledWith('classic')
        expect(setters.setClassicMinutes).toHaveBeenCalledWith(2.5)
    })

    it('leaves out an unknown mode and a speed out of range', () => {
        const { settings, setters } = fakeSettings()
        const result = applySettings(settings, { readingMode: 'fast', classicMinutes: 500 })
        expect(result.ignored).toEqual(['readingMode', 'classicMinutes'])
        // Never even looked up
        expect(setters.setReadingMode).toBeUndefined()
        expect(setters.setClassicMinutes).toBeUndefined()
    })
})
