'use client'

import { useState, useEffect, useCallback } from 'react'
import { orderBy, where } from 'firebase/firestore'
import { getAll, getById, create, update, remove } from '@/lib/firebase/firestore'
import type { Reserva, StatusReserva, ItemReserva, ItemCatalogo } from '@/types'

const COL = 'reservas'

export function useReservas() {
    const [reservas, setReservas] = useState<Reserva[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const carregar = useCallback(async () => {
        try {
            setLoading(true)
            const dados = await getAll<Reserva>(COL, [orderBy('dataEvento', 'desc')])
            setReservas(dados)
        } catch (e) {
            setError('Erro ao carregar reservas.')
            console.error(e)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => { carregar() }, [carregar])

    async function criarReserva(dados: Omit<Reserva, 'id' | 'criadoEm' | 'atualizadoEm'>): Promise<string> {
        const id = await create(COL, dados)
        await carregar()
        return id
    }

    async function atualizarReserva(
        id: string,
        dados: Partial<Omit<Reserva, 'id' | 'criadoEm'>>
    ): Promise<void> {
        await update(COL, id, dados)
        await carregar()
    }

    async function atualizarStatus(id: string, status: StatusReserva): Promise<void> {
        await update(COL, id, { status })
        await carregar()
    }

    async function deletarReserva(id: string): Promise<void> {
        await remove(COL, id)
        await carregar()
    }

    async function obterReserva(id: string): Promise<Reserva | null> {
        return getById<Reserva>(COL, id)
    }

    // Verifica disponibilidade de um item em um período
    async function verificarDisponibilidade(
        itemId: string,
        quantidadeTotal: number,
        dataInicio: Date,
        dataFim: Date,
        reservaExcluirId?: string
    ): Promise<number> {
        const todasReservas = await getAll<Reserva>(COL, [
            where('status', 'not-in', ['cancelada', 'devolvida']),
        ])

        const reservasConflitantes = todasReservas.filter(r => {
            if (reservaExcluirId && r.id === reservaExcluirId) return false
            const inicio = new Date(r.dataRetirada)
            const fim = new Date(r.dataDevolucao)
            // Sobreposição de períodos
            return inicio <= dataFim && fim >= dataInicio
        })

        const quantidadeUsada = reservasConflitantes.reduce((acc, r) => {
            const item = r.itens.find(i => i.itemId === itemId)
            return acc + (item?.quantidade ?? 0)
        }, 0)

        return Math.max(0, quantidadeTotal - quantidadeUsada)
    }

    return {
        reservas,
        loading,
        error,
        carregar,
        criarReserva,
        atualizarReserva,
        atualizarStatus,
        deletarReserva,
        obterReserva,
        verificarDisponibilidade,
    }
}

// Calcula totais de itens de uma reserva
export function calcularTotalReserva(itens: ItemReserva[]): number {
    return itens.reduce((acc, i) => acc + i.quantidade * i.precoUnitario, 0)
}
