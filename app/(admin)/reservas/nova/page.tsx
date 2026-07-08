'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { ArrowLeft, Plus, Trash2, AlertCircle, Check } from 'lucide-react'
import Link from 'next/link'
import { reservaSchema, type ReservaForm } from '@/lib/schemas'
import { useReservas, calcularTotalReserva } from '@/lib/hooks/useReservas'
import { useCatalogo } from '@/lib/hooks/useCatalogo'
import { useClientes } from '@/lib/hooks/useClientes'
import { useAcervo } from '@/lib/hooks/useAcervo'
import PageHeader from '@/components/ui/PageHeader'
import LoadingSpinner, { PageLoading } from '@/components/ui/LoadingSpinner'
import MoneyDisplay from '@/components/ui/MoneyDisplay'
import CurrencyInput from '@/components/ui/CurrencyInput'
import type { ItemReserva } from '@/types'

export default function NovaReservaPage() {
    const router = useRouter()
    const { criarReserva, verificarDisponibilidade } = useReservas()
    const { itens: itensCatalogo, loading: loadingCat } = useCatalogo()
    const { itens: itensAcervo, loading: loadingAcervo } = useAcervo()
    const { clientes, loading: loadingCli } = useClientes()

    const [etapa, setEtapa] = useState(1)
    const [itens, setItens] = useState<ItemReserva[]>([])
    const [itemSel, setItemSel] = useState('')
    const [qtdSel, setQtdSel] = useState(1)
    const [dispInfo, setDispInfo] = useState<Record<string, number>>({})
    const [salvando, setSalvando] = useState(false)
    const [abaItens, setAbaItens] = useState<'catalogo' | 'acervo'>('catalogo')
    const [acervoSel, setAcervoSel] = useState('')
    const [acervoQtd, setAcervoQtd] = useState(1)
    const [acervoPreco, setAcervoPreco] = useState(0)

    const { register, handleSubmit, watch, control, formState: { errors } } = useForm<ReservaForm>({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        resolver: zodResolver(reservaSchema) as any,
    })

    const clienteId = watch('clienteId')
    const dataRetirada = watch('dataRetirada')
    const dataDevolucao = watch('dataDevolucao')

    if (loadingCat || loadingCli || loadingAcervo) return <PageLoading />

    const cliente = clientes.find(c => c.id === clienteId)
    const total = calcularTotalReserva(itens)
    const valorPago = Number(watch('valorPago') ?? 0)

    async function verificarItem(itemId: string) {
        if (!dataRetirada || !dataDevolucao) return
        const item = itensCatalogo.find(i => i.id === itemId)
        if (!item) return
        const disp = await verificarDisponibilidade(
            itemId, item.quantidadeTotal,
            new Date(dataRetirada), new Date(dataDevolucao)
        )
        setDispInfo(prev => ({ ...prev, [itemId]: disp }))
    }

    function adicionarItem() {
        if (!itemSel) return
        const item = itensCatalogo.find(i => i.id === itemSel)
        if (!item) return
        const disponivel = dispInfo[itemSel] ?? item.quantidadeTotal
        if (qtdSel > disponivel) {
            toast.error(`Apenas ${disponivel} unidade(s) disponíveis para esse período.`)
            return
        }
        setItens(prev => {
            const existe = prev.find(i => i.itemId === itemSel)
            if (existe) return prev.map(i => i.itemId === itemSel ? { ...i, quantidade: i.quantidade + qtdSel } : i)
            return [...prev, { itemId: item.id, nomeItem: item.nome, quantidade: qtdSel, precoUnitario: item.preco, origem: 'catalogo' as const }]
        })
        setItemSel('')
        setQtdSel(1)
    }

    function adicionarItemAcervo() {
        if (!acervoSel) return
        const item = itensAcervo.find(i => i.id === acervoSel)
        if (!item) return
        const chave = `acervo_${item.id}`
        setItens(prev => {
            const existe = prev.find(i => i.itemId === chave)
            if (existe) return prev.map(i => i.itemId === chave ? { ...i, quantidade: i.quantidade + acervoQtd } : i)
            return [...prev, { itemId: chave, nomeItem: `${item.nome} (Acervo)`, quantidade: acervoQtd, precoUnitario: acervoPreco, origem: 'acervo' as const }]
        })
        setAcervoSel('')
        setAcervoQtd(1)
        setAcervoPreco(0)
    }

    async function onSubmit(data: ReservaForm) {
        if (itens.length === 0) { toast.error('Adicione pelo menos um item à reserva.'); return }
        setSalvando(true)
        try {
            const clienteSel = clientes.find(c => c.id === data.clienteId)!
            const saldo = total - (data.valorPago ?? 0)
            await criarReserva({
                clienteId: data.clienteId,
                nomeCliente: clienteSel.nome,
                telefoneCliente: clienteSel.telefone,
                dataEvento: new Date(data.dataEvento),
                dataRetirada: new Date(data.dataRetirada),
                dataDevolucao: new Date(data.dataDevolucao),
                localEvento: data.localEvento ?? '',
                itens,
                totalValor: total,
                valorPago: data.valorPago ?? 0,
                saldoDevedor: saldo,
                status: 'pendente',
                observacoes: data.observacoes ?? '',
            })
            toast.success('Reserva criada com sucesso!')
            router.push('/reservas')
        } catch {
            toast.error('Erro ao criar reserva. Tente novamente.')
        } finally {
            setSalvando(false)
        }
    }

    const ETAPAS = ['Cliente', 'Itens', 'Datas & Valores', 'Resumo']

    return (
        <div>
            <PageHeader
                titulo="Nova Reserva"
                acoes={
                    <Link href="/reservas" className="flex items-center gap-2 rounded-xl border border-quartz px-3 py-2 text-sm text-muted hover:bg-cream-dark transition-colors">
                        <ArrowLeft className="h-4 w-4" /> Voltar
                    </Link>
                }
            />

            {/* Stepper */}
            <div className="mb-8 flex items-center justify-between">
                {ETAPAS.map((label, i) => {
                    const num = i + 1
                    const ativo = num === etapa
                    const concluido = num < etapa
                    return (
                        <div key={label} className="flex flex-1 items-center">
                            <div className="flex flex-col items-center">
                                <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${concluido ? 'bg-sage text-white' : ativo ? 'bg-sage/30 text-sage-dark ring-2 ring-sage' : 'bg-quartz/30 text-muted'
                                    }`}>
                                    {concluido ? <Check className="h-4 w-4" /> : num}
                                </div>
                                <span className="mt-1 hidden text-xs text-muted sm:block">{label}</span>
                            </div>
                            {i < ETAPAS.length - 1 && (
                                <div className={`flex-1 h-px mx-2 ${num < etapa ? 'bg-sage' : 'bg-quartz/40'}`} />
                            )}
                        </div>
                    )
                })}
            </div>

            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="mx-auto max-w-2xl">
                    {/* Etapa 1 — Cliente */}
                    {etapa === 1 && (
                        <div className="rounded-2xl border border-quartz/40 bg-white p-5 space-y-4">
                            <h2 className="font-playfair font-semibold text-primary">Selecionar Cliente</h2>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Cliente *</label>
                                <select {...register('clienteId')}
                                    className="w-full rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40">
                                    <option value="">Selecionar cliente...</option>
                                    {clientes.map(c => <option key={c.id} value={c.id}>{c.nome} — {c.telefone}</option>)}
                                </select>
                                {errors.clienteId && <p className="mt-1 text-xs text-red-500">{errors.clienteId.message}</p>}
                            </div>
                            {clienteId && (
                                <div className="rounded-xl bg-sage/10 p-3 text-sm text-sage-dark">
                                    ✓ Cliente selecionado: <strong>{cliente?.nome}</strong>
                                </div>
                            )}
                            <p className="text-xs text-muted">
                                Não encontrou?{' '}
                                <Link href="/clientes" className="text-sage-dark hover:underline">Cadastre um novo cliente</Link> e volte aqui.
                            </p>
                            <button type="button" onClick={() => { if (!clienteId) { toast.error('Selecione um cliente'); return } setEtapa(2) }}
                                disabled={!clienteId}
                                className="w-full rounded-2xl bg-sage py-3 text-sm font-medium text-white hover:bg-sage-dark transition-colors disabled:opacity-50">
                                Próximo
                            </button>
                        </div>
                    )}

                    {/* Etapa 2 — Itens */}
                    {etapa === 2 && (
                        <div className="space-y-4">
                            <div className="rounded-2xl border border-quartz/40 bg-white p-5 space-y-4">
                                <h2 className="font-playfair font-semibold text-primary">Adicionar Itens</h2>

                                {/* Abas Catálogo / Acervo */}
                                <div className="flex rounded-xl border border-quartz overflow-hidden">
                                    <button
                                        type="button"
                                        onClick={() => setAbaItens('catalogo')}
                                        className={`flex-1 py-2 text-sm font-medium transition-colors ${abaItens === 'catalogo' ? 'bg-sage text-white' : 'bg-white text-muted hover:bg-cream-dark'}`}
                                    >
                                        📦 Catálogo
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setAbaItens('acervo')}
                                        className={`flex-1 py-2 text-sm font-medium transition-colors ${abaItens === 'acervo' ? 'bg-sage text-white' : 'bg-white text-muted hover:bg-cream-dark'}`}
                                    >
                                        🗃️ Acervo
                                    </button>
                                </div>

                                {/* Aba Catálogo */}
                                {abaItens === 'catalogo' && (
                                    <>
                                        <p className="text-xs text-muted">Para verificar disponibilidade corretamente, preencha as datas primeiro (etapa 3).</p>
                                        <div className="flex gap-2">
                                            <select
                                                value={itemSel}
                                                onChange={async e => { setItemSel(e.target.value); await verificarItem(e.target.value) }}
                                                className="flex-1 rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40"
                                            >
                                                <option value="">Selecionar item...</option>
                                                {itensCatalogo.filter(i => i.ativo).map(i => (
                                                    <option key={i.id} value={i.id}>
                                                        {i.nome} — R${i.preco.toFixed(2).replace('.', ',')}
                                                        {dispInfo[i.id] !== undefined ? ` (${dispInfo[i.id]} disp.)` : ''}
                                                    </option>
                                                ))}
                                            </select>
                                            <input
                                                type="number" min={1} value={qtdSel}
                                                onChange={e => setQtdSel(Number(e.target.value))}
                                                className="w-20 rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40 text-center"
                                            />
                                            <button type="button" onClick={adicionarItem}
                                                className="rounded-xl bg-sage/20 px-3 py-2 text-sage-dark hover:bg-sage/30 transition-colors">
                                                <Plus className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </>
                                )}

                                {/* Aba Acervo */}
                                {abaItens === 'acervo' && (
                                    <>
                                        <p className="text-xs text-muted">Adicione itens extras do acervo físico. Informe o valor a cobrar (pode ser R$ 0).</p>
                                        <div className="flex flex-col gap-2">
                                            <select
                                                value={acervoSel}
                                                onChange={e => setAcervoSel(e.target.value)}
                                                className="w-full rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40"
                                            >
                                                <option value="">Selecionar item do acervo...</option>
                                                {itensAcervo.filter(i => i.ativo).map(i => (
                                                    <option key={i.id} value={i.id}>
                                                        {i.nome} ({i.quantidade} unid.) — {i.categoria}
                                                    </option>
                                                ))}
                                            </select>
                                            <div className="flex gap-2">
                                                <div className="flex-1">
                                                    <label className="mb-1 block text-[10px] text-muted uppercase tracking-wide">Qtd.</label>
                                                    <input
                                                        type="number" min={1} value={acervoQtd}
                                                        onChange={e => setAcervoQtd(Number(e.target.value))}
                                                        className="w-full rounded-xl border border-quartz bg-cream px-3 py-2 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40 text-center"
                                                    />
                                                </div>
                                                <div className="flex-1">
                                                    <label className="mb-1 block text-[10px] text-muted uppercase tracking-wide">Valor unitário (R$)</label>
                                                    <CurrencyInput
                                                        value={acervoPreco}
                                                        onChange={setAcervoPreco}
                                                        className="w-full rounded-xl border border-quartz bg-cream px-3 py-2 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40"
                                                    />
                                                </div>
                                                <div className="flex items-end">
                                                    <button type="button" onClick={adicionarItemAcervo}
                                                        className="rounded-xl bg-sage/20 px-3 py-2 text-sage-dark hover:bg-sage/30 transition-colors">
                                                        <Plus className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>

                            {itens.length > 0 && (
                                <div className="rounded-2xl border border-quartz/40 bg-white p-5">
                                    <h3 className="mb-3 font-medium text-primary">Itens selecionados</h3>
                                    <ul className="space-y-2">
                                        {itens.map(item => (
                                            <li key={item.itemId} className="flex items-center justify-between rounded-xl bg-cream p-3">
                                                <div>
                                                    <p className="text-sm font-medium text-primary">{item.nomeItem}</p>
                                                    <p className="text-xs text-muted">{item.quantidade} × R${item.precoUnitario.toFixed(2).replace('.', ',')}</p>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <MoneyDisplay valor={item.quantidade * item.precoUnitario} tamanho="sm" />
                                                    <button type="button" onClick={() => setItens(prev => prev.filter(i => i.itemId !== item.itemId))}
                                                        className="rounded-lg p-1 hover:bg-red-50 transition-colors">
                                                        <Trash2 className="h-4 w-4 text-red-400" />
                                                    </button>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="mt-3 flex justify-end border-t border-quartz/40 pt-3">
                                        <p className="text-sm text-muted">Total: <MoneyDisplay valor={total} className="text-primary" /></p>
                                    </div>
                                </div>
                            )}

                            <div className="flex gap-2">
                                <button type="button" onClick={() => setEtapa(1)}
                                    className="flex-1 rounded-2xl border border-quartz py-3 text-sm font-medium text-muted hover:bg-cream-dark transition-colors">
                                    Voltar
                                </button>
                                <button type="button" onClick={() => { if (itens.length === 0) { toast.error('Adicione pelo menos um item'); return } setEtapa(3) }}
                                    className="flex-1 rounded-2xl bg-sage py-3 text-sm font-medium text-white hover:bg-sage-dark transition-colors">
                                    Próximo
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Etapa 3 — Datas */}
                    {etapa === 3 && (
                        <div className="rounded-2xl border border-quartz/40 bg-white p-5 space-y-4">
                            <h2 className="font-playfair font-semibold text-primary">Datas e Valores</h2>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Data do Evento *</label>
                                <input {...register('dataEvento')} type="date"
                                    className="w-full rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40" />
                                {errors.dataEvento && <p className="mt-1 text-xs text-red-500">{errors.dataEvento.message}</p>}
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Retirada *</label>
                                    <input {...register('dataRetirada')} type="date"
                                        className="w-full rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40" />
                                    {errors.dataRetirada && <p className="mt-1 text-xs text-red-500">{errors.dataRetirada.message}</p>}
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Devolução *</label>
                                    <input {...register('dataDevolucao')} type="date"
                                        className="w-full rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40" />
                                    {errors.dataDevolucao && <p className="mt-1 text-xs text-red-500">{errors.dataDevolucao.message}</p>}
                                </div>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Local do Evento</label>
                                <input {...register('localEvento')}
                                    className="w-full rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40"
                                    placeholder="Ex: Salão de Festas Primavera" />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Valor Pago (R$)</label>
                                <Controller name="valorPago" control={control} defaultValue={0} render={({ field }) => (
                                    <CurrencyInput
                                        value={field.value ?? 0}
                                        onChange={field.onChange}
                                        className="w-full rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40"
                                        placeholder="R$ 0,00"
                                    />
                                )} />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Observações</label>
                                <textarea {...register('observacoes')} rows={2} className="w-full rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40 resize-none" />
                            </div>
                            <div className="flex gap-2">
                                <button type="button" onClick={() => setEtapa(2)}
                                    className="flex-1 rounded-2xl border border-quartz py-3 text-sm font-medium text-muted hover:bg-cream-dark transition-colors">
                                    Voltar
                                </button>
                                <button type="button" onClick={() => setEtapa(4)}
                                    className="flex-1 rounded-2xl bg-sage py-3 text-sm font-medium text-white hover:bg-sage-dark transition-colors">
                                    Revisar
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Etapa 4 — Resumo */}
                    {etapa === 4 && (
                        <div className="space-y-4">
                            <div className="rounded-2xl border border-quartz/40 bg-white p-5 space-y-4">
                                <h2 className="font-playfair font-semibold text-primary">Resumo da Reserva</h2>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between"><span className="text-muted">Cliente</span><span className="font-medium text-primary">{cliente?.nome}</span></div>
                                    <div className="flex justify-between"><span className="text-muted">Data do Evento</span><span className="font-medium text-primary">{watch('dataEvento')}</span></div>
                                    <div className="flex justify-between"><span className="text-muted">Retirada</span><span className="font-medium text-primary">{watch('dataRetirada')}</span></div>
                                    <div className="flex justify-between"><span className="text-muted">Devolução</span><span className="font-medium text-primary">{watch('dataDevolucao')}</span></div>
                                    {watch('localEvento') && <div className="flex justify-between"><span className="text-muted">Local</span><span className="font-medium text-primary">{watch('localEvento')}</span></div>}
                                </div>
                                <div className="border-t border-quartz/40 pt-3 space-y-1">
                                    {itens.map(i => (
                                        <div key={i.itemId} className="flex justify-between text-sm">
                                            <span className="text-muted">{i.nomeItem} × {i.quantidade}</span>
                                            <MoneyDisplay valor={i.quantidade * i.precoUnitario} tamanho="sm" />
                                        </div>
                                    ))}
                                    <div className="flex justify-between font-medium text-primary border-t border-quartz/40 pt-2 mt-2">
                                        <span>Total</span>
                                        <MoneyDisplay valor={total} />
                                    </div>
                                    <div className="flex justify-between text-sm text-sage-dark">
                                        <span>Valor Pago</span>
                                        <MoneyDisplay valor={valorPago} tamanho="sm" className="text-sage-dark" />
                                    </div>
                                    <div className="flex justify-between text-sm font-semibold text-rose-dark">
                                        <span>Saldo Devedor</span>
                                        <MoneyDisplay valor={Math.max(0, total - valorPago)} tamanho="sm" className="text-rose-dark" />
                                    </div>
                                </div>
                            </div>

                            {total - valorPago < 0 && (
                                <div className="flex items-center gap-2 rounded-xl bg-gold/20 p-3 text-sm text-gold-dark">
                                    <AlertCircle className="h-4 w-4 shrink-0" />
                                    O valor pago é maior que o total. Verifique os valores.
                                </div>
                            )}

                            <div className="flex gap-2">
                                <button type="button" onClick={() => setEtapa(3)}
                                    className="flex-1 rounded-2xl border border-quartz py-3 text-sm font-medium text-muted hover:bg-cream-dark transition-colors">
                                    Voltar
                                </button>
                                <button type="submit" disabled={salvando}
                                    className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-sage py-3 text-sm font-medium text-white hover:bg-sage-dark transition-colors disabled:opacity-60">
                                    {salvando ? <><LoadingSpinner size="sm" className="border-white/40 border-t-white" /> Criando...</> : 'Criar Reserva'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </form>
        </div>
    )
}
