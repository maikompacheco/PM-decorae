'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Plus, Search, Package, ToggleLeft, ToggleRight, Pencil, Camera, ChevronDown, X } from 'lucide-react'
import { toast } from 'sonner'
import { useCatalogo } from '@/lib/hooks/useCatalogo'
import { PageLoading } from '@/components/ui/LoadingSpinner'
import EmptyState from '@/components/ui/EmptyState'
import PageHeader from '@/components/ui/PageHeader'
import MoneyDisplay from '@/components/ui/MoneyDisplay'
import ConfirmDialog from '@/components/ui/ConfirmDialog'

export default function CatalogoPage() {
    const { itens, loading, atualizarItem, deletarItem } = useCatalogo()
    const [busca, setBusca] = useState('')
    const [filtroCategoria, setFiltro] = useState('Todas')
    const [filtroStatus, setFiltroStatus] = useState<'todos' | 'ativos' | 'inativos'>('todos')

    if (loading) return <PageLoading />

    const categorias = ['Todas', ...Array.from(new Set(itens.map(i => i.categoria)))]

    const itensFiltrados = itens.filter(item => {
        const matchBusca = item.nome.toLowerCase().includes(busca.toLowerCase())
        const matchCategoria = filtroCategoria === 'Todas' || item.categoria === filtroCategoria
        const matchStatus = filtroStatus === 'todos' || (filtroStatus === 'ativos' ? item.ativo : !item.ativo)
        return matchBusca && matchCategoria && matchStatus
    })

    async function toggleAtivo(id: string, ativo: boolean) {
        await atualizarItem(id, { ativo: !ativo })
        toast.success(!ativo ? 'Item ativado' : 'Item desativado')
    }

    return (
        <div>
            <PageHeader
                titulo="Catálogo"
                descricao={`${itens.length} ${itens.length === 1 ? 'item cadastrado' : 'itens cadastrados'}`}
                acoes={
                    <Link
                        href="/catalogo/novo"
                        className="flex items-center gap-2 rounded-xl bg-sage px-4 py-2 text-sm font-medium text-white hover:bg-sage-dark transition-colors shadow-sm"
                    >
                        <Plus className="h-4 w-4" />
                        Novo Item
                    </Link>
                }
            />

            {/* Filtros — barra única inteligente */}
            <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                {/* Busca — linha própria no mobile */}
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                    <input
                        type="text"
                        placeholder="Buscar item..."
                        value={busca}
                        onChange={e => setBusca(e.target.value)}
                        className="w-full rounded-xl border border-quartz bg-white py-2.5 pl-9 pr-4 text-sm text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-sage/40"
                    />
                </div>

                {/* Categoria + Status + Limpar — mesma linha no mobile */}
                <div className="flex items-center gap-2">
                    <div className="relative flex-1 sm:flex-none">
                        <select
                            value={filtroCategoria}
                            onChange={e => setFiltro(e.target.value)}
                            className={`w-full appearance-none cursor-pointer rounded-xl border py-2.5 pl-3 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-sage/40 transition-colors ${filtroCategoria !== 'Todas'
                                ? 'border-sage bg-sage/10 text-sage-dark font-medium'
                                : 'border-quartz bg-white text-muted'
                                }`}
                        >
                            <option value="Todas">Categoria</option>
                            {categorias.filter(c => c !== 'Todas').map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                    </div>

                    <div className="flex shrink-0 items-center rounded-xl border border-quartz bg-white p-1">
                        {(['todos', 'ativos', 'inativos'] as const).map(s => (
                            <button
                                key={s}
                                onClick={() => setFiltroStatus(s)}
                                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${filtroStatus === s ? 'bg-sage text-white shadow-sm' : 'text-muted hover:text-primary'
                                    }`}
                            >
                                {s === 'todos' ? 'Todos' : s === 'ativos' ? 'Ativos' : 'Inativos'}
                            </button>
                        ))}
                    </div>

                    {/* Limpar — aparece só quando há filtro ativo */}
                    {(busca || filtroCategoria !== 'Todas' || filtroStatus !== 'todos') && (
                        <button
                            onClick={() => { setBusca(''); setFiltro('Todas'); setFiltroStatus('todos') }}
                            className="flex shrink-0 items-center gap-1 rounded-xl border border-quartz bg-white px-3 py-2.5 text-xs text-muted hover:border-red-200 hover:text-red-500 transition-colors"
                        >
                            <X className="h-3 w-3" /> Limpar
                        </button>
                    )}
                </div>
            </div>

            {/* Resultado quando filtrado */}
            {(busca || filtroCategoria !== 'Todas' || filtroStatus !== 'todos') && (
                <p className="mb-3 text-xs text-muted">
                    {itensFiltrados.length} {itensFiltrados.length === 1 ? 'item encontrado' : 'itens encontrados'}
                </p>
            )}

            {itensFiltrados.length === 0 ? (
                <EmptyState
                    icon={Package}
                    titulo="Nenhum item encontrado"
                    descricao="Adicione itens ao seu catálogo para começar a receber reservas."
                    acao={<Link href="/catalogo/novo" className="rounded-xl bg-sage px-4 py-2 text-sm font-medium text-white hover:bg-sage-dark transition-colors">Adicionar item</Link>}
                />
            ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {itensFiltrados.map(item => (
                        <div
                            key={item.id}
                            className={`group overflow-hidden rounded-2xl border bg-white shadow-sm transition-all hover:shadow-md ${item.ativo ? 'border-quartz/40' : 'border-quartz/20 opacity-60'}`}
                        >
                            {/* Foto */}
                            <div className="relative h-40 bg-cream-dark">
                                {item.fotos?.[0] ? (
                                    <Image
                                        src={item.fotos[0]}
                                        alt={item.nome}
                                        fill
                                        className="object-cover"
                                        sizes="(max-width: 640px) 50vw, 25vw"
                                    />
                                ) : (
                                    <Link href={`/catalogo/${item.id}`} className="flex h-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-rose/10 via-cream-dark to-quartz/20 hover:from-rose/20 transition-all">
                                        <Camera className="h-7 w-7 text-quartz" />
                                        <span className="text-[10px] font-medium text-muted">Adicionar foto</span>
                                    </Link>
                                )}
                                {item.tags?.[0] && (
                                    <div className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-medium text-muted shadow-sm">
                                        #{item.tags[0]}
                                    </div>
                                )}
                            </div>
                            {/* Conteúdo */}
                            <div className="p-3">
                                <p className="truncate text-sm font-medium text-primary">{item.nome}</p>
                                <p className="mt-0.5 text-[11px] text-muted">{item.categoria}</p>
                                {item.tags && item.tags.length > 1 && (
                                    <div className="mt-1 flex flex-wrap gap-1">
                                        {item.tags.slice(1, 4).map(tag => (
                                            <span key={tag} className="rounded-full bg-rose/15 px-1.5 py-0.5 text-[10px] font-medium text-rose-dark">
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>
                                )}
                                <div className="mt-1 flex items-center justify-between">
                                    <MoneyDisplay valor={item.preco} tamanho="sm" className="text-sage-dark" />
                                    <span className="text-xs text-muted">{item.quantidadeTotal} un.</span>
                                </div>

                                {/* Ações */}
                                <div className="mt-3 flex items-center gap-1">
                                    <Link
                                        href={`/catalogo/${item.id}`}
                                        className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-quartz py-1.5 text-xs font-medium text-muted hover:bg-cream-dark transition-colors"
                                    >
                                        <Pencil className="h-3 w-3" /> Editar
                                    </Link>
                                    <button
                                        onClick={() => toggleAtivo(item.id, item.ativo)}
                                        className="rounded-lg border border-quartz p-1.5 hover:bg-cream-dark transition-colors"
                                        title={item.ativo ? 'Desativar' : 'Ativar'}
                                    >
                                        {item.ativo
                                            ? <ToggleRight className="h-4 w-4 text-sage-dark" />
                                            : <ToggleLeft className="h-4 w-4 text-muted" />
                                        }
                                    </button>
                                    <ConfirmDialog
                                        titulo="Excluir item?"
                                        descricao={`"${item.nome}" será removido permanentemente do catálogo.`}
                                        labelConfirmar="Excluir"
                                        onConfirmar={async () => {
                                            await deletarItem(item.id)
                                            toast.success('Item excluído')
                                        }}
                                    >
                                        {abrir => (
                                            <button
                                                onClick={abrir}
                                                className="rounded-lg border border-red-200 p-1.5 hover:bg-red-50 transition-colors"
                                                title="Excluir"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-red-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                                                </svg>
                                            </button>
                                        )}
                                    </ConfirmDialog>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
