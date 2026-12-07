import { useState, useEffect, useRef } from 'react'
import { emit, listen } from '@tauri-apps/api/event'
import { getCurrentWindow } from '@tauri-apps/api/window'
import {
    SETTING_CHANGED,
    appliesHere,
    inApp,
    toShare,
    type SettingChange,
} from '../lib/settingSync'

const PREFIX = 'vocal-teleprompter:'

export function loadPersistent<T>(key: string, fallback: T): T {
    try {
        const raw = localStorage.getItem(PREFIX + key)
        return raw === null ? fallback : (JSON.parse(raw) as T)
    } catch {
        return fallback
    }
}

export function savePersistent<T>(key: string, value: T) {
    try {
        localStorage.setItem(PREFIX + key, JSON.stringify(value))
    } catch {
        // Storage full or unavailable: keep working with in-memory state
    }
}

// Forget every saved setting (the caller reloads to apply the defaults)
export function clearPersistentState() {
    try {
        Object.keys(localStorage)
            .filter((k) => k.startsWith(PREFIX))
            .forEach((k) => localStorage.removeItem(k))
    } catch {
        // Nothing saved to clear
    }
}

// useState kept the same in every window of the app (see settingSync)
export function useSharedState<T>(key: string, initial: T | (() => T)) {
    const [value, setValue] = useState<T>(initial)
    const lastShared = useRef<string | null>(null)
    if (lastShared.current === null) lastShared.current = JSON.stringify(value) ?? 'null'

    useEffect(() => {
        const json = toShare(lastShared.current ?? '', value)
        if (json === null || !inApp()) return
        lastShared.current = json
        const change: SettingChange = { key, value, from: getCurrentWindow().label }
        emit(SETTING_CHANGED, change).catch((e) => console.error(e))
    }, [key, value])

    useEffect(() => {
        if (!inApp()) return
        const here = getCurrentWindow().label
        const unlisten = listen<SettingChange>(SETTING_CHANGED, ({ payload }) => {
            if (!appliesHere(payload, key, here)) return
            lastShared.current = JSON.stringify(payload.value) ?? 'null'
            setValue(payload.value as T)
        })
        return () => {
            unlisten.then((off) => off())
        }
    }, [key])

    return [value, setValue] as const
}

// useState that survives restarts by mirroring the value into localStorage,
// and is the same in every window
export function usePersistentState<T>(key: string, fallback: T) {
    const [value, setValue] = useSharedState<T>(key, () => loadPersistent(key, fallback))

    useEffect(() => savePersistent(key, value), [key, value])

    return [value, setValue] as const
}
