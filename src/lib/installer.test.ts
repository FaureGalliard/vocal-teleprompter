// The Windows installer's own settings, which nothing else exercises
import { describe, expect, it } from 'vitest'
import windows from '../../src-tauri/tauri.windows.conf.json'

describe('Windows installer', () => {
    it('carries the WebView2 bootstrapper instead of downloading it', () => {
        // Downloaded by the setup itself, it failed on some Windows 10
        // machines and the app then would not open at all
        expect(windows.bundle.windows.webviewInstallMode.type).toBe('embedBootstrapper')
    })
})
