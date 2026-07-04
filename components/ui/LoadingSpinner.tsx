import { cn } from '@/lib/utils'

interface Props {
    className?: string
    size?: 'sm' | 'md' | 'lg'
}

export default function LoadingSpinner({ className, size = 'md' }: Props) {
    const sizes = { sm: 'h-4 w-4', md: 'h-8 w-8', lg: 'h-12 w-12' }
    return (
        <div
            role="status"
            aria-label="Carregando"
            className={cn(
                'animate-spin rounded-full border-2 border-sage/30 border-t-sage',
                sizes[size],
                className
            )}
        />
    )
}

export function PageLoading() {
    return (
        <div className="flex flex-1 items-center justify-center min-h-[300px]">
            <LoadingSpinner size="lg" />
        </div>
    )
}
