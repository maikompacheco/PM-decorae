'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Plus, Search, CalendarDays } from 'lucide-react'
import { useReservas } from '@/lib/hooks/useReservas'
import { PageLoading } from '@/components/ui/LoadingSpinner'
import EmptyState from '@/components/ui/EmptyState'
import PageHeader from '@/components/ui/PageHeader'
import StatusBadge from '@/components/ui/StatusBadge'
import MoneyDisplay from '@/components/ui/MoneyDisplay'
import { formatarData } from '@/lib/utils/formatters'
import type { StatusReserva } from '@/types'

const TABS: { label: string; value: StatusReserva | 'todas' }[] = [
    { label: 'Todas', value: 'todas' },
    { label: 'Pendentes', value: 'pendente' },
    { label: 'Confirmadas', value: 'confirmada' },
    { label: 'Em Preparação', value: 'em_preparacao' },
    { label: 'Devolvidas', value: 'devolvida' },
]

export default function ReservasPage() {
    const { reservas, loading } = useReservas()
    const [busca, setBusca] = useState('')
    const [tab, setTab] = useState<StatusReserva | 'todas'>('todas')

    if (loading) return <PageLoading />

    const filtradas = reservas.filter(r => {
        const matchBusca = r.nomeCliente.toLowerCase().includes(busca.toLowerCase()) ||
            r.telefoneCliente.includes(busca)
        const matchTab = tab === 'todas' || r.status === tab
        return matchBusca && matchTab
    })

    return (
        <div>
            <PageHeader
                titulo="Reservas"
                descricao={`${reservas.length} reserva${reservas.length !== 1 ? 's' : ''} no total`}
                acoes={
                    <Link href="/reservas/nova"
                        className="flex items-center gap-2 rounded-xl bg-sage px-4 py-2 text-sm font-medium text-white hover:bg-sage-dark transition-colors shadow-sm">
                        <Plus className="h-4 w-4" /> Nova Reserva
                    </Link>
                }
            />

            {/* Busca */}
            <div className="mb-4 relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                    type="text"
                    placeholder="Buscar por cliente..."
                    value={busca}
                    onChange={e => setBusca(e.target.value)}
                    className="w-full rounded-xl border border-quartz bg-white py-2.5 pl-9 pr-4 text-sm text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-sage/40"
                />
            </div>

            {/* Tabs */}
            <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
                {TABS.map(t => (
                    <button
                        key={t.value}
                        onClick={() => setTab(t.value)}
                        className={`shrink-0 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${tab === t.value
                            ? 'border-sage bg-sage/20 text-sage-dark'
                            : 'border-quartz bg-white text-muted hover:bg-cream-dark'
                            }`}
                    >
                        {t.label}
                        <span className="ml-1.5 rounded-full bg-current/10 px-1.5 py-0.5 text-[10px]">
                            {t.value === 'todas'
                                ? reservas.length
                                : reservas.filter(r => r.status === t.value).length
                            }
                        </span>
                    </button>
                ))}
            </div>

            {filtradas.length === 0 ? (
                <EmptyState
                    icon={CalendarDays}
                    titulo="Nenhuma reserva encontrada"
                    descricao="Crie a primeira reserva para começar."
                    acao={<Link href="/reservas/nova" className="rounded-xl bg-sage px-4 py-2 text-sm font-medium text-white hover:bg-sage-dark transition-colors">Nova reserva</Link>}
                />
            ) : (
                <div className="space-y-2">
                    {filtradas.map(r => (
                        <Link key={r.id} href={`/reservas/${r.id}`}
                            className="flex items-center justify-between rounded-2xl border border-quartz/40 bg-white p-3 sm:p-4 hover:shadow-sm transition-shadow">
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                                <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full bg-gold/20 text-gold-dark font-playfair font-bold text-base sm:text-lg">
                                    {r.nomeCliente[0].toUpperCase()}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-medium text-primary text-sm sm:text-base">{r.nomeCliente}</p>
                                    <p className="flex items-center gap-1 text-xs text-muted">
                                        <CalendarDays className="h-3 w-3 shrink-0" />
                                        {formatarData(r.dataEvento)}
                                        {r.localEvento && <span className="truncate hidden sm:inline"> · {r.localEvento}</span>}
                                    </p>
                                </div>
                            </div>
                            <div className="flex flex-col items-end gap-1 shrink-0 ml-2">
                                <StatusBadge status={r.status} />
                                <MoneyDisplay valor={r.totalValor} tamanho="sm" className="text-muted" />
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    )
}
