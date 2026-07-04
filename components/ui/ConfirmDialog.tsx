'use client'

import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
    titulo: string
    descricao: string
    labelConfirmar?: string
    labelCancelar?: string
    variante?: 'danger' | 'warning'
    onConfirmar: () => Promise<void> | void
    children: (abrir: () => void) => React.ReactNode
}

export default function ConfirmDialog({
    titulo,
    descricao,
    labelConfirmar = 'Confirmar',
    labelCancelar = 'Cancelar',
    variante = 'danger',
    onConfirmar,
    children,
}: Props) {
    const [aberto, setAberto] = useState(false)
    const [loading, setLoading] = useState(false)

    async function handleConfirmar() {
        setLoading(true)
        try {
            await onConfirmar()
        } finally {
            setLoading(false)
            setAberto(false)
        }
    }

    return (
        <>
            {children(() => setAberto(true))}

            {aberto && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                        onClick={() => !loading && setAberto(false)}
                    />
                    <div className="relative w-full max-w-sm rounded-2xl bg-cream p-6 shadow-xl animate-fade-in">
                        <div className="flex items-start gap-3">
                            <div className={cn(
                                'rounded-full p-2',
                                variante === 'danger' ? 'bg-red-100' : 'bg-gold/30'
                            )}>
                                <AlertTriangle className={cn(
                                    'h-5 w-5',
                                    variante === 'danger' ? 'text-red-600' : 'text-gold-dark'
                                )} />
                            </div>
                            <div>
                                <h3 className="font-playfair font-semibold text-primary">{titulo}</h3>
                                <p className="mt-1 text-sm text-muted">{descricao}</p>
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end gap-2">
                            <button
                                onClick={() => setAberto(false)}
                                disabled={loading}
                                className="rounded-xl border border-quartz px-4 py-2 text-sm font-medium text-muted hover:bg-cream-dark transition-colors disabled:opacity-50"
                            >
                                {labelCancelar}
                            </button>
                            <button
                                onClick={handleConfirmar}
                                disabled={loading}
                                className={cn(
                                    'rounded-xl px-4 py-2 text-sm font-medium text-white transition-colors disabled:opacity-50',
                                    variante === 'danger'
                                        ? 'bg-red-500 hover:bg-red-600'
                                        : 'bg-gold-dark hover:bg-gold-dark/80'
                                )}
                            >
                                {loading ? 'Aguarde...' : labelConfirmar}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
