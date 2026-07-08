'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Plus, Search, Archive, ToggleLeft, ToggleRight, Pencil, X } from 'lucide-react'
import { toast } from 'sonner'
import { useAcervo } from '@/lib/hooks/useAcervo'
import { PageLoading } from '@/components/ui/LoadingSpinner'
import EmptyState from '@/components/ui/EmptyState'
import PageHeader from '@/components/ui/PageHeader'
import ConfirmDialog from '@/components/ui/ConfirmDialog'

export default function AcervoPage() {
    const { itens, loading, atualizarItem, deletarItem } = useAcervo()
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
                titulo="Acervo"
                descricao={`${itens.length} ${itens.length === 1 ? 'item no inventário' : 'itens no inventário'}`}
                acoes={
                    <Link
                        href="/acervo/novo"
                        className="flex items-center gap-2 rounded-xl bg-sage px-4 py-2 text-sm font-medium text-white hover:bg-sage-dark transition-colors shadow-sm"
                    >
                        <Plus className="h-4 w-4" />
                        Novo Item
                    </Link>
                }
            />

            {/* Filtros */}
            <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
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
                    </div>

                    <div className="relative flex-1 sm:flex-none">
                        <select
                            value={filtroStatus}
                            onChange={e => setFiltroStatus(e.target.value as 'todos' | 'ativos' | 'inativos')}
                            className={`w-full appearance-none cursor-pointer rounded-xl border py-2.5 pl-3 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-sage/40 transition-colors ${filtroStatus !== 'todos'
                                ? 'border-sage bg-sage/10 text-sage-dark font-medium'
                                : 'border-quartz bg-white text-muted'
                                }`}
                        >
                            <option value="todos">Status</option>
                            <option value="ativos">Ativos</option>
                            <option value="inativos">Inativos</option>
                        </select>
                    </div>

                    {(filtroCategoria !== 'Todas' || filtroStatus !== 'todos' || busca) && (
                        <button
                            onClick={() => { setBusca(''); setFiltro('Todas'); setFiltroStatus('todos') }}
                            className="flex items-center gap-1 rounded-xl border border-quartz bg-white px-3 py-2.5 text-sm text-muted hover:bg-cream-dark transition-colors"
                        >
                            <X className="h-3.5 w-3.5" />
                            Limpar
                        </button>
                    )}
                </div>
            </div>

            {itensFiltrados.length === 0 ? (
                <EmptyState
                    icon={Archive}
                    titulo="Nenhum item encontrado"
                    descricao={itens.length === 0 ? 'Adicione itens ao seu acervo para controlar o inventário.' : 'Tente ajustar os filtros de busca.'}
                    acao={itens.length === 0 ? (
                        <Link href="/acervo/novo" className="rounded-xl bg-sage px-4 py-2 text-sm font-medium text-white hover:bg-sage-dark transition-colors">
                            Adicionar primeiro item
                        </Link>
                    ) : undefined}
                />
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {itensFiltrados.map(item => (
                        <div
                            key={item.id}
                            className={`relative flex flex-col rounded-2xl border bg-white shadow-sm overflow-hidden transition-opacity ${!item.ativo ? 'opacity-60' : ''}`}
                        >
                            {/* Foto */}
                            <div className="relative h-40 w-full bg-cream flex items-center justify-center">
                                {item.fotos?.[0] ? (
                                    <Image
                                        src={item.fotos[0]}
                                        alt={item.nome}
                                        fill
                                        className="object-cover"
                                    />
                                ) : (
                                    <Archive className="h-10 w-10 text-quartz" />
                                )}
                                {/* Badge categoria */}
                                <span className="absolute top-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-medium text-primary shadow">
                                    {item.categoria}
                                </span>
                            </div>

                            {/* Info */}
                            <div className="flex flex-1 flex-col gap-1 p-3">
                                <h3 className="font-medium text-primary leading-snug line-clamp-2">{item.nome}</h3>
                                {item.descricao && (
                                    <p className="text-xs text-muted line-clamp-2">{item.descricao}</p>
                                )}
                                <div className="mt-auto flex items-center justify-between pt-2">
                                    <span className="text-sm font-semibold text-sage-dark">
                                        {item.quantidade} {item.quantidade === 1 ? 'unidade' : 'unidades'}
                                    </span>
                                </div>
                            </div>

                            {/* Ações */}
                            <div className="flex items-center justify-between border-t border-quartz/30 px-3 py-2">
                                <button
                                    onClick={() => toggleAtivo(item.id, item.ativo)}
                                    title={item.ativo ? 'Desativar' : 'Ativar'}
                                    className="text-muted hover:text-primary transition-colors"
                                >
                                    {item.ativo
                                        ? <ToggleRight className="h-5 w-5 text-sage" />
                                        : <ToggleLeft className="h-5 w-5" />
                                    }
                                </button>

                                <div className="flex items-center gap-2">
                                    <Link
                                        href={`/acervo/${item.id}`}
                                        className="rounded-lg p-1.5 text-muted hover:bg-cream-dark hover:text-primary transition-colors"
                                    >
                                        <Pencil className="h-4 w-4" />
                                    </Link>
                                    <ConfirmDialog
                                        titulo="Remover item"
                                        descricao={`Deseja remover "${item.nome}" do acervo?`}
                                        onConfirmar={async () => {
                                            await deletarItem(item.id)
                                            toast.success('Item removido do acervo.')
                                        }}
                                    >
                                        {abrir => (
                                            <button onClick={abrir} className="rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-red-600 transition-colors">
                                                <X className="h-4 w-4" />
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
