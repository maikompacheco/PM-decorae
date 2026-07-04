import { cn } from '@/lib/utils'
import { STATUS_LABELS, STATUS_COLORS, type StatusReserva } from '@/types'

interface Props {
    status: StatusReserva
    className?: string
}

export default function StatusBadge({ status, className }: Props) {
    return (
        <span
            className={cn(
                'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
                STATUS_COLORS[status],
                className
            )}
        >
            {STATUS_LABELS[status]}
        </span>
    )
}
