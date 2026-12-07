import { invoke } from '@tauri-apps/api/core'
import { Settings as SettingsIcon } from 'lucide-react'
import { useT } from '../i18n'
import BarButton, { ICON, ghost } from './BarButton'

// Opens the settings window, or brings it to the front
export default function SettingsButton({ hidden }: { hidden: boolean }) {
    const t = useT()
    return (
        <BarButton
            tour="settings"
            label={t.settings.title}
            onClick={() =>
                invoke('open_settings', { title: t.settings.title, hidden }).catch((e) =>
                    console.error(e),
                )
            }
            className={ghost}>
            <SettingsIcon size={ICON} />
        </BarButton>
    )
}
