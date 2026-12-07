import { useT } from '../i18n'
import { barsLit } from '../lib/levelBars'

// How loud the microphone hears the speaker: five bars that light up from
// the left, so a silent or too-quiet microphone shows at a glance
export default function LevelMeter({ level }: { level: number }) {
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
