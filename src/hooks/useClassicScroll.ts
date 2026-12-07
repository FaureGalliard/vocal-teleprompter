import { useEffect, useRef, type RefObject } from 'react'
import { pixelsPerSecond, pixelsPerWord, wordBefore } from '../lib/classic'

// How often the reading position is worked out from the words' places
const POSITION_MS = 150

export interface ClassicScroll {
    // Moving now (not paused, not counting down)
    running: boolean
    // Words per minute
    speed: number
    // The reading line, as a share of the view's height from its top
    line: number
    // The last word that has scrolled past the reading line
    onPosition: (index: number) => void
    // The end of the script reached the reading line
    onEnd: () => void
}

// Where the top of the line being read sits in a view `height` tall: centered
// on the reading line `share` of the way down, or at the very top
const lineTop = (height: number, share: number, lineHeight: number) =>
    share > 0 ? Math.max(0, height * share - lineHeight / 2) : 0

const wordTops = (box: HTMLElement) =>
    Array.from(box.querySelectorAll<HTMLElement>('[data-word]'), (el) => el.offsetTop)

// Classic mode: scrolls the canvas at a steady speed, smoothly, frame by
// frame, and tells which word reached the reading line. A word placed by
// hand (a click, the arrows, the slide buttons) is brought to the line and
// the scroll goes on from there; so does a turn of the mouse wheel.
export function useClassicScroll(
    container: RefObject<HTMLElement | null>,
    classic: ClassicScroll | null,
    currentWordIndex: number,
    lineHeight: number,
) {
    const latest = useRef(classic)
    latest.current = classic
    // The position this hook reported last, so a move from elsewhere tells apart
    const reported = useRef<number | null>(null)

    // A word placed from elsewhere goes to the reading line
    const active = classic !== null
    const line = classic?.line ?? 0
    useEffect(() => {
        const box = container.current
        if (!active) reported.current = null
        if (!active || !box || currentWordIndex === reported.current) return
        reported.current = currentWordIndex
        const next = box.querySelector<HTMLElement>(`[data-word="${currentWordIndex + 1}"]`)
        box.scrollTop = next
            ? Math.max(0, next.offsetTop - lineTop(box.clientHeight, line, lineHeight))
            : currentWordIndex < 0
              ? 0
              : box.scrollHeight
    }, [container, active, currentWordIndex, line, lineHeight])

    const running = classic?.running ?? false
    useEffect(() => {
        const box = container.current
        if (!running || !box) return
        let pos = box.scrollTop
        let set = pos
        let last = performance.now()
        let looked = 0
        let perWord = 0
        let frame = 0

        const look = () => {
            const tops = wordTops(box)
            perWord = pixelsPerWord(tops, lineHeight)
            // A line is read once it is half a line past its place
            const at = lineTop(box.clientHeight, latest.current?.line ?? 0, lineHeight)
            const index = wordBefore(tops, box.scrollTop + at - lineHeight / 2)
            if (index !== reported.current) {
                reported.current = index
                latest.current?.onPosition(index)
            }
        }

        const step = (now: number) => {
            // A long gap (the window hidden, the computer busy) is not made up
            const seconds = Math.min(0.1, (now - last) / 1000)
            last = now
            if (now - looked > POSITION_MS) {
                looked = now
                look()
            }
            // Moved by the wheel or a jump: go on from there
            if (Math.abs(box.scrollTop - set) > 1.5) pos = box.scrollTop
            const end = box.scrollHeight - box.clientHeight
            pos = Math.min(
                end,
                pos + pixelsPerSecond(latest.current?.speed ?? 0, perWord) * seconds,
            )
            box.scrollTop = pos
            set = box.scrollTop
            if (pos >= end && perWord > 0) {
                look()
                latest.current?.onEnd()
                return
            }
            frame = requestAnimationFrame(step)
        }
        look()
        frame = requestAnimationFrame(step)
        return () => cancelAnimationFrame(frame)
    }, [container, running, lineHeight])
}
