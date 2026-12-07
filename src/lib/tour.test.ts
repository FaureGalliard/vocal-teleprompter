import { describe, expect, it, vi } from 'vitest'

// driver.js and its stylesheet need a page; the steps do not
vi.mock('driver.js', () => ({ driver: vi.fn() }))
vi.mock('driver.js/dist/driver.css', () => ({}))

import { en } from '../i18n/en'
import { tourSteps } from './tour'

const targets = (classic: boolean) => tourSteps(en, classic).map((step) => step.element)

describe('tourSteps', () => {
    it('shows the reading mode button', () => {
        expect(targets(false)).toContain('[data-tour="mode"]')
        expect(targets(true)).toContain('[data-tour="mode"]')
    })

    it('points at the language and microphone only when following the voice', () => {
        // Hidden in classic mode, so a step there would point at nothing
        for (const id of ['speech-language', 'microphone']) {
            expect(targets(false)).toContain(`[data-tour="${id}"]`)
            expect(targets(true)).not.toContain(`[data-tour="${id}"]`)
        }
    })
})
