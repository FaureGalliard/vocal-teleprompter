import { Settings as SettingsIcon } from 'lucide-react'
import { useT } from '../i18n'
import { openSettings } from '../lib/openSettings'
import BarButton, { ICON, ghost } from './BarButton'

// Opens the settings window, or brings it to the front
export default function SettingsButton({ hidden }: { hidden: boolean }) {
    const t = useT()
    return (
        <BarButton
            tour="settings"
            label={t.settings.title}
            onClick={() => openSettings(t.settings.title, hidden)}
            className={ghost}>
            <SettingsIcon size={ICON} />
        </BarButton>
    )
}
