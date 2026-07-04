'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Plus, Search, Users, Phone, ChevronRight } from 'lucide-react'
import { toast } from 'sonner'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useClientes } from '@/lib/hooks/useClientes'
import { clienteSchema, type ClienteForm } from '@/lib/schemas'
import { PageLoading } from '@/components/ui/LoadingSpinner'
import EmptyState from '@/components/ui/EmptyState'
import PageHeader from '@/components/ui/PageHeader'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { formatarTelefone } from '@/lib/utils/formatters'

export default function ClientesPage() {
    const { clientes, loading, criarCliente, deletarCliente } = useClientes()
    const [busca, setBusca] = useState('')
    const [modalAberto, setModal] = useState(false)
    const [salvando, setSalvando] = useState(false)

    const { register, handleSubmit, reset, formState: { errors } } = useForm<ClienteForm>({
        resolver: zodResolver(clienteSchema),
    })

    if (loading) return <PageLoading />

    const clientesFiltrados = clientes.filter(c =>
        c.nome.toLowerCase().includes(busca.toLowerCase()) ||
        c.telefone.includes(busca)
    )

    async function onSubmit(data: ClienteForm) {
        setSalvando(true)
        try {
            await criarCliente(data)
            toast.success('Cliente adicionado!')
            reset()
            setModal(false)
        } catch {
            toast.error('Erro ao salvar cliente.')
        } finally {
            setSalvando(false)
        }
    }

    return (
        <div>
            <PageHeader
                titulo="Clientes"
                descricao={`${clientes.length} cliente${clientes.length !== 1 ? 's' : ''} cadastrado${clientes.length !== 1 ? 's' : ''}`}
                acoes={
                    <button
                        onClick={() => setModal(true)}
                        className="flex items-center gap-2 rounded-xl bg-sage px-4 py-2 text-sm font-medium text-white hover:bg-sage-dark transition-colors shadow-sm"
                    >
                        <Plus className="h-4 w-4" /> Novo Cliente
                    </button>
                }
            />

            {/* Busca */}
            <div className="mb-5 relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                    type="text"
                    placeholder="Buscar por nome ou telefone..."
                    value={busca}
                    onChange={e => setBusca(e.target.value)}
                    className="w-full rounded-xl border border-quartz bg-white py-2.5 pl-9 pr-4 text-sm text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-sage/40"
                />
            </div>

            {clientesFiltrados.length === 0 ? (
                <EmptyState
                    icon={Users}
                    titulo="Nenhum cliente encontrado"
                    descricao="Adicione clientes para registrar reservas."
                    acao={<button onClick={() => setModal(true)} className="rounded-xl bg-sage px-4 py-2 text-sm font-medium text-white hover:bg-sage-dark transition-colors">Adicionar cliente</button>}
                />
            ) : (
                <div className="space-y-2">
                    {clientesFiltrados.map(cliente => (
                        <div key={cliente.id} className="flex items-center justify-between rounded-2xl border border-quartz/40 bg-white p-4 hover:shadow-sm transition-shadow">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose/20 text-rose-dark font-playfair font-bold text-lg">
                                    {cliente.nome[0].toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                    <p className="truncate font-medium text-primary">{cliente.nome}</p>
                                    <p className="flex items-center gap-1 text-xs text-muted">
                                        <Phone className="h-3 w-3" /> {formatarTelefone(cliente.telefone)}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Link
                                    href={`/clientes/${cliente.id}`}
                                    className="flex items-center gap-1.5 rounded-xl bg-sage/10 px-3 py-1.5 text-xs font-medium text-sage-dark hover:bg-sage/20 transition-colors"
                                >
                                    Ver mais <ChevronRight className="h-3 w-3" />
                                </Link>
                                <ConfirmDialog
                                    titulo="Excluir cliente?"
                                    descricao={`"${cliente.nome}" será removido. As reservas não serão afetadas.`}
                                    labelConfirmar="Excluir"
                                    onConfirmar={async () => { await deletarCliente(cliente.id); toast.success('Cliente excluído') }}
                                >
                                    {abrir => (
                                        <button onClick={abrir} className="rounded-xl border border-red-200 p-1.5 hover:bg-red-50 transition-colors">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-red-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                                            </svg>
                                        </button>
                                    )}
                                </ConfirmDialog>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal Novo Cliente */}
            {modalAberto && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setModal(false)} />
                    <div className="relative w-full max-w-md rounded-2xl bg-cream p-6 shadow-xl animate-fade-in">
                        <h2 className="mb-5 font-playfair text-xl font-semibold text-primary">Novo Cliente</h2>
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                            <div>
                                <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Nome *</label>
                                <input {...register('nome')} className="w-full rounded-xl border border-quartz bg-white px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40" placeholder="Nome completo" />
                                {errors.nome && <p className="mt-1 text-xs text-red-500">{errors.nome.message}</p>}
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Telefone / WhatsApp *</label>
                                <input {...register('telefone')} className="w-full rounded-xl border border-quartz bg-white px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40" placeholder="(41) 99999-9999" />
                                {errors.telefone && <p className="mt-1 text-xs text-red-500">{errors.telefone.message}</p>}
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">E-mail</label>
                                <input {...register('email')} type="email" className="w-full rounded-xl border border-quartz bg-white px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40" placeholder="email@exemplo.com" />
                                {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Endereço</label>
                                    <input {...register('endereco')} className="w-full rounded-xl border border-quartz bg-white px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40" placeholder="Rua, número" />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Bairro</label>
                                    <input {...register('bairro')} className="w-full rounded-xl border border-quartz bg-white px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40" placeholder="Bairro" />
                                </div>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Cidade</label>
                                <input {...register('cidade')} className="w-full rounded-xl border border-quartz bg-white px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40" placeholder="Cidade" />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Observações</label>
                                <textarea {...register('observacoes')} rows={2} className="w-full rounded-xl border border-quartz bg-white px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40 resize-none" />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => { setModal(false); reset() }}
                                    className="rounded-xl border border-quartz px-4 py-2 text-sm font-medium text-muted hover:bg-cream-dark transition-colors">
                                    Cancelar
                                </button>
                                <button type="submit" disabled={salvando}
                                    className="flex items-center gap-2 rounded-xl bg-sage px-4 py-2 text-sm font-medium text-white hover:bg-sage-dark transition-colors disabled:opacity-60">
                                    {salvando ? <LoadingSpinner size="sm" className="border-white/40 border-t-white" /> : null}
                                    {salvando ? 'Salvando...' : 'Salvar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
