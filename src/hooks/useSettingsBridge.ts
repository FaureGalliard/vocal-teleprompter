import { useEffect, useRef } from 'react'
import { listen } from '@tauri-apps/api/event'
import { TITLE_BAR_HEIGHT } from '../components/TitleBar'
import { UI_LANGUAGES, getMessages } from '../i18n'
import {
    APP_RESET,
    LIBRARY_NEW,
    LIBRARY_OPEN,
    LIBRARY_REMOVE,
    SHOW_TUTORIAL,
    inApp,
} from '../lib/settingSync'
import type { GlobalAction } from './useGlobalShortcuts'
import { usePersistentState } from './usePersistentState'
import type { Settings } from './useSettings'

interface Props {
    settings: Settings
    content: string
    loadScript: (text: string, asNew?: boolean) => void
    resizeFrame: (delta: number, position: 'top' | 'bottom') => Promise<unknown>
    failedShortcuts: GlobalAction[]
    onShowTutorial: () => void
    // The Scripts page of the settings window works on the library
    library: {
        open: (id: string) => void
        remove: (id: string) => void
        create: () => void
    }
}

// What the prompter window does when something changes in the settings
// window, which only holds the settings
export function useSettingsBridge({
    settings,
    content,
    loadScript,
    resizeFrame,
    failedShortcuts,
    onShowTutorial,
    library,
}: Props) {
    const { uiLanguage, titleBarVisible, titleBarPosition } = settings

    // Swap the welcome script along with the language, unless it was edited
    const shownLanguage = useRef(uiLanguage)
    useEffect(() => {
        if (shownLanguage.current === uiLanguage) return
        shownLanguage.current = uiLanguage
        const sample = getMessages(uiLanguage).sampleScript
        if (content !== sample && UI_LANGUAGES.some((l) => l.messages.sampleScript === content))
            loadScript(sample, false)
        // Only when the language changes
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [uiLanguage])

    // The window gives up (or takes back) just the title bar's height, so
    // the text stays where it is on screen
    const shownTitleBar = useRef(titleBarVisible)
    useEffect(() => {
        if (shownTitleBar.current === titleBarVisible) return
        shownTitleBar.current = titleBarVisible
        resizeFrame(titleBarVisible ? TITLE_BAR_HEIGHT : -TITLE_BAR_HEIGHT, titleBarPosition).catch(
            (e) => console.error(e),
        )
        // Only when the title bar is shown or hidden
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [titleBarVisible])

    // The settings window shows which shortcuts the system refused
    const [, setFailed] = usePersistentState<GlobalAction[]>('failedShortcuts', [])
    useEffect(() => setFailed(failedShortcuts), [failedShortcuts, setFailed])

    // The latest callbacks, for listeners set up once
    const latest = useRef({ onShowTutorial, library })
    latest.current = { onShowTutorial, library }
    useEffect(() => {
        if (!inApp()) return
        const offs = [
            listen(SHOW_TUTORIAL, () => latest.current.onShowTutorial()),
            listen<{ id: string }>(LIBRARY_OPEN, ({ payload }) =>
                latest.current.library.open(payload.id),
            ),
            listen<{ id: string }>(LIBRARY_REMOVE, ({ payload }) =>
                latest.current.library.remove(payload.id),
            ),
            listen(LIBRARY_NEW, () => latest.current.library.create()),
            listen(APP_RESET, () => window.location.reload()),
        ]
        return () => offs.forEach((off) => off.then((f) => f()))
    }, [])
}
