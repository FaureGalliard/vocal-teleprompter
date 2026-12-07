import { motion } from 'framer-motion'
import {
    ChevronLeft,
    ChevronRight,
    Gauge,
    Mic,
    Minus,
    MousePointerClick,
    Plus,
    Timer,
} from 'lucide-react'
import { useT } from '../i18n'
import { formatDuration, type PaceStatus } from '../hooks/usePace'
import { useMicLevel } from '../hooks/useMicLevel'
import { barsLit } from '../lib/levelBars'
import { CLASSIC_MINUTES } from '../lib/classic'

interface StatusBarProps {
    bottom: number
    cardCount: number
    currentCard: number
    onPreviousCard: () => void
    onNextCard: () => void
    sessionActive: boolean
    elapsedMs: number
    wpm: number | null
    remainingMs: number
    estimatedMs: number
    // Share of the script read so far, 0 to 1
    progress: number
    targetMinutes: number
    status: PaceStatus | null
    clickThrough: boolean
    // What the recognizer heard last, while listening
    heard: string
    // The microphone is open and heard, to show how loud it hears the speaker
    listening: boolean
    error: string | null
    // Seconds left before listening starts
    countdown: number | null
    // Minutes classic mode takes to go through the script, null while
    // following the voice
    classicMinutes: number | null
    onSpeed: (faster: 1 | -1) => void
}

const STATUS_COLOR: Record<PaceStatus, string> = {
    'on-pace': '#4ade80',
    'speed-up': '#facc15',
    'slow-down': '#f87171',
}

const RADIUS = 6
const RING = 2 * Math.PI * RADIUS

const pill =
    'flex items-center gap-1 h-6 px-1 rounded-full bg-[#1a1a1a]/80 text-white/70 text-ui-hint'
const arrow =
    'flex items-center justify-center w-5 h-5 rounded-full hover:bg-white/15 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent transition-colors'

