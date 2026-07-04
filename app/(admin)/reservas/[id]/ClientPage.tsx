'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Phone, MapPin, FileText, ChevronRight } from 'lucide-react'
import { toast } from 'sonner'
import { useReservas } from '@/lib/hooks/useReservas'
import { useConfig } from '@/lib/hooks/useConfig'
import { PageLoading } from '@/components/ui/LoadingSpinner'
import StatusBadge from '@/components/ui/StatusBadge'
import MoneyDisplay from '@/components/ui/MoneyDisplay'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import PageHeader from '@/components/ui/PageHeader'
import { formatarData, formatarTelefone, linkWhatsApp } from '@/lib/utils/formatters'
import { STATUS_LABELS, STATUS_WORKFLOW } from '@/types'
import type { Reserva, StatusReserva } from '@/types'
import { gerarPDFReserva } from '@/lib/utils/pdf'

function resolverIdReal(paramId: string | undefined): string {
    if (paramId && paramId !== '_') return paramId
    if (typeof window !== 'undefined') {
        const partes = window.location.pathname.replace(/\/$/, '').split('/')
        const idx = partes.lastIndexOf('reservas')
        if (idx >= 0 && idx + 1 < partes.length) {
            const candidato = partes[idx + 1]
            if (candidato && candidato !== '_') return candidato
        }
    }
    return ''
}

