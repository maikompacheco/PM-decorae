import { formatarMoeda } from '@/lib/utils/formatters'
import { cn } from '@/lib/utils'

interface Props {
    valor: number
    className?: string
    tamanho?: 'sm' | 'md' | 'lg'
}

export default function MoneyDisplay({ valor, className, tamanho = 'md' }: Props) {
    const tamanhos = { sm: 'text-sm', md: 'text-base', lg: 'text-xl font-semibold' }
    return (
        <span className={cn('font-medium tabular-nums', tamanhos[tamanho], className)}>
            {formatarMoeda(valor)}
        </span>
    )
}
