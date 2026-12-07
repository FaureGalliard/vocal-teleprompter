import { useState } from 'react'
import { emit } from '@tauri-apps/api/event'
import { Check, FilePlus, Search, Trash2 } from 'lucide-react'
import { useT } from '../i18n'
import { usePersistentState } from '../hooks/usePersistentState'
import { byRecent, findScripts, scriptTitle, wordCount, type SavedScript } from '../lib/library'
import { LIBRARY_NEW, LIBRARY_OPEN, LIBRARY_REMOVE } from '../lib/settingSync'

const send = (event: string, id?: string) =>
    emit(event, id ? { id } : undefined).catch((e) => console.error(e))

// Every saved script, searchable, with room to read where each one begins.
// The library itself lives in the prompter window, which does the opening
// and deleting (see useSettingsBridge).
export default function ScriptsPage({ language }: { language: string }) {
    const t = useT()
    const [scripts] = usePersistentState<SavedScript[]>('scripts', [])
    const [currentId] = usePersistentState<string | null>('currentScript', null)
    const [query, setQuery] = useState('')
    const [confirming, setConfirming] = useState<string | null>(null)
    const found = findScripts(byRecent(scripts), query)
    const date = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short' })

    return (
        <div className="flex flex-col">
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5">
                <label className="flex-1 flex items-center gap-2 h-8 px-2.5 rounded-md bg-white/10 focus-within:ring-1 focus-within:ring-[#445ade]">
                    <Search
                        size={14}
                        className="text-white/40 flex-shrink-0"
                    />
                    <input
                        autoFocus
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={t.library.search}
                        className="flex-1 min-w-0 bg-transparent text-ui text-white placeholder:text-white/30 outline-none"
                    />
                </label>
                <button
                    onClick={() => send(LIBRARY_NEW)}
                    className="flex items-center gap-1.5 h-8 px-3 rounded-md bg-[#445ade] hover:bg-[#3448c5] text-ui text-white transition-colors">
                    <FilePlus size={14} />
                    {t.toolbar.newScript}
                </button>
            </div>

            {found.length === 0 && (
                <div className="px-4 py-6 text-center text-ui text-white/40">
                    {query ? t.library.noMatches : t.library.empty}
                </div>
            )}

            {found.map((saved) => {
                const current = saved.id === currentId
                const title = scriptTitle(saved.text)
                return (
                    <div
                        key={saved.id}
                        className="group flex items-start gap-3 px-4 py-2.5 border-b border-white/5 last:border-b-0 hover:bg-white/[0.03]">
                        <button
                            onClick={() => send(LIBRARY_OPEN, saved.id)}
                            title={t.library.open}
                            className="flex-1 min-w-0 text-left">
                            <div className="flex items-center gap-2">
                                <span
                                    className={`truncate text-ui font-medium ${title ? 'text-white' : 'italic text-white/40'}`}>
                                    {title ?? t.toolbar.untitled}
                                </span>
                                {current && (
                                    <span className="flex items-center gap-1 flex-shrink-0 text-ui-hint text-[#7698fe]">
                                        <Check size={11} />
                                        {t.library.onScreen}
                                    </span>
                                )}
                            </div>
                            <div className="text-ui-hint text-white/40 line-clamp-2 leading-snug mt-0.5">
                                {saved.text.replace(/\s+/g, ' ').trim().slice(0, 220)}
                            </div>
                            <div className="text-ui-hint text-white/30 mt-0.5">
                                {date.format(saved.updatedAt)} ·{' '}
                                {t.library.words(wordCount(saved.text))}
                            </div>
                        </button>
                        <button
                            onClick={() => {
                                if (confirming !== saved.id) return setConfirming(saved.id)
                                setConfirming(null)
                                send(LIBRARY_REMOVE, saved.id)
                            }}
                            onMouseLeave={() => confirming === saved.id && setConfirming(null)}
                            title={t.toolbar.deleteScript}
                            className={`flex items-center gap-1 flex-shrink-0 h-7 px-2 rounded-md text-ui-hint transition-colors ${
                                confirming === saved.id
                                    ? 'bg-red-500/80 text-white'
                                    : 'text-white/40 opacity-0 group-hover:opacity-100 hover:bg-red-500/80 hover:text-white'
                            }`}>
                            <Trash2 size={12} />
                            {confirming === saved.id && t.library.confirmDelete}
                        </button>
                    </div>
                )
            })}
        </div>
    )
}
