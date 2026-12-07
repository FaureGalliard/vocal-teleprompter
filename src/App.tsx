import { useState, useRef, useLayoutEffect, useEffect } from 'react'
import { getCurrentWindow } from '@tauri-apps/api/window'
import TitleBar, { TITLE_BAR_HEIGHT } from './components/TitleBar'
import Toolbar from './components/Toolbar'
import ToolbarToggle from './components/ToolbarToggle'
import { OpenTowardsContext } from './components/Popover'
import AppearancePanel from './components/AppearancePanel'
import SettingsPanel from './components/SettingsPanel'
import Canvas from './components/Canvas'
import Frame from './components/Frame'
import ModelDownloadCard from './components/ModelDownloadCard'
import StatusBar from './components/StatusBar'
import UpdateBanner from './components/UpdateBanner'
import { BAR_ROOM, useWindowExpansion } from './hooks/useWindowExpansion'
import { useWindowPlacement } from './hooks/useWindowPlacement'
import { usePassThroughGaps } from './hooks/usePassThroughGaps'
import { KEEPS_ROOM } from './lib/platform'
import { useGlobalShortcuts } from './hooks/useGlobalShortcuts'
import { useUpdater } from './hooks/useUpdater'
import { useSettings } from './hooks/useSettings'
import { useScript } from './hooks/useScript'
import { useScriptActions } from './hooks/useScriptActions'
import { useSpeech } from './hooks/useSpeech'
import { useAssistantBridge } from './hooks/useAssistantBridge'
import { useWindowKeys } from './hooks/useWindowKeys'
import { useWindowBehavior } from './hooks/useWindowBehavior'
import { useTour } from './hooks/useTour'
import { useTextColors } from './hooks/useTextColors'
import { clearPersistentState } from './hooks/usePersistentState'
import { LANGUAGES } from './constants/languages'
import { useClassicMode } from './hooks/useClassicMode'
import { useAdjusting } from './hooks/useAdjusting'
import { I18nProvider, UI_LANGUAGES, getMessages } from './i18n'

