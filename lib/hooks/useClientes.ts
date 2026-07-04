'use client'

import { useState, useEffect, useCallback } from 'react'
import { orderBy } from 'firebase/firestore'
import { getAll, getById, create, update, remove } from '@/lib/firebase/firestore'
import type { Cliente } from '@/types'

const COL = 'clientes'

export function useClientes() {
    const [clientes, setClientes] = useState<Cliente[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const carregar = useCallback(async () => {
        try {
            setLoading(true)
            const dados = await getAll<Cliente>(COL, [orderBy('nome')])
            setClientes(dados)
        } catch (e) {
            setError('Erro ao carregar clientes.')
            console.error(e)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => { carregar() }, [carregar])

    async function criarCliente(dados: Omit<Cliente, 'id' | 'criadoEm'>): Promise<string> {
        const id = await create(COL, dados)
        await carregar()
        return id
    }

    async function atualizarCliente(
        id: string,
        dados: Partial<Omit<Cliente, 'id' | 'criadoEm'>>
    ): Promise<void> {
        await update(COL, id, dados)
        await carregar()
    }

    async function deletarCliente(id: string): Promise<void> {
        await remove(COL, id)
        await carregar()
    }

    async function obterCliente(id: string): Promise<Cliente | null> {
        return getById<Cliente>(COL, id)
    }

    return { clientes, loading, error, carregar, criarCliente, atualizarCliente, deletarCliente, obterCliente }
}
