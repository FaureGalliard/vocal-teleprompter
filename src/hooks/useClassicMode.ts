import { CLASSIC_SPEED, clampSpeed } from '../lib/classic'
import type { ClassicScroll } from './useClassicScroll'
import type { useListeningSession } from './useListeningSession'
import type { useScript } from './useScript'
import type { Settings } from './useSettings'

// Classic mode: the text scrolls on its own at the speed set, from the
// reading line (or the top of the text) on, and pauses at the end. The
// listening session starts, pauses and stops it, as it does the voice.
export function useClassicMode(
    settings: Settings,
    session: ReturnType<typeof useListeningSession>,
    script: ReturnType<typeof useScript>,
) {
    const classicMode = settings.readingMode === 'classic'
    const classic: ClassicScroll | null = classicMode
        ? {
              running: session.isSpeechActive && !session.isPaused,
              speed: settings.classicSpeed,
              line: settings.scrolling.mode === 'fixed' ? settings.scrolling.anchor : 0,
              onPosition: script.jumpTo,
              onEnd: () => session.setIsPaused(true),
          }
        : null
    const changeSpeed = (faster: 1 | -1) =>
        settings.setClassicSpeed((v) => clampSpeed(v + faster * CLASSIC_SPEED.step))
    return { classicMode, classic, changeSpeed }
}