function App() {
    const settings = useSettings()
    const { language, titleBarVisible, titleBarPosition, bgColor } = settings
    const t = getMessages(settings.uiLanguage)
    const script = useScript(language, t.sampleScript)
    const { content, currentWordIndex, currentCard } = script
    const [toolbarVisible, setToolbarVisible] = useState(false)
    const [titleBarHeight, setTitleBarHeight] = useState(0)
    const { isAdjusting, startAdjusting } = useAdjusting()
    const [isEditing, setIsEditing] = useState(false)
    const [editCaret, setEditCaret] = useState<number | null>(null)
    const [recordingShortcut, setRecordingShortcut] = useState(false)
    const titleBarRef = useRef<HTMLDivElement>(null)
    const updater = useUpdater(settings.autoUpdate)
    useWindowBehavior(settings, t)

    const speech = useSpeech({ settings, script, onStart: () => setIsEditing(false) })
    const { session, pace, activeMic, model: speechModel } = speech
    const { isSpeechActive, isPaused, countdown } = session
    const { listening: isRecognizing, error, heard: heardText } = speech.recognition

    const { classicMode, classic, minutes, changeSpeed } = useClassicMode(settings, session, script)

    // Listening and editing exclude each other: the script must hold still
    const editAt = (caret: number | null) => {
        session.stopListening()
        setEditCaret(caret)
        setIsEditing(true)
    }
    const actions = useScriptActions({
        script,
        stopListening: session.stopListening,
        setIsEditing,
        editAt,
        filesLabel: t.textFiles,
    })

    const { failed: failedShortcuts } = useGlobalShortcuts({
        enabled: settings.shortcutsEnabled && !recordingShortcut,
        bindings: settings.shortcutBindings,
        handlers: {
            toggleListening: () => content && !isEditing && session.toggleListening(),
            nextCard: () => script.page(1),
            previousCard: () => script.page(-1),
            toggleClickThrough: () => settings.setClickThrough((v) => !v),
            toggleWindow: async () => {
                const win = getCurrentWindow()
                if (await win.isVisible()) await win.hide()
                else {
                    await win.show()
                    await win.setFocus()
                }
            },
        },
    })

    useAssistantBridge({
        settings,
        session,
        content,
        loadScript: actions.load,
        currentCard,
        currentWordIndex,
        pace,
        goToCard: script.goToCard,
        library: actions.library,
        openScript: actions.openScript,
    })

    const tour = useTour(t, settings, () => {
        setIsEditing(false)
        session.stopListening()
        setToolbarVisible(true)
    })

    useWindowKeys({
        disabled: isEditing || tour.active,
        onToggleListening: () => content && session.toggleListening(),
        onStop: () => {
            if (countdown === null && !isSpeechActive) return false
            session.stopListening()
            return true
        },
        onMove: (words) => script.jumpTo(currentWordIndex + words),
        onPage: script.page,
        onTextSize: (change) => settings.setFontSize((v) => Math.max(6, Math.min(200, v + change))),
        onSpeed: classicMode ? changeSpeed : undefined,
    })

    useLayoutEffect(() => {
        if (titleBarRef.current) setTitleBarHeight(titleBarRef.current.offsetHeight)
    }, [titleBarVisible, titleBarPosition])

    // Nothing in the toolbar can be clicked while clicks go through the window
    useEffect(() => {
        if (settings.clickThrough) setToolbarVisible(false)
    }, [settings.clickThrough])

    const handleToggleListen = () => {
        if (countdown !== null) session.cancelCountdown()
        else if (isSpeechActive) {
            session.stopListening()
            script.reset()
        } else session.startListening()
    }

    const colors = useTextColors(settings, isEditing)
    const displayTextColor = colors.display

    const titleBarRoom = titleBarVisible ? titleBarHeight : 0
    const toolbarTopOffset = titleBarPosition === 'top' ? titleBarRoom : 0
    // Distance from the bottom of the frame to the status row
    const statusBottom = (titleBarPosition === 'bottom' ? titleBarRoom : 0) + 6

    // While the toolbar is open the window grows below the teleprompter, so
    // the toolbar and its panels never cover the text or get cut off. When it
    // cannot grow (maximized) the toolbar sits over the bottom of the text
    // instead, which then makes room for it.
    const {
        expansion,
        ready: toolbarReady,
        resizeFrame,
        dragBottom,
    } = useWindowExpansion(toolbarVisible, settings.clickThrough)
    useWindowPlacement(toolbarVisible || expansion !== null)
    usePassThroughGaps(expansion !== null && (toolbarVisible || !KEEPS_ROOM))
    const toolbarPlacement: React.CSSProperties = expansion
        ? { left: expansion.frame.width / 2, top: expansion.frame.height + (BAR_ROOM - 40) / 2 }
        : { left: '50%', bottom: statusBottom + 30 }
    const bottomInset = toolbarVisible && toolbarReady && !expansion ? BAR_ROOM : 0

    return (
        <I18nProvider language={settings.uiLanguage}>
            <div
                // Layout only: clicks on it go through to the apps behind
                data-pass-through
                className="font-sans"
                style={{ height: '100vh', overflow: 'hidden' }}>
                <Frame
                    expansion={expansion}
                    background={bgColor}
                    opacity={colors.opacity}
                    // Painted from the backdrop instead, when it is seen
                    outline={colors.seen ? 'transparent' : displayTextColor}
                    glass={colors.glass}
                    glassShown={colors.glassShown}
                    onBottomEdge={dragBottom}>
                    {titleBarVisible && (
                        <TitleBar
                            ref={titleBarRef}
                            position={titleBarPosition}
                            onPositionChange={settings.setTitleBarPosition}
                        />
                    )}

                    <ToolbarToggle
                        open={toolbarVisible}
                        onToggle={() => setToolbarVisible((v) => !v)}
                        bottom={statusBottom - 2}
                    />

                    <Canvas
                        cards={script.cards}
                        currentCard={currentCard}
                        currentWordIndex={currentWordIndex}
                        heard={script.heard}
                        // The clicked word becomes the next one to read
                        onContinueFrom={(index) => script.jumpTo(index - 1)}
                        onEditAt={editAt}
                        isListening={isSpeechActive}
                        editCaret={editCaret}
                        content={content}
                        isEditing={isEditing}
                        onContentChange={script.setContent}
                        onEditStart={() => editAt(null)}
                        onEditEnd={() => setIsEditing(false)}
                        fontSize={settings.fontSize}
                        textColor={displayTextColor}
                        seen={colors.seen}
                        readingLine={settings.readingLine}
                        scrolling={settings.scrolling}
                        classic={classic}
                        typography={settings.typography}
                        titleBarHeight={titleBarRoom}
                        bottomInset={bottomInset}
                        titleBarPosition={titleBarPosition}
                    />

                    <ModelDownloadCard
                        language={LANGUAGES.find((l) => l.value === language)?.name ?? language}
                        downloading={speechModel.downloading}
                        failed={speechModel.failed}
                        received={speechModel.received}
                        total={speechModel.total}
                        onRetry={() => speechModel.download()}
                    />

                    <UpdateBanner
                        // Out of the way while the toolbar is open; Settings can install too
                        visible={updater.showBanner && !toolbarVisible}
                        top={toolbarTopOffset + 8}
                        version={updater.newVersion}
                        downloading={updater.status === 'downloading'}
                        progress={updater.progress}
                        onInstall={updater.install}
                        onDismiss={updater.dismiss}
                    />

                    {!isEditing && (
                        <StatusBar
                            bottom={statusBottom}
                            cardCount={script.cards.length}
                            currentCard={currentCard}
                            onPreviousCard={() => script.goToCard(currentCard - 1)}
                            onNextCard={() => script.goToCard(currentCard + 1)}
                            sessionActive={isSpeechActive}
                            targetMinutes={classicMode ? 0 : settings.targetMinutes}
                            {...pace}
                            clickThrough={settings.clickThrough}
                            heard={isSpeechActive && !isPaused ? heardText : ''}
                            listening={isRecognizing && !isPaused}
                            error={error ? (t.errors[error] ?? error) : null}
                            countdown={countdown}
                            classicMinutes={classicMode ? minutes : null}
                            onSpeed={changeSpeed}
                        />
                    )}
                </Frame>

                <OpenTowardsContext.Provider value={expansion ? 'down' : 'up'}>
                    <Toolbar
                        // Shown once the window has made room, so it does not
                        // flash over the text first
                        visible={toolbarVisible && toolbarReady}
                        isAdjusting={isAdjusting}
                        placement={toolbarPlacement}
                        session={session}
                        isRecognizing={isRecognizing}
                        isDownloadingModel={speechModel.downloading}
                        content={content}
                        isEditing={isEditing}
                        settings={settings}
                        microphones={speech.microphones}
                        activeMic={activeMic}
                        onRefreshMicrophones={speech.refreshMicrophones}
                        onToggleListen={handleToggleListen}
                        onPasteText={actions.paste}
                        onImport={actions.importFile}
                        library={actions.library}
                        onNewScript={actions.newScript}
                        onOpenScript={actions.openScript}
                        onClear={actions.clear}
                        onToggleEdit={() => (isEditing ? setIsEditing(false) : editAt(null))}
                        onShowTutorial={tour.show}
                        appearance={
                            <AppearancePanel
                                settings={settings}
                                onAdjustStart={startAdjusting}
                            />
                        }
                        settingsPanel={
                            <SettingsPanel
                                settings={settings}
                                updater={updater}
                                failedShortcuts={failedShortcuts}
                                onRecordingShortcut={setRecordingShortcut}
                                onUiLanguageChange={(val) => {
                                    // Swap the welcome script along with the language, unless it was edited
                                    if (
                                        UI_LANGUAGES.some(
                                            (l) => l.messages.sampleScript === content,
                                        )
                                    )
                                        actions.load(getMessages(val).sampleScript, false)
                                    settings.setUiLanguage(val)
                                }}
                                // The window gives up (or takes back) just the title bar's
                                // height, so the text stays where it is on screen
                                onToggleTitleBar={() => {
                                    const delta = titleBarVisible
                                        ? -TITLE_BAR_HEIGHT
                                        : TITLE_BAR_HEIGHT
                                    resizeFrame(delta, titleBarPosition).catch((e) =>
                                        console.error(e),
                                    )
                                    settings.setTitleBarVisible((v) => !v)
                                }}
                                onShowTutorial={tour.show}
                                onReset={() => {
                                    clearPersistentState()
                                    window.location.reload()
                                }}
                            />
                        }
                    />
                </OpenTowardsContext.Provider>
            </div>
        </I18nProvider>
    )
}

export default App
