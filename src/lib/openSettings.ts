import { invoke } from '@tauri-apps/api/core'

// Opens the settings window at `page`, or brings it forward and turns to it
// (pages in SettingsPages.tsx). `title` is the window's, in the interface
// language; `hidden` keeps it out of screen shares like the prompter.
export function openSettings(title: string, hidden: boolean, page?: string) {
    invoke('open_settings', { title, hidden, page }).catch((e) => console.error(e))
}
