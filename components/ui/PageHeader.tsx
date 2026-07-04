import WatercolorBackground from '@/components/layout/WatercolorBackground'

interface Props {
    titulo: string
    descricao?: string
    acoes?: React.ReactNode
}

export default function PageHeader({ titulo, descricao, acoes }: Props) {
    return (
        <div className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-cream to-rose/20 px-6 py-6">
            <WatercolorBackground />
            <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="font-playfair text-2xl font-semibold text-primary">{titulo}</h1>
                    {descricao && <p className="mt-0.5 text-sm text-muted">{descricao}</p>}
                </div>
                {acoes && <div className="flex gap-2">{acoes}</div>}
            </div>
        </div>
    )
}
