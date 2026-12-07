import { describe, expect, it } from 'vitest'
import { describeError } from './describeError'

const known = { 'model-missing': 'The speech model is not installed yet' }

describe('describeError', () => {
    it('explains an error the app knows in its own words', () => {
        expect(describeError('model-missing', known, 'general')).toEqual({
            message: 'The speech model is not installed yet',
            detail: null,
        })
    })

    it('explains any other error in general and keeps what the system said', () => {
        expect(
            describeError('The requested device is no longer available', known, 'general'),
        ).toEqual({
            message: 'general',
            detail: 'The requested device is no longer available',
        })
    })
})
