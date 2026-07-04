'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Phone, Mail, CalendarDays, Pencil, Check, X } from 'lucide-react'
import { toast } from 'sonner'
import { getById, update } from '@/lib/firebase/firestore'
import { useReservas } from '@/lib/hooks/useReservas'
import { PageLoading } from '@/components/ui/LoadingSpinner'
import StatusBadge from '@/components/ui/StatusBadge'
import MoneyDisplay from '@/components/ui/MoneyDisplay'
import PageHeader from '@/components/ui/PageHeader'
import { formatarData, formatarTelefone, linkWhatsApp } from '@/lib/utils/formatters'
import type { Cliente } from '@/types'

function resolverIdReal(paramId: string | undefined): string {
    if (paramId && paramId !== '_') return paramId
    if (typeof window !== 'undefined') {
        const partes = window.location.pathname.replace(/\/$/, '').split('/')
        const idx = partes.lastIndexOf('clientes')
        if (idx >= 0 && idx + 1 < partes.length) {
            const candidato = partes[idx + 1]
            if (candidato && candidato !== '_') return candidato
        }
    }
    return ''
}

export default function PerfilClientePage() {
    const params = useParams<{ id: string }>()
    const router = useRouter()
    const { reservas, loading: loadingRes } = useReservas()
    const [clienteId, setClienteId] = useState('')
    const [cliente, setCliente] = useState<Cliente | null>(null)
    const [carregando, setCarregando] = useState(true)
    const [editando, setEditando] = useState<keyof Cliente | null>(null)
    const [valorEdit, setValorEdit] = useState('')

    useEffect(() => {
        const id = resolverIdReal(params?.id)
        if (id) setClienteId(id)
        else setCarregando(false)
    }, [params?.id])

    useEffect(() => {
        if (!clienteId) return
        setCarregando(true)
        getById<Cliente>('clientes', clienteId)
            .then(c => { setCliente(c); setCarregando(false) })
            .catch(() => setCarregando(false))
    }, [clienteId])

    if (carregando || loadingRes) return <PageLoading />
    if (!cliente) return (
        <div className="flex flex-col items-center py-16">
            <p className="text-muted">Cliente não encontrado.</p>
            <button onClick={() => router.push('/clientes')} className="mt-4 text-sm text-sage-dark hover:underline">Voltar</button>
        </div>
    )

    const reservasCliente = reservas.filter(r => r.clienteId === clienteId)
    const totalGasto = reservasCliente.filter(r => r.status !== 'cancelada').reduce((a, r) => a + r.totalValor, 0)

    async function salvarEdicao(campo: keyof Cliente) {
        await update('clientes', clienteId, { [campo]: valorEdit })
        setCliente(prev => prev ? { ...prev, [campo]: valorEdit } : prev)
        toast.success('Atualizado!')
        setEditando(null)
    }

    function iniciarEdicao(campo: keyof Cliente) {
        setEditando(campo)
        setValorEdit(String(cliente?.[campo] ?? ''))
    }

    function CampoEditavel({ campo, label, valor }: { campo: keyof Cliente; label: string; valor: string }) {
        return (
            <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted">{label}</p>
                    {editando === campo ? (
                        <div className="flex items-center gap-1 mt-0.5">
                            <input
                                autoFocus
                                value={valorEdit}
                                onChange={e => setValorEdit(e.target.value)}
                                onKeyDown={e => { if (e.key === 'Enter') salvarEdicao(campo); if (e.key === 'Escape') setEditando(null) }}
                                className="flex-1 rounded-lg border border-sage px-2 py-1 text-sm text-primary focus:outline-none"
                            />
                            <button onClick={() => salvarEdicao(campo)} className="rounded-lg bg-sage/20 p-1 text-sage-dark hover:bg-sage/30">
                                <Check className="h-3 w-3" />
                            </button>
                            <button onClick={() => setEditando(null)} className="rounded-lg bg-quartz/30 p-1 text-muted hover:bg-quartz/50">
                                <X className="h-3 w-3" />
                            </button>
                        </div>
                    ) : (
                        <p className="text-sm font-medium text-primary truncate">{valor || '—'}</p>
                    )}
                </div>
                {editando !== campo && (
                    <button onClick={() => iniciarEdicao(campo)} className="shrink-0 rounded-lg p-1.5 hover:bg-cream-dark transition-colors">
                        <Pencil className="h-3.5 w-3.5 text-muted" />
                    </button>
                )}
            </div>
        )
    }

    return (
        <div>
            <PageHeader
                titulo={cliente.nome}
                acoes={
                    <Link href="/clientes" className="flex items-center gap-2 rounded-xl border border-quartz px-3 py-2 text-sm text-muted hover:bg-cream-dark transition-colors">
                        <ArrowLeft className="h-4 w-4" /> Voltar
                    </Link>
                }
            />

            <div className="grid gap-4 lg:grid-cols-3">
                <div className="rounded-2xl border border-quartz/40 bg-white p-5 space-y-4">
                    <h2 className="font-playfair font-semibold text-primary">Dados do Cliente</h2>
                    <CampoEditavel campo="nome" label="Nome" valor={cliente.nome} />
                    <CampoEditavel campo="telefone" label="Telefone" valor={formatarTelefone(cliente.telefone)} />
                    <CampoEditavel campo="email" label="E-mail" valor={cliente.email ?? ''} />
                    <CampoEditavel campo="endereco" label="Endereço" valor={cliente.endereco ?? ''} />
                    <CampoEditavel campo="bairro" label="Bairro" valor={cliente.bairro ?? ''} />
                    <CampoEditavel campo="cidade" label="Cidade" valor={cliente.cidade ?? ''} />
                    <CampoEditavel campo="observacoes" label="Observações" valor={cliente.observacoes ?? ''} />
                    <div className="flex gap-2 pt-2">
                        <a href={linkWhatsApp(cliente.telefone, `Olá, ${cliente.nome.split(' ')[0]}! Tudo bem?`)}
                            target="_blank" rel="noopener noreferrer"
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-500 px-3 py-2 text-sm font-medium text-white hover:bg-green-600 transition-colors">
                            <Phone className="h-4 w-4" /> WhatsApp
                        </a>
                        {cliente.email && (
                            <a href={`mailto:${cliente.email}`}
                                className="flex items-center justify-center gap-2 rounded-xl border border-quartz px-3 py-2 text-sm font-medium text-muted hover:bg-cream-dark transition-colors">
                                <Mail className="h-4 w-4" />
                            </a>
                        )}
                    </div>
                </div>

                <div className="lg:col-span-2 space-y-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {[
                            { label: 'Total de Reservas', valor: String(reservasCliente.length) },
                            { label: 'Total Gasto', valor: new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalGasto) },
                            { label: 'Última Reserva', valor: reservasCliente[0] ? formatarData(reservasCliente[0].dataEvento) : '—' },
                        ].map(({ label, valor }) => (
                            <div key={label} className="rounded-2xl border border-quartz/40 bg-white p-4 text-center">
                                <p className="text-xs text-muted">{label}</p>
                                <p className="font-playfair text-xl font-bold text-primary">{valor}</p>
                            </div>
                        ))}
                    </div>

                    <div className="rounded-2xl border border-quartz/40 bg-white p-5">
                        <h2 className="mb-4 font-playfair font-semibold text-primary">Histórico de Reservas</h2>
                        {reservasCliente.length === 0 ? (
                            <div className="flex flex-col items-center py-8 text-center">
                                <CalendarDays className="mb-2 h-8 w-8 text-rose/40" />
                                <p className="text-sm text-muted">Nenhuma reserva ainda</p>
                            </div>
                        ) : (
                            <ul className="space-y-2">
                                {reservasCliente.map(r => (
                                    <li key={r.id}>
                                        <Link href={`/reservas/${r.id}`}
                                            className="flex items-center justify-between rounded-xl p-3 hover:bg-cream transition-colors">
                                            <div>
                                                <p className="text-sm font-medium text-primary">{formatarData(r.dataEvento)}</p>
                                                <p className="text-xs text-muted">{r.itens.length} {r.itens.length === 1 ? 'item' : 'itens'}</p>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <MoneyDisplay valor={r.totalValor} tamanho="sm" />
                                                <StatusBadge status={r.status} />
                                            </div>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
