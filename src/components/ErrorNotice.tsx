import { useEffect, useState } from 'react'
import { AlertCircle, X } from 'lucide-react'
import { useT } from '../i18n'
import { describeError } from '../lib/describeError'

// What went wrong, in full and in plain words, above the bottom row: what
// happened, what to do, and the system's own message when the app has no
// words of its own for it. Closed by hand; a new error opens it again.
export default function ErrorNotice({ error, bottom }: { error: string; bottom: number }) {
    const t = useT()
    const [closed, setClosed] = useState<string | null>(null)
    useEffect(() => setClosed(null), [error])
    if (closed === error) return null
    const { message, detail } = describeError(error, t.errors, t.errorNotice.general)
    return (
        <div
            role="alert"
            className="fixed left-3 right-11 z-40 flex items-start gap-2 px-3 py-2 rounded-xl bg-[#2a1414]/95 border border-red-400/30 text-white shadow-lg"
            style={{ bottom }}>
            <AlertCircle
                size={14}
                className="flex-shrink-0 mt-0.5 text-red-300"
            />
            <div className="flex-1 min-w-0">
                <div className="text-ui font-semibold text-red-200">{t.errorNotice.title}</div>
                <div className="text-ui-hint text-white/80">{message}</div>
                {detail && (
                    <div className="text-ui-hint text-white/45 break-words">
                        {t.errorNotice.details}: {detail}
                    </div>
                )}
            </div>
            <button
                onClick={() => setClosed(error)}
                aria-label={t.errorNotice.close}
                title={t.errorNotice.close}
                className="flex-shrink-0 w-5 h-5 flex items-center justify-center rounded-full text-white/50 hover:text-white hover:bg-white/15">
                <X size={12} />
            </button>
        </div>
    )
}
