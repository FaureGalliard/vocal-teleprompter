import type { ReactNode } from 'react'
import { BarTooltip } from './Popover'

export const ICON = 14

export const iconBtn = 'flex items-center justify-center w-8 h-8 rounded-full transition-colors'
// Round at rest, a pill with its name once hovered
const expandingBtn =
    'flex items-center justify-center min-w-8 h-8 px-[9px] rounded-full transition-colors'
export const primary = 'bg-[#445ade] text-white hover:bg-[#3448c5]'
export const ghost = 'bg-white/10 text-white hover:bg-white/20'

// Round toolbar button with its name shown on hover: in a tooltip, or,
// when it `expands`, inside the button itself, which widens to make room
export default function BarButton({
    label,
    onClick,
    className,
    disabled,
    children,
    tour,
    expands,
}: {
    label: string
    onClick: () => void
    className: string
    disabled?: boolean
    children: ReactNode
    tour?: string
    expands?: boolean
}) {
    return (
        <div
            className="relative group"
            data-tour={tour}>
            <button
                onClick={onClick}
                disabled={disabled}
                aria-label={label}
                className={`${expands ? expandingBtn : iconBtn} ${className} disabled:opacity-30 disabled:cursor-not-allowed`}>
                {children}
                {expands && (
                    <span className="max-w-0 overflow-hidden whitespace-nowrap text-ui font-semibold opacity-0 transition-all duration-200 group-hover:max-w-[12em] group-hover:opacity-100 group-hover:ml-1.5">
                        {label}
                    </span>
                )}
            </button>
            {!expands && <BarTooltip label={label} />}
        </div>
    )
}
