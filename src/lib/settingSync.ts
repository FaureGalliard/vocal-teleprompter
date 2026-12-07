// Settings live in two windows, the prompter and the settings window, and
// each holds its own copy. A change in one is sent to the other as a
// `setting-changed` event. The last value sent or received for a key is
// remembered, so neither the starting value nor one that just arrived is
// sent back again, which would echo between the windows forever.

export const SETTING_CHANGED = 'setting-changed'

export interface SettingChange {
    key: string
    value: unknown
    // Label of the window it came from
    from: string
}

// JSON of `value` when it differs from the last value shared, else null
export function toShare(lastShared: string, value: unknown): string | null {
    const json = JSON.stringify(value) ?? 'null'
    return json === lastShared ? null : json
}

// Whether a change is for this setting and came from another window
export function appliesHere(change: SettingChange, key: string, window: string) {
    return change.key === key && change.from !== window
}

// Only inside the app: the browser and the tests have no Tauri events
export const inApp = () => typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window

// Asked of the prompter window by the settings window (see useSettingsBridge)
export const SHOW_TUTORIAL = 'show-tutorial'
export const APP_RESET = 'app-reset'

// The Scripts page of the settings window works on the prompter's library:
// open or delete the script with the id given, or start a new one
export const LIBRARY_OPEN = 'library-open'
export const LIBRARY_REMOVE = 'library-remove'
export const LIBRARY_NEW = 'library-new'
// Sent to the settings window to show one of its pages
export const SETTINGS_PAGE = 'settings-page'
