'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Plus, Search, Sparkles, X, ChevronDown } from 'lucide-react'
import { toast } from 'sonner'
import { useProjetosDigitais } from '@/lib/hooks/useProjetosDigitais'
import { PageLoading } from '@/components/ui/LoadingSpinner'
import EmptyState from '@/components/ui/EmptyState'
import PageHeader from '@/components/ui/PageHeader'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import MoneyDisplay from '@/components/ui/MoneyDisplay'
import {
    TIPOS_PROJETO_DIGITAL,
    STATUS_PROJETO_LABELS,
    STATUS_PROJETO_COLORS,
    type StatusProjeto,
} from '@/types'

const STATUS_OPTIONS: StatusProjeto[] = ['rascunho', 'apresentado', 'aprovado', 'recusado']

export default function ProjetosDigitaisPage() {
    const { projetos, loading, atualizarStatus, deletarProjeto } = useProjetosDigitais()
    const [busca, setBusca] = useState('')
    const [filtroTipo, setFiltroTipo] = useState('Todos')
    const [filtroStatus, setFiltroStatus] = useState<StatusProjeto | 'todos'>('todos')
    const [dropdownAberto, setDropdownAberto] = useState<string | null>(null)
    const dropdownRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setDropdownAberto(null)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        document.addEventListener('touchstart', handleClickOutside)
        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
            document.removeEventListener('touchstart', handleClickOutside)
        }
    }, [])

    if (loading) return <PageLoading />

    const projetosFiltrados = projetos.filter(p => {
        const matchBusca = p.nome.toLowerCase().includes(busca.toLowerCase()) || p.clienteNome.toLowerCase().includes(busca.toLowerCase())
        const matchTipo = filtroTipo === 'Todos' || p.tipoProjeto === filtroTipo
        const matchStatus = filtroStatus === 'todos' || p.status === filtroStatus
        return matchBusca && matchTipo && matchStatus
    })

    return (
        <div>
            <PageHeader
                titulo="Projetos Digitais"
                descricao={`${projetos.length} ${projetos.length === 1 ? 'projeto criado' : 'projetos criados'}`}
                acoes={
                    <Link
                        href="/projetos-digitais/novo"
                        className="flex items-center gap-2 rounded-xl bg-rose-dark px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity shadow-sm"
                    >
                        <Plus className="h-4 w-4" />
                        Novo Projeto
                    </Link>
                }
            />

            {/* Filtros */}
            <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                    <input
                        type="text"
                        placeholder="Buscar por projeto ou cliente..."
                        value={busca}
                        onChange={e => setBusca(e.target.value)}
                        className="w-full rounded-xl border border-quartz bg-white py-2.5 pl-9 pr-4 text-sm text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-rose/40"
                    />
                </div>

                <div className="flex items-center gap-2">
                    <select
                        value={filtroTipo}
                        onChange={e => setFiltroTipo(e.target.value)}
                        className={`appearance-none cursor-pointer rounded-xl border py-2.5 pl-3 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-rose/40 transition-colors ${filtroTipo !== 'Todos' ? 'border-rose bg-rose/10 text-rose-dark font-medium' : 'border-quartz bg-white text-muted'}`}
                    >
                        <option value="Todos">Tipo</option>
                        {TIPOS_PROJETO_DIGITAL.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>

                    <select
                        value={filtroStatus}
                        onChange={e => setFiltroStatus(e.target.value as StatusProjeto | 'todos')}
                        className={`appearance-none cursor-pointer rounded-xl border py-2.5 pl-3 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-rose/40 transition-colors ${filtroStatus !== 'todos' ? 'border-rose bg-rose/10 text-rose-dark font-medium' : 'border-quartz bg-white text-muted'}`}
                    >
                        <option value="todos">Status</option>
                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{STATUS_PROJETO_LABELS[s]}</option>)}
                    </select>

                    {(filtroTipo !== 'Todos' || filtroStatus !== 'todos' || busca) && (
                        <button
                            onClick={() => { setBusca(''); setFiltroTipo('Todos'); setFiltroStatus('todos') }}
                            className="flex items-center gap-1 rounded-xl border border-quartz bg-white px-3 py-2.5 text-sm text-muted hover:bg-cream-dark transition-colors"
                        >
                            <X className="h-3.5 w-3.5" /> Limpar
                        </button>
                    )}
                </div>
            </div>

            {projetosFiltrados.length === 0 ? (
                <EmptyState
                    icon={Sparkles}
                    titulo="Nenhum projeto encontrado"
                    descricao={projetos.length === 0 ? 'Crie projetos digitais para apresentar ideias e orçamentos aos seus clientes.' : 'Tente ajustar os filtros de busca.'}
                    acao={projetos.length === 0 ? (
                        <Link href="/projetos-digitais/novo" className="rounded-xl bg-rose-dark px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity">
                            Criar primeiro projeto
                        </Link>
                    ) : undefined}
                />
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {projetosFiltrados.map(projeto => (
                        <div key={projeto.id} className="flex flex-col rounded-2xl border bg-white shadow-sm">
                            {/* Capa */}
                            <div className="relative h-44 w-full bg-rose/10 flex items-center justify-center overflow-hidden rounded-t-2xl">
                                {projeto.fotos?.[0] ? (
                                    <Image src={projeto.fotos[0]} alt={projeto.nome} fill className="object-cover" />
                                ) : (
                                    <Sparkles className="h-12 w-12 text-rose/40" />
                                )}
                                {/* Badge tipo */}
                                <span className="absolute top-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-rose-dark shadow">
                                    {projeto.tipoProjeto}
                                </span>
                                {/* Badge status */}
                                <span className={`absolute top-2 right-2 rounded-full border px-2 py-0.5 text-[10px] font-medium ${STATUS_PROJETO_COLORS[projeto.status]}`}>
                                    {STATUS_PROJETO_LABELS[projeto.status]}
                                </span>
                            </div>

                            {/* Info */}
                            <div className="flex flex-1 flex-col p-4 gap-1">
                                <h3 className="font-semibold text-primary line-clamp-1">{projeto.nome}</h3>
                                <p className="text-sm text-muted">Cliente: <span className="text-primary font-medium">{projeto.clienteNome}</span></p>
                                {projeto.descricao && <p className="text-xs text-muted line-clamp-2 mt-0.5">{projeto.descricao}</p>}

                                <div className="mt-auto pt-3 flex items-center justify-between">
                                    <div>
                                        <p className="text-[10px] text-muted uppercase tracking-wide">Orçamento</p>
                                        <MoneyDisplay valor={projeto.valorOrcamento} className="text-lg font-bold text-sage-dark" />
                                    </div>

                                    {/* Alterar status rápido */}
                                    <div className="relative" ref={dropdownAberto === projeto.id ? dropdownRef : null}>
                                        <button
                                            onClick={() => setDropdownAberto(dropdownAberto === projeto.id ? null : projeto.id)}
                                            className="flex items-center gap-1 rounded-xl border border-quartz px-2.5 py-1.5 text-xs text-muted active:bg-cream-dark transition-colors"
                                        >
                                            Status <ChevronDown className={`h-3 w-3 transition-transform ${dropdownAberto === projeto.id ? 'rotate-180' : ''}`} />
                                        </button>
                                        {dropdownAberto === projeto.id && (
                                            <div className="absolute right-0 top-full z-20 mt-1 min-w-[130px] rounded-xl border border-quartz bg-white shadow-lg">
                                                {STATUS_OPTIONS.map(s => (
                                                    <button
                                                        key={s}
                                                        onClick={() => {
                                                            atualizarStatus(projeto.id, s)
                                                            toast.success(`Status atualizado para ${STATUS_PROJETO_LABELS[s]}`)
                                                            setDropdownAberto(null)
                                                        }}
                                                        className={`w-full px-3 py-2.5 text-left text-xs first:rounded-t-xl last:rounded-b-xl transition-colors active:bg-cream-dark ${projeto.status === s ? 'font-bold text-primary bg-cream/50' : 'text-muted'}`}
                                                    >
                                                        {STATUS_PROJETO_LABELS[s]}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Rodapé */}
                            <div className="flex items-center justify-between border-t border-quartz/30 px-4 py-2">
                                <ConfirmDialog
                                    titulo="Excluir projeto"
                                    descricao={`Deseja excluir o projeto "${projeto.nome}"?`}
                                    onConfirmar={async () => {
                                        await deletarProjeto(projeto.id)
                                        toast.success('Projeto excluído.')
                                    }}
                                >
                                    {abrir => (
                                        <button onClick={abrir} className="text-xs text-muted hover:text-red-500 transition-colors">Excluir</button>
                                    )}
                                </ConfirmDialog>

                                <Link
                                    href={`/projetos-digitais/${projeto.id}`}
                                    className="rounded-xl bg-rose/10 px-3 py-1.5 text-xs font-medium text-rose-dark hover:bg-rose/20 transition-colors"
                                >
                                    Ver / Editar
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