export default function DetalheReservaPage() {
    const params = useParams<{ id: string }>()
    const router = useRouter()
    const { obterReserva, atualizarStatus, deletarReserva } = useReservas()
    const { config } = useConfig()
    const [reservaId, setReservaId] = useState('')
    const [reserva, setReserva] = useState<Reserva | null>(null)
    const [carregando, setCarregando] = useState(true)
    const [atualizando, setAtualizando] = useState(false)

    useEffect(() => {
        const id = resolverIdReal(params?.id)
        if (id) setReservaId(id)
        else setCarregando(false)
    }, [params?.id])

    useEffect(() => {
        if (!reservaId) return
        setCarregando(true)
        obterReserva(reservaId)
            .then(r => { setReserva(r); setCarregando(false) })
            .catch(() => setCarregando(false))
    }, [reservaId])

    if (carregando) return <PageLoading />
    if (!reserva) return (
        <div className="flex flex-col items-center py-16 text-center">
            <p className="font-playfair text-lg text-primary mb-2">Reserva não encontrada</p>
            <p className="text-sm text-muted mb-4">Esta reserva pode ter sido removida.</p>
            <button onClick={() => router.push('/reservas')}
                className="rounded-xl bg-sage px-4 py-2 text-sm font-medium text-white hover:bg-sage-dark transition-colors">
                Voltar para Reservas
            </button>
        </div>
    )

    const proximosStatus = STATUS_WORKFLOW[reserva.status]

    async function mudarStatus(novoStatus: StatusReserva) {
        setAtualizando(true)
        try {
            await atualizarStatus(reservaId, novoStatus)
            setReserva(prev => prev ? { ...prev, status: novoStatus } : prev)
            toast.success(`Status atualizado para "${STATUS_LABELS[novoStatus]}"`)
        } catch {
            toast.error('Erro ao atualizar status.')
        } finally {
            setAtualizando(false)
        }
    }

    async function handleGerarPDF() {
        if (!reserva) return
        try {
            await gerarPDFReserva(reserva, config)
            toast.success('PDF gerado!')
        } catch {
            toast.error('Erro ao gerar PDF.')
        }
    }

    const mensagemWpp = `Olá, ${reserva.nomeCliente.split(' ')[0]}! 🌸\n\nSua reserva Decoraê está *${STATUS_LABELS[reserva.status]}*.\n\nEvento: ${formatarData(reserva.dataEvento)}\nTotal: ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(reserva.totalValor)}\n\nQualquer dúvida, estou aqui! 💐`

    return (
        <div>
            <PageHeader
                titulo={`Reserva — ${reserva.nomeCliente}`}
                descricao={`Evento em ${formatarData(reserva.dataEvento)}`}
                acoes={
                    <Link href="/reservas" className="flex items-center gap-2 rounded-xl border border-quartz px-3 py-2 text-sm text-muted hover:bg-cream-dark transition-colors">
                        <ArrowLeft className="h-4 w-4" /> Voltar
                    </Link>
                }
            />

            <div className="grid gap-4 lg:grid-cols-3">
                <div className="lg:col-span-2 space-y-4">
                    <div className="rounded-2xl border border-quartz/40 bg-white p-5">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="font-playfair font-semibold text-primary">Status</h2>
                            <StatusBadge status={reserva.status} />
                        </div>
                        {proximosStatus.length > 0 && (
                            <div>
                                <p className="mb-2 text-xs text-muted">Avançar para:</p>
                                <div className="flex flex-wrap gap-2">
                                    {proximosStatus.map(s => (
                                        <button key={s} onClick={() => mudarStatus(s)} disabled={atualizando}
                                            className="flex items-center gap-1.5 rounded-xl border border-sage/40 bg-sage/10 px-3 py-2 text-xs font-medium text-sage-dark hover:bg-sage/20 transition-colors disabled:opacity-50">
                                            <ChevronRight className="h-3 w-3" />
                                            {STATUS_LABELS[s]}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="rounded-2xl border border-quartz/40 bg-white p-5">
                        <h2 className="mb-4 font-playfair font-semibold text-primary">Datas</h2>
                        <div className="grid grid-cols-3 gap-4 text-center">
                            {[
                                { label: 'Retirada', data: reserva.dataRetirada },
                                { label: 'Evento', data: reserva.dataEvento },
                                { label: 'Devolução', data: reserva.dataDevolucao },
                            ].map(({ label, data }) => (
                                <div key={label} className="rounded-xl bg-cream p-3">
                                    <p className="text-xs text-muted">{label}</p>
                                    <p className="font-medium text-primary">{formatarData(data)}</p>
                                </div>
                            ))}
                        </div>
                        {reserva.localEvento && (
                            <div className="mt-3 flex items-center gap-2 text-sm text-muted">
                                <MapPin className="h-4 w-4 shrink-0" /> {reserva.localEvento}
                            </div>
                        )}
                    </div>

                    <div className="rounded-2xl border border-quartz/40 bg-white p-5">
                        <h2 className="mb-4 font-playfair font-semibold text-primary">Itens da Reserva</h2>
                        <ul className="space-y-2">
                            {reserva.itens.map(item => (
                                <li key={item.itemId} className="flex items-center justify-between rounded-xl bg-cream p-3">
                                    <div>
                                        <p className="text-sm font-medium text-primary">{item.nomeItem}</p>
                                        <p className="text-xs text-muted">{item.quantidade} × <MoneyDisplay valor={item.precoUnitario} tamanho="sm" className="text-muted" /></p>
                                    </div>
                                    <MoneyDisplay valor={item.quantidade * item.precoUnitario} tamanho="sm" />
                                </li>
                            ))}
                        </ul>
                    </div>

                    {reserva.observacoes && (
                        <div className="rounded-2xl border border-quartz/40 bg-white p-5">
                            <h2 className="mb-2 font-playfair font-semibold text-primary">Observações</h2>
                            <p className="text-sm text-muted">{reserva.observacoes}</p>
                        </div>
                    )}
                </div>

                <div className="space-y-4">
                    <div className="rounded-2xl border border-quartz/40 bg-white p-5 space-y-3">
                        <h2 className="font-playfair font-semibold text-primary">Financeiro</h2>
                        <div className="space-y-2">
                            {[
                                { label: 'Total da Reserva', valor: reserva.totalValor, cor: 'text-primary' },
                                { label: 'Valor Pago', valor: reserva.valorPago, cor: 'text-sage-dark' },
                                { label: 'Saldo Devedor', valor: reserva.saldoDevedor, cor: 'text-rose-dark' },
                            ].map(({ label, valor, cor }) => (
                                <div key={label} className="flex items-center justify-between">
                                    <span className="text-sm text-muted">{label}</span>
                                    <MoneyDisplay valor={valor} tamanho="sm" className={cor} />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-quartz/40 bg-white p-5 space-y-3">
                        <h2 className="font-playfair font-semibold text-primary">Cliente</h2>
                        <div>
                            <p className="font-medium text-primary">{reserva.nomeCliente}</p>
                            <p className="text-sm text-muted">{formatarTelefone(reserva.telefoneCliente)}</p>
                        </div>
                        <a href={linkWhatsApp(reserva.telefoneCliente, mensagemWpp)}
                            target="_blank" rel="noopener noreferrer"
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-500 px-3 py-2.5 text-sm font-medium text-white hover:bg-green-600 transition-colors">
                            <Phone className="h-4 w-4" /> WhatsApp
                        </a>
                    </div>

                    <div className="rounded-2xl border border-quartz/40 bg-white p-5 space-y-2">
                        <h2 className="mb-3 font-playfair font-semibold text-primary">Ações</h2>
                        <button onClick={handleGerarPDF}
                            className="flex w-full items-center justify-center gap-2 rounded-xl border border-quartz px-3 py-2.5 text-sm font-medium text-muted hover:bg-cream-dark transition-colors">
                            <FileText className="h-4 w-4" /> Gerar Orçamento PDF
                        </button>
                        <Link href={`/clientes/${reserva.clienteId}`}
                            className="flex w-full items-center justify-center gap-2 rounded-xl border border-quartz px-3 py-2.5 text-sm font-medium text-muted hover:bg-cream-dark transition-colors">
                            Ver perfil do cliente
                        </Link>
                        <ConfirmDialog
                            titulo="Excluir reserva?"
                            descricao="Esta ação não pode ser desfeita."
                            labelConfirmar="Excluir"
                            onConfirmar={async () => { await deletarReserva(reservaId); router.push('/reservas') }}
                        >
                            {abrir => (
                                <button onClick={abrir}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-3 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors">
                                    Excluir reserva
                                </button>
                            )}
                        </ConfirmDialog>
                    </div>
                </div>
            </div>
        </div>
    )
}
