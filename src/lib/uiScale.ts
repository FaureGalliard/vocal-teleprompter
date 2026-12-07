// Interface text grows with the screen it is on, so it stays readable from
// a distance on a big monitor: 1 up to a 1080-pixel-tall screen (in the
// screen's own scaled pixels), up to 1.5 on taller ones. The script's text
// keeps the size the user picked.
export const uiScale = (screenHeight: number) =>
    Math.round(Math.min(1.5, Math.max(1, screenHeight / 1080)) * 20) / 20

// Keeps --ui on the page in step with the screen the window is on: moving
// to another monitor changes it, which the window hears as a resize
export function followUiScale() {
    const apply = () =>
        document.documentElement.style.setProperty('--ui', String(uiScale(window.screen.height)))
    apply()
    window.addEventListener('resize', apply)
}
