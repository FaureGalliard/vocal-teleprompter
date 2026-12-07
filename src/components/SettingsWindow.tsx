import { useEffect, useState } from 'react'
import { emit, listen } from '@tauri-apps/api/event'
import { getCurrentWindow } from '@tauri-apps/api/window'
import {
    BookOpen,
    Files,
    Keyboard,
    Palette,
    PanelTop,
    RefreshCw,
    Settings as Gear,
    Sparkles,
} from 'lucide-react'
import { I18nProvider, getMessages } from '../i18n'
import { useSettings } from '../hooks/useSettings'
import { useUpdater } from '../hooks/useUpdater'
import {
    clearPersistentState,
    usePersistentState,
    useSharedState,
} from '../hooks/usePersistentState'
import type { GlobalAction } from '../hooks/useGlobalShortcuts'
import { APP_RESET, SETTINGS_PAGE, SHOW_TUTORIAL, inApp } from '../lib/settingSync'
import SettingsPage, { PAGES, type Page } from './SettingsPages'

const ICONS: Record<Page, typeof Gear> = {
    general: Gear,
    appearance: Palette,
    scripts: Files,
    reading: BookOpen,
    window: PanelTop,
    shortcuts: Keyboard,
    assistants: Sparkles,
    updates: RefreshCw,
}

// The settings in a window of their own, laid out like most desktop apps:
// the pages on the left, the chosen one on the right. Every change reaches
// the prompter window at once (see usePersistentState).
// The page named in the address, General when none or an unknown one is
function pageFrom(search: string): Page {
    const asked = new URLSearchParams(search).get('page')
    return PAGES.find((p) => p === asked) ?? 'general'
}

export default function SettingsWindow() {
    const settings = useSettings()
    const t = getMessages(settings.uiLanguage)
    const updater = useUpdater(false)
    const [page, setPage] = useState<Page>(() => pageFrom(window.location.search))
    const [failedShortcuts] = usePersistentState<GlobalAction[]>('failedShortcuts', [])
    const [, setRecordingShortcut] = useSharedState('recordingShortcut', false)

    const names: Record<Page, string> = {
        general: t.settings.sectionGeneral,
        appearance: t.appearance.title,
        scripts: t.toolbar.myScripts,
        reading: t.settings.sectionReading,
        window: t.settings.sectionWindow,
        shortcuts: t.settings.sectionShortcuts,
        assistants: t.settings.sectionAssistants,
        updates: t.settings.sectionUpdates,
    }

    useEffect(() => {
        document.documentElement.lang = settings.uiLanguage
        document.title = t.settings.title
        if (inApp())
            getCurrentWindow()
                .setTitle(t.settings.title)
                .catch(() => {})
    }, [settings.uiLanguage, t])

    // Out of screen shares, like the prompter, when that is on
    useEffect(() => {
        if (!inApp()) return
        getCurrentWindow()
            .setContentProtected(settings.hiddenFromCapture)
            .catch((e) => console.error(e))
    }, [settings.hiddenFromCapture])

    // Asked for a page while already open (see open_settings in lib.rs)
    useEffect(() => {
        if (!inApp()) return
        const unlisten = listen<string>(SETTINGS_PAGE, ({ payload }) =>
            setPage(pageFrom(`?page=${payload}`)),
        )
        return () => {
            unlisten.then((off) => off())
        }
    }, [])

    // Esc closes it (while recording a shortcut, Esc cancels that instead)
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && inApp()) getCurrentWindow().close()
        }
        document.addEventListener('keydown', onKeyDown)
        return () => document.removeEventListener('keydown', onKeyDown)
    }, [])

    const showTutorial = async () => {
        await emit(SHOW_TUTORIAL)
        await getCurrentWindow().close()
    }

    const reset = async () => {
        clearPersistentState()
        await emit(APP_RESET)
        window.location.reload()
    }

    return (
        <I18nProvider language={settings.uiLanguage}>
            <div className="font-sans flex h-screen bg-[#1c1c1c] text-white select-none">
                <nav className="w-52 flex-shrink-0 bg-[#141414] border-r border-white/5 p-2 flex flex-col gap-0.5 overflow-y-auto">
                    {PAGES.map((p) => {
                        const Icon = ICONS[p]
                        return (
                            <button
                                key={p}
                                onClick={() => setPage(p)}
                                className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-ui text-left transition-colors ${
                                    page === p
                                        ? 'bg-[#445ade] text-white'
                                        : 'text-white/70 hover:bg-white/5 hover:text-white'
                                }`}>
                                <Icon
                                    size={15}
                                    className="flex-shrink-0"
                                />
                                <span className="truncate">{names[p]}</span>
                            </button>
                        )
                    })}
                </nav>

                <main className="flex-1 min-w-0 overflow-y-auto px-6 py-5">
                    <h1 className="text-ui-big font-semibold mb-4">{names[page]}</h1>
                    <div className="rounded-lg bg-white/[0.04] border border-white/5 py-1">
                        <SettingsPage
                            page={page}
                            settings={settings}
                            updater={updater}
                            failedShortcuts={failedShortcuts}
                            onRecordingShortcut={setRecordingShortcut}
                            onShowTutorial={showTutorial}
                            onReset={reset}
                        />
                    </div>
                </main>
            </div>
        </I18nProvider>
    )
}
