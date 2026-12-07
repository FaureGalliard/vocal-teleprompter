import { useState } from 'react'

// While a slider in the appearance panel is held, so the toolbar can step
// out of the way and the change shows on the whole prompter
export function useAdjusting() {
    const [isAdjusting, setIsAdjusting] = useState(false)
    const startAdjusting = () => {
        setIsAdjusting(true)
        const onUp = () => {
            setIsAdjusting(false)
            window.removeEventListener('mouseup', onUp)
            window.removeEventListener('touchend', onUp)
        }
        window.addEventListener('mouseup', onUp)
        window.addEventListener('touchend', onUp)
    }
    return { isAdjusting, startAdjusting }
}
