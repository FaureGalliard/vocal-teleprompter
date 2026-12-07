import { useState } from 'react'
import { EyeOff, Globe, GraduationCap, MousePointerClick, PanelTop, RotateCcw } from 'lucide-react'
import { useT, UI_LANGUAGES } from '../i18n'
import type { GlobalAction } from '../hooks/useGlobalShortcuts'
import type { Settings } from '../hooks/useSettings'
import type { useUpdater } from '../hooks/useUpdater'
import { displayShortcut } from '../lib/shortcuts'
import AiConnectorSection from './AiConnectorSection'
import AppearanceSettings from './AppearanceSettings'
import ScriptsPage from './ScriptsPage'
import ReadingSettings from './ReadingSettings'
import { Row, selectClass } from './SettingsRows'
import ShortcutsSection from './ShortcutsSection'
import Switch from './Switch'
import UpdatesSection from './UpdatesSection'

export const PAGES = [
    'general',
    'appearance',
    'reading',
    'scripts',
    'window',
    'shortcuts',
    'assistants',
    'updates',
] as const
export type Page = (typeof PAGES)[number]

interface PageProps {
    page: Page
    settings: Settings
    updater: ReturnType<typeof useUpdater>
    failedShortcuts: GlobalAction[]
    onRecordingShortcut: (recording: boolean) => void
    onShowTutorial: () => void
    onReset: () => void
}

// The rows of one page of the settings window
export default function SettingsPage({
    page,
    settings,
    updater,
    failedShortcuts,
    onRecordingShortcut,
    onShowTutorial,
    onReset,
}: PageProps) {
    switch (page) {
        case 'general':
            return (
                <General
                    settings={settings}
                    onShowTutorial={onShowTutorial}
                    onReset={onReset}
                />
            )
        case 'appearance':
            return <AppearanceSettings settings={settings} />
        case 'scripts':
            return <ScriptsPage language={settings.uiLanguage} />
        case 'reading':
            return <ReadingSettings settings={settings} />
        case 'window':
            return <WindowPage settings={settings} />
        case 'shortcuts':
            return (
                <ShortcutsSection
                    enabled={settings.shortcutsEnabled}
                    bindings={settings.shortcutBindings}
                    failed={failedShortcuts}
                    onToggleEnabled={() => settings.setShortcutsEnabled((v) => !v)}
                    onChange={settings.setShortcut}
                    onReset={settings.resetShortcuts}
                    onRecordingChange={onRecordingShortcut}
                />
            )
        case 'assistants':
            return (
                <AiConnectorSection
                    enabled={settings.aiConnectorEnabled}
                    onToggleEnabled={() => settings.setAiConnectorEnabled((v) => !v)}
                />
            )
        case 'updates':
            return (
                <UpdatesSection
                    autoUpdate={settings.autoUpdate}
                    onToggleAutoUpdate={() => settings.setAutoUpdate((v) => !v)}
                    updater={updater}
                />
            )
    }
}

const linkButton = 'flex items-center gap-2 text-ui transition-colors'

function General({
    settings,
    onShowTutorial,
    onReset,
}: {
    settings: Settings
    onShowTutorial: () => void
    onReset: () => void
}) {
    const t = useT()
    const [confirmReset, setConfirmReset] = useState(false)
    return (
        <>
            <Row
                icon={<Globe size={14} />}
                label={t.settings.interfaceLanguage}>
                <select
                    value={settings.uiLanguage}
                    onChange={(e) => settings.setUiLanguage(e.target.value)}
                    className={selectClass}>
                    {UI_LANGUAGES.map((l) => (
                        <option
                            key={l.value}
                            value={l.value}
                            className="bg-[#242424]">
                            {l.name}
                        </option>
                    ))}
                </select>
            </Row>
            <div className="px-4 py-2.5 flex flex-col items-start gap-2.5">
                <button
                    onClick={onShowTutorial}
                    className={`${linkButton} text-white/60 hover:text-white`}>
                    <GraduationCap size={12} />
                    {t.settings.tutorial}
                </button>
                <button
                    onClick={() => (confirmReset ? onReset() : setConfirmReset(true))}
                    className={`${linkButton} ${
                        confirmReset
                            ? 'text-red-400 hover:text-red-300'
                            : 'text-white/60 hover:text-white'
                    }`}>
                    <RotateCcw size={12} />
                    {confirmReset ? t.settings.resetConfirm : t.settings.reset}
                </button>
            </div>
        </>
    )
}

function WindowPage({ settings }: { settings: Settings }) {
    const t = useT()
    return (
        <>
            <Row
                icon={<EyeOff size={14} />}
                label={t.settings.hideFromCapture}
                hint={t.settings.hideFromCaptureHint}>
                <Switch
                    on={settings.hiddenFromCapture}
                    onToggle={() => settings.setHiddenFromCapture((v) => !v)}
                />
            </Row>
            <Row
                icon={<MousePointerClick size={14} />}
                label={t.settings.clickThrough}
                hint={t.settings.clickThroughHint(
                    displayShortcut(settings.shortcutBindings.toggleClickThrough),
                )}>
                <Switch
                    on={settings.clickThrough}
                    onToggle={() => settings.setClickThrough((v) => !v)}
                />
            </Row>
            <Row
                icon={<PanelTop size={14} />}
                label={t.settings.titleBar}>
                <Switch
                    on={settings.titleBarVisible}
                    onToggle={() => settings.setTitleBarVisible((v) => !v)}
                />
            </Row>
        </>
    )
}