// Small overlay along the bottom edge with presentation info
export default function StatusBar({
    bottom,
    cardCount,
    currentCard,
    onPreviousCard,
    onNextCard,
    sessionActive,
    elapsedMs,
    wpm,
    remainingMs,
    estimatedMs,
    progress,
    targetMinutes,
    status,
    clickThrough,
    heard,
    listening,
    error,
    countdown,
    classicMinutes,
    onSpeed,
}: StatusBarProps) {
    const t = useT()
    const level = useMicLevel(false, listening, null)
    const target = targetMinutes > 0 ? formatDuration(targetMinutes * 60000) : null

    return (
        <>
            {progress > 0 && (
                // How much of the script is behind, along the bottom edge
                <div
                    className="fixed left-3 right-3 z-30 h-[2px] rounded-full bg-white/10 overflow-hidden pointer-events-none"
                    style={{ bottom: Math.max(1, bottom - 4) }}
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(progress * 100)}>
                    <div
                        className="h-full rounded-full bg-[#445ade] transition-[width] duration-300 ease-out"
                        style={{ width: `${progress * 100}%` }}
                    />
                </div>
            )}
            {countdown !== null && (
                // Centered in the row and in full color, so it is noticed
                // without covering the text
                <div
                    className="fixed left-1/2 -translate-x-1/2 z-30 h-6 flex items-center gap-1.5 text-[#7698fe] pointer-events-none"
                    style={{ bottom }}
                    title={t.settings.countdown}>
                    <svg
                        width={14}
                        height={14}
                        className="-rotate-90">
                        <circle
                            cx={7}
                            cy={7}
                            r={RADIUS}
                            fill="none"
                            stroke="currentColor"
                            strokeOpacity={0.25}
                            strokeWidth={2}
                        />
                        <motion.circle
                            key={countdown}
                            cx={7}
                            cy={7}
                            r={RADIUS}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            strokeDasharray={RING}
                            initial={{ strokeDashoffset: 0 }}
                            animate={{ strokeDashoffset: RING }}
                            transition={{ duration: 1, ease: 'linear' }}
                        />
                    </svg>
                    <span className="text-ui-big font-semibold tabular-nums">{countdown}</span>
                </div>
            )}
            <div
                className="fixed left-3 z-30 flex items-center justify-between gap-2 pointer-events-none opacity-70 hover:opacity-100 transition-opacity"
                // Leaves the corner to the toolbar button
                style={{ bottom, right: 44 }}>
                <div className="flex items-center gap-2">
                    {clickThrough && (
                        <div
                            className={`${pill} px-2.5 gap-1.5 text-[#facc15]`}
                            title={t.settings.clickThrough}>
                            <MousePointerClick size={11} />
                            {t.statusBar.clickThroughOn}
                        </div>
                    )}
                    {cardCount > 1 ? (
                        <div className={`${pill} pointer-events-auto`}>
                            <button
                                onClick={onPreviousCard}
                                disabled={currentCard === 0}
                                title={t.cards.previous}
                                className={arrow}>
                                <ChevronLeft size={12} />
                            </button>
                            <span className="px-1 tabular-nums">
                                {t.cards.position(currentCard + 1, cardCount)}
                            </span>
                            <button
                                onClick={onNextCard}
                                disabled={currentCard === cardCount - 1}
                                title={t.cards.next}
                                className={arrow}>
                                <ChevronRight size={12} />
                            </button>
                        </div>
                    ) : (
                        <span />
                    )}
                </div>

                {error && (
                    <div className={`${pill} px-2.5 text-red-300 min-w-0 max-w-[40%]`}>
                        <span className="truncate">{error}</span>
                    </div>
                )}

                {(heard || listening) && !error && (
                    <div
                        className={`${pill} px-2.5 gap-1.5 min-w-0 max-w-[40%]`}
                        title={t.mic.heard}>
                        <Mic
                            size={11}
                            className="flex-shrink-0 text-[#4ade80]"
                        />
                        <LevelMeter level={level} />
                        {/* Last few words only, newest on the right */}
                        <span
                            className="truncate italic"
                            dir="rtl">
                            <bdi>{heard}</bdi>
                        </span>
                    </div>
                )}

                {classicMinutes !== null && (
                    // How long the scroll takes, and so its speed, at hand
                    // while the text scrolls: shorter is faster
                    <div
                        className={`${pill} pointer-events-auto tabular-nums`}
                        title={t.classic.speedHint}>
                        <button
                            onClick={() => onSpeed(1)}
                            disabled={classicMinutes <= CLASSIC_MINUTES.min}
                            title={t.classic.faster}
                            className={arrow}>
                            <Minus size={11} />
                        </button>
                        <Gauge size={11} />
                        <span className="px-0.5 text-white">
                            {formatDuration(classicMinutes * 60000)}
                        </span>
                        {wpm !== null && <span>· {t.pace.wpm(Math.round(wpm))}</span>}
                        <button
                            onClick={() => onSpeed(-1)}
                            disabled={classicMinutes >= CLASSIC_MINUTES.max}
                            title={t.classic.slower}
                            className={arrow}>
                            <Plus size={11} />
                        </button>
                    </div>
                )}

                {estimatedMs > 0 && (
                    <div className={`${pill} px-2.5 gap-1.5 tabular-nums`}>
                        <Timer size={11} />
                        {sessionActive ? (
                            <>
                                <span className="text-white">
                                    {formatDuration(elapsedMs)}
                                    {target && ` / ${target}`}
                                </span>
                                {wpm !== null && classicMinutes === null && (
                                    <span>· {t.pace.wpm(Math.round(wpm))}</span>
                                )}
                                <span>· {t.pace.left(formatDuration(remainingMs))}</span>
                                {status && (
                                    <span
                                        className="flex items-center gap-1"
                                        style={{ color: STATUS_COLOR[status] }}>
                                        · <span className="w-1.5 h-1.5 rounded-full bg-current" />
                                        {t.pace[status]}
                                    </span>
                                )}
                            </>
                        ) : (
                            <span>
                                {t.pace.estimate(formatDuration(estimatedMs))}
                                {target && ` · ${t.pace.target(target)}`}
                            </span>
                        )}
                    </div>
                )}
            </div>
        </>
    )
}

// How loud the microphone hears the speaker: five bars that light up from
// the left, so a silent or too-quiet microphone shows at a glance
function LevelMeter({ level }: { level: number }) {
    const t = useT()
    const lit = barsLit(level, 5)
    return (
        <span
            className="flex flex-shrink-0 items-end gap-[2px] h-3"
            role="meter"
            aria-label={t.mic.level}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(level * 100)}>
            {[0, 1, 2, 3, 4].map((i) => (
                <span
                    key={i}
                    className="w-[3px] rounded-full transition-colors duration-75"
                    style={{
                        height: `${40 + i * 15}%`,
                        backgroundColor: i < lit ? '#4ade80' : 'rgb(255 255 255 / 0.2)',
                    }}
                />
            ))}
        </span>
    )
}
