'use client'

import { useState, useEffect, useCallback } from 'react'
import { where, orderBy } from 'firebase/firestore'
import { getAll, create, remove } from '@/lib/firebase/firestore'
import type { Reserva, Despesa } from '@/types'

export function useFinanceiro(mes: number, ano: number) {
    const [receitas, setReceitas] = useState<Reserva[]>([])
    const [despesas, setDespesas] = useState<Despesa[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const carregar = useCallback(async () => {
        try {
            setLoading(true)

            // Reservas do mês (considero devolvidas e entregues como receita confirmada)
            const todasReservas = await getAll<Reserva>('reservas', [
                where('status', 'not-in', ['cancelada', 'pendente']),
            ])

            const receitasMes = todasReservas.filter(r => {
                const raw = r.dataEvento as unknown as { toDate?: () => Date }
                const d = typeof raw?.toDate === 'function' ? raw.toDate() : new Date(r.dataEvento as unknown as string)
                return d.getMonth() + 1 === mes && d.getFullYear() === ano
            })

            // Despesas do mês
            const todasDespesas = await getAll<Despesa>('despesas', [
                orderBy('data', 'desc'),
            ])

            const despesasMes = todasDespesas.filter(d => {
                const raw = d.data as unknown as { toDate?: () => Date }
                const dt = typeof raw?.toDate === 'function' ? raw.toDate() : new Date(d.data as unknown as string)
                return dt.getMonth() + 1 === mes && dt.getFullYear() === ano
            })

            setReceitas(receitasMes)
            setDespesas(despesasMes)
        } catch (e) {
            setError('Erro ao carregar financeiro.')
            console.error(e)
        } finally {
            setLoading(false)
        }
    }, [mes, ano])

    useEffect(() => { carregar() }, [carregar])

    const receitaBruta = receitas.reduce((a, r) => a + r.totalValor, 0)
    const totalDespesas = despesas.reduce((a, d) => a + d.valor, 0)
    const lucroLiquido = receitaBruta - totalDespesas

    async function adicionarDespesa(dados: Omit<Despesa, 'id' | 'criadoEm'>): Promise<void> {
        await create('despesas', dados)
        await carregar()
    }

    async function deletarDespesa(id: string): Promise<void> {
        await remove('despesas', id)
        await carregar()
    }

    return {
        receitas,
        despesas,
        receitaBruta,
        totalDespesas,
        lucroLiquido,
        loading,
        error,
        carregar,
        adicionarDespesa,
        deletarDespesa,
    }
}
