import { describe, expect, it } from 'vitest'
import { appliesHere, toShare } from './settingSync'

describe('toShare', () => {
    it('sends nothing when the value is the one last shared', () => {
        expect(toShare('true', true)).toBeNull()
        expect(toShare('{"a":1}', { a: 1 })).toBeNull()
    })

    it('sends a new value as JSON', () => {
        expect(toShare('true', false)).toBe('false')
        expect(toShare('[]', ['toggleWindow'])).toBe('["toggleWindow"]')
    })

    it('treats null like any other value', () => {
        expect(toShare('null', null)).toBeNull()
        expect(toShare('"mic"', null)).toBe('null')
    })
})

describe('appliesHere', () => {
    const change = { key: 'fontSize', value: 20, from: 'settings' }

    it('takes a change of this setting from another window', () => {
        expect(appliesHere(change, 'fontSize', 'main')).toBe(true)
    })

    it('ignores its own changes and other settings', () => {
        expect(appliesHere(change, 'fontSize', 'settings')).toBe(false)
        expect(appliesHere(change, 'bgColor', 'main')).toBe(false)
    })
})
