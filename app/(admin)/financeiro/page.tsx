'use client'

import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Plus, Trash2, TrendingUp, TrendingDown, DollarSign, ChevronLeft, ChevronRight } from 'lucide-react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useFinanceiro } from '@/lib/hooks/useFinanceiro'
import { despesaSchema, type DespesaForm } from '@/lib/schemas'
import PageHeader from '@/components/ui/PageHeader'
import MoneyDisplay from '@/components/ui/MoneyDisplay'
import CurrencyInput from '@/components/ui/CurrencyInput'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import LoadingSpinner, { PageLoading } from '@/components/ui/LoadingSpinner'
import { formatarData, mesAnoLabel } from '@/lib/utils/formatters'

function SeletorMes({ mes, ano, onChange }: { mes: number; ano: number; onChange: (m: number, a: number) => void }) {
    function navegar(delta: number) {
        let novoMes = mes + delta
        let novoAno = ano
        if (novoMes > 12) { novoMes = 1; novoAno++ }
        if (novoMes < 1) { novoMes = 12; novoAno-- }
        onChange(novoMes, novoAno)
    }
    return (
        <div className="flex items-center gap-2">
            <button onClick={() => navegar(-1)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-quartz hover:bg-cream-dark transition-colors">
                <ChevronLeft className="h-4 w-4 text-primary" />
            </button>
            <span className="font-playfair font-semibold text-primary capitalize min-w-[140px] text-center text-sm sm:text-base">
                {mesAnoLabel(mes, ano)}
            </span>
            <button onClick={() => navegar(1)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-quartz hover:bg-cream-dark transition-colors">
                <ChevronRight className="h-4 w-4 text-primary" />
            </button>
        </div>
    )
}

export default function FinanceiroPage() {
    const hoje = new Date()
    const [mes, setMes] = useState(hoje.getMonth() + 1)
    const [ano, setAno] = useState(hoje.getFullYear())
    const [modalDespesa, setModalDespesa] = useState(false)
    const [salvando, setSalvando] = useState(false)

    const { receitas, despesas, receitaBruta, totalDespesas, lucroLiquido, loading, adicionarDespesa, deletarDespesa } = useFinanceiro(mes, ano)

    const { register, handleSubmit, reset, control, formState: { errors } } = useForm<DespesaForm>({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        resolver: zodResolver(despesaSchema) as any,
    })

    if (loading) return <PageLoading />

    const dadosPizza = [
        { name: 'Receita', value: receitaBruta, cor: '#B2C9AD' },
        { name: 'Despesas', value: totalDespesas, cor: '#F4C2C2' },
    ].filter(d => d.value > 0)

    function parseDataLocal(isoDate: string): Date {
        const [ano, mes, dia] = isoDate.split('-').map(Number)
        return new Date(ano, mes - 1, dia)
    }

    async function onSubmit(data: DespesaForm) {
        setSalvando(true)
        try {
            await adicionarDespesa({
                descricao: data.descricao,
                valor: data.valor,
                categoria: 'Outros',
                data: parseDataLocal(data.data),
            })
            toast.success('Despesa registrada!')
            reset()
            setModalDespesa(false)
        } catch {
            toast.error('Erro ao salvar despesa.')
        } finally {
            setSalvando(false)
        }
    }

    function exportarCSV() {
        const linhas = [
            ['Tipo', 'Descrição', 'Valor', 'Data'],
            ...receitas.map(r => ['Receita', r.nomeCliente, r.totalValor.toFixed(2), formatarData(r.dataEvento)]),
            ...despesas.map(d => ['Despesa', d.descricao, (-d.valor).toFixed(2), formatarData(d.data)]),
        ]
        const csv = linhas.map(l => l.join(';')).join('\n')
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a'); a.href = url; a.download = `financeiro-${mes}-${ano}.csv`; a.click()
        URL.revokeObjectURL(url)
    }

    return (
        <div>
            <PageHeader
                titulo="Financeiro"
                descricao="Controle suas receitas e despesas"
                acoes={
                    <div className="flex gap-2">
                        <button onClick={exportarCSV}
                            className="rounded-xl border border-quartz px-3 py-2 text-sm font-medium text-muted hover:bg-cream-dark transition-colors">
                            Exportar CSV
                        </button>
                        <button onClick={() => setModalDespesa(true)}
                            className="flex items-center gap-2 rounded-xl bg-sage px-4 py-2 text-sm font-medium text-white hover:bg-sage-dark transition-colors shadow-sm">
                            <Plus className="h-4 w-4" /> Despesa
                        </button>
                    </div>
                }
            />

            <div className="mb-6"><SeletorMes mes={mes} ano={ano} onChange={(m, a) => { setMes(m); setAno(a) }} /></div>

            {/* Cards de Resumo */}
            <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                    { label: 'Receita Bruta', valor: receitaBruta, icone: TrendingUp, cor: 'bg-sage/20 text-sage-dark' },
                    { label: 'Despesas', valor: totalDespesas, icone: TrendingDown, cor: 'bg-rose/20 text-rose-dark' },
                    { label: 'Lucro Líquido', valor: lucroLiquido, icone: DollarSign, cor: 'bg-gold/20 text-gold-dark' },
                ].map(({ label, valor, icone: Icon, cor }) => (
                    <div key={label} className="flex items-center gap-3 rounded-2xl border border-quartz/40 bg-white p-4 shadow-sm">
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${cor}`}>
                            <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs text-muted">{label}</p>
                            <MoneyDisplay valor={valor} tamanho="md" className={valor < 0 ? 'text-red-500' : 'text-primary'} />
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                {/* Gráfico */}
                {dadosPizza.length > 0 && (
                    <div className="rounded-2xl border border-quartz/40 bg-white p-5">
                        <h2 className="mb-4 font-playfair font-semibold text-primary">Distribuição</h2>
                        <ResponsiveContainer width="100%" height={200}>
                            <PieChart>
                                <Pie data={dadosPizza} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}>
                                    {dadosPizza.map(entry => <Cell key={entry.name} fill={entry.cor} />)}
                                </Pie>
                                <Tooltip formatter={(v) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(v ?? 0))} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                )}

                {/* Receitas */}
                <div className={`rounded-2xl border border-quartz/40 bg-white p-5 ${dadosPizza.length === 0 ? 'lg:col-span-2' : ''}`}>
                    <h2 className="mb-4 font-playfair font-semibold text-primary">Receitas do Mês</h2>
                    {receitas.length === 0 ? (
                        <p className="py-8 text-center text-sm text-muted">Sem receitas neste mês</p>
                    ) : (
                        <ul className="space-y-2 max-h-64 overflow-y-auto">
                            {receitas.map(r => (
                                <li key={r.id} className="flex items-center justify-between rounded-xl bg-cream p-3">
                                    <div>
                                        <p className="text-sm font-medium text-primary">{r.nomeCliente}</p>
                                        <p className="text-xs text-muted">{formatarData(r.dataEvento)}</p>
                                    </div>
                                    <MoneyDisplay valor={r.totalValor} tamanho="sm" className="text-sage-dark" />
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

            {/* Despesas */}
            <div className="mt-4 rounded-2xl border border-quartz/40 bg-white p-5">
                <h2 className="mb-4 font-playfair font-semibold text-primary">Despesas do Mês</h2>
                {despesas.length === 0 ? (
                    <p className="py-8 text-center text-sm text-muted">Sem despesas registradas neste mês</p>
                ) : (
                    <ul className="space-y-2">
                        {despesas.map(d => (
                            <li key={d.id} className="flex items-center justify-between rounded-xl bg-cream p-3">
                                <div>
                                    <p className="text-sm font-medium text-primary">{d.descricao}</p>
                                    <p className="text-xs text-muted">{d.categoria} · {formatarData(d.data)}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <MoneyDisplay valor={d.valor} tamanho="sm" className="text-rose-dark" />
                                    <ConfirmDialog
                                        titulo="Excluir despesa?"
                                        descricao={`"${d.descricao}" será removida.`}
                                        labelConfirmar="Excluir"
                                        onConfirmar={async () => { await deletarDespesa(d.id); toast.success('Despesa removida') }}
                                    >
                                        {abrir => (
                                            <button onClick={abrir} className="rounded-lg p-1 hover:bg-red-50 transition-colors">
                                                <Trash2 className="h-4 w-4 text-red-400" />
                                            </button>
                                        )}
                                    </ConfirmDialog>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {/* Modal Despesa */}
            {modalDespesa && (
                <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setModalDespesa(false)} />
                    <div className="relative w-full max-w-md rounded-t-2xl sm:rounded-2xl bg-cream p-6 shadow-xl animate-fade-in">
                        <h2 className="mb-5 font-playfair text-xl font-semibold text-primary">Nova Despesa</h2>
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                            <div>
                                <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Descrição *</label>
                                <input {...register('descricao')} className="w-full rounded-xl border border-quartz bg-white px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40" />
                                {errors.descricao && <p className="mt-1 text-xs text-red-500">{errors.descricao.message}</p>}
                            </div>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Valor *</label>
                                    <Controller name="valor" control={control} render={({ field }) => (
                                        <CurrencyInput
                                            value={field.value ?? 0}
                                            onChange={field.onChange}
                                            className="w-full rounded-xl border border-quartz bg-white px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40"
                                            placeholder="R$ 0,00"
                                        />
                                    )} />
                                    {errors.valor && <p className="mt-1 text-xs text-red-500">{errors.valor.message}</p>}
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Data *</label>
                                    <input {...register('data')} type="date" className="w-full rounded-xl border border-quartz bg-white px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40" />
                                    {errors.data && <p className="mt-1 text-xs text-red-500">{errors.data.message}</p>}
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => { setModalDespesa(false); reset() }}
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
