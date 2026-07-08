'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { CalendarDays, TrendingUp, TrendingDown, DollarSign, Clock, Package, ArrowRight, Flower2 } from 'lucide-react'
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'
import { getAll } from '@/lib/firebase/firestore'
import { PageLoading } from '@/components/ui/LoadingSpinner'
import StatusBadge from '@/components/ui/StatusBadge'
import MoneyDisplay from '@/components/ui/MoneyDisplay'
import PageHeader from '@/components/ui/PageHeader'
import { formatarData } from '@/lib/utils/formatters'
import type { Reserva, ItemCatalogo, Despesa } from '@/types'
import { orderBy, where } from 'firebase/firestore'
import { subMonths, startOfMonth, endOfMonth, format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface GraficoData { mes: string; receita: number }

function MetricaCard({
    titulo, valor, icone: Icon, cor, link,
}: {
    titulo: string
    valor: string | number
    icone: React.ElementType
    cor: string
    link?: string
}) {
    const Wrapper = link ? Link : 'div'
    return (
        <Wrapper
            href={link ?? '#'}
            className={`flex flex-col gap-3 rounded-2xl border border-quartz/40 bg-white p-4 shadow-sm active:shadow-md transition-shadow ${link ? 'cursor-pointer' : ''}`}
        >
            <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${cor}`}>
                <Icon className="h-4 w-4" />
            </div>
            <div>
                <p className="text-[11px] font-medium text-muted uppercase tracking-wide leading-tight">{titulo}</p>
                <p className="font-playfair text-xl font-bold text-primary mt-0.5">{valor}</p>
            </div>
        </Wrapper>
    )
}

export default function DashboardPage() {
    const [reservas, setReservas] = useState<Reserva[]>([])
    const [catalogo, setCatalogo] = useState<ItemCatalogo[]>([])
    const [grafico, setGrafico] = useState<GraficoData[]>([])
    const [totalDespesasMes, setTotalDespesasMes] = useState(0)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function carregar() {
            const [res, cat, desp] = await Promise.all([
                getAll<Reserva>('reservas', [orderBy('dataEvento', 'desc')]),
                getAll<ItemCatalogo>('catalogo', [where('ativo', '==', true)]),
                getAll<Despesa>('despesas', [orderBy('data', 'desc')]),
            ])
            setReservas(res)
            setCatalogo(cat)
            const iniMesAtual = startOfMonth(new Date())
            const fimMesAtual = endOfMonth(new Date())
            const despMes = desp.filter(d => {
                const dt = d.data instanceof Date ? d.data : new Date(d.data as unknown as string)
                return dt >= iniMesAtual && dt <= fimMesAtual
            })
            setTotalDespesasMes(despMes.reduce((a, d) => a + d.valor, 0))

            // Gráfico: últimos 6 meses
            const hoje = new Date()
            const dados: GraficoData[] = Array.from({ length: 6 }).map((_, i) => {
                const mes = subMonths(hoje, 5 - i)
                const ini = startOfMonth(mes)
                const fim = endOfMonth(mes)
                const receita = res
                    .filter(r => {
                        const d = new Date(r.dataEvento)
                        return d >= ini && d <= fim && r.status !== 'cancelada'
                    })
                    .reduce((a, r) => a + r.totalValor, 0)
                return { mes: format(mes, 'MMM', { locale: ptBR }), receita }
            })
            setGrafico(dados)
            setLoading(false)
        }
        carregar()
    }, [])

    if (loading) return <PageLoading />

    const agora = new Date()
    const iniMes = startOfMonth(agora)
    const fimMes = endOfMonth(agora)
    const reservasMes = reservas.filter(r => new Date(r.dataEvento) >= iniMes && new Date(r.dataEvento) <= fimMes)
    const receitaMes = reservasMes.filter(r => r.status !== 'cancelada').reduce((a, r) => a + r.totalValor, 0)
    const pendentes = reservas.filter(r => r.status === 'pendente').length
    const proximas7Dias = reservas
        .filter(r => {
            const d = new Date(r.dataEvento)
            const limite = new Date(agora); limite.setDate(agora.getDate() + 7)
            return d >= agora && d <= limite && r.status !== 'cancelada'
        })
        .slice(0, 5)

    return (
        <div>
            <PageHeader
                titulo="Dashboard"
                descricao="Visão geral do seu negócio"
            />

            {/* Métricas */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 mb-6">
                <MetricaCard
                    titulo="Reservas do Mês"
                    valor={reservasMes.length}
                    icone={CalendarDays}
                    cor="bg-sage/20 text-sage-dark"
                    link="/reservas"
                />
                <MetricaCard
                    titulo="Receita do Mês"
                    valor={new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', notation: 'compact' }).format(receitaMes)}
                    icone={TrendingUp}
                    cor="bg-gold/30 text-gold-dark"
                    link="/financeiro"
                />
                <MetricaCard
                    titulo="Despesas do Mês"
                    valor={new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', notation: 'compact' }).format(totalDespesasMes)}
                    icone={TrendingDown}
                    cor="bg-rose/20 text-rose-dark"
                    link="/financeiro"
                />
                <MetricaCard
                    titulo="Lucro do Mês"
                    valor={new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', notation: 'compact' }).format(receitaMes - totalDespesasMes)}
                    icone={DollarSign}
                    cor="bg-sage/30 text-sage-dark"
                    link="/financeiro"
                />
                <MetricaCard
                    titulo="Pendentes"
                    valor={pendentes}
                    icone={Clock}
                    cor="bg-quartz/30 text-quartz-dark"
                    link="/reservas"
                />
                <MetricaCard
                    titulo="Itens no Catálogo"
                    valor={catalogo.length}
                    icone={Package}
                    cor="bg-quartz/30 text-quartz-dark"
                    link="/catalogo"
                />
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
                {/* Próximas Reservas */}
                <div className="lg:col-span-1 rounded-2xl border border-quartz/40 bg-white p-5 shadow-sm">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="font-playfair font-semibold text-primary">Próximos 7 Dias</h2>
                        <Link href="/reservas" className="flex items-center gap-1 text-xs text-sage-dark hover:underline">
                            Ver todas <ArrowRight className="h-3 w-3" />
                        </Link>
                    </div>
                    {proximas7Dias.length === 0 ? (
                        <div className="flex flex-col items-center py-8 text-center">
                            <Flower2 className="h-8 w-8 text-rose/40 mb-2" />
                            <p className="text-sm text-muted">Nenhum evento nos próximos 7 dias</p>
                        </div>
                    ) : (
                        <ul className="space-y-3">
                            {proximas7Dias.map(r => (
                                <li key={r.id}>
                                    <Link href={`/reservas/${r.id}`} className="flex items-start justify-between gap-2 rounded-xl p-2 hover:bg-cream transition-colors">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium text-primary">{r.nomeCliente}</p>
                                            <p className="text-xs text-muted">{formatarData(r.dataEvento)}</p>
                                        </div>
                                        <StatusBadge status={r.status} />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Gráfico */}
                <div className="lg:col-span-2 rounded-2xl border border-quartz/40 bg-white p-5 shadow-sm">
                    <h2 className="mb-4 font-playfair font-semibold text-primary">Receita — Últimos 6 Meses</h2>
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={grafico} barSize={28}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#D4C5C7" vertical={false} />
                            <XAxis dataKey="mes" tick={{ fontSize: 12, fill: '#7C6B6F' }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 12, fill: '#7C6B6F' }} axisLine={false} tickLine={false}
                                tickFormatter={v => `R$${(v / 1000).toFixed(0)}k`} />
                            <Tooltip
                                formatter={(v) => [new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(v ?? 0)), 'Receita']}
                                contentStyle={{ borderRadius: 12, border: '1px solid #D4C5C7', fontFamily: 'var(--font-inter)' }}
                            />
                            <Bar dataKey="receita" fill="#B2C9AD" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    )
}
