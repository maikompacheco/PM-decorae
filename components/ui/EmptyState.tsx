import { type LucideIcon } from 'lucide-react'

interface Props {
    icon: LucideIcon
    titulo: string
    descricao: string
    acao?: React.ReactNode
}

export default function EmptyState({ icon: Icon, titulo, descricao, acao }: Props) {
    return (
        <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 rounded-full bg-rose/20 p-4">
                <Icon className="h-8 w-8 text-rose-dark" />
            </div>
            <h3 className="font-playfair text-lg font-semibold text-primary">{titulo}</h3>
            <p className="mt-1 max-w-xs text-sm text-muted">{descricao}</p>
            {acao && <div className="mt-6">{acao}</div>}
        </div>
    )
}
