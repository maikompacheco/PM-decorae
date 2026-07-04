'use client'

import { useState, useEffect, useCallback } from 'react'
import { orderBy } from 'firebase/firestore'
import { getAll, getById, create, update, remove } from '@/lib/firebase/firestore'
import { uploadImagem } from '@/lib/firebase/storage'
import type { ItemCatalogo } from '@/types'

const COL = 'catalogo'

export function useCatalogo() {
    const [itens, setItens] = useState<ItemCatalogo[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const carregar = useCallback(async () => {
        try {
            setLoading(true)
            const dados = await getAll<ItemCatalogo>(COL, [orderBy('nome')])
            setItens(dados)
        } catch (e) {
            setError('Erro ao carregar catálogo.')
            console.error(e)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => { carregar() }, [carregar])

    async function criarItem(
        dados: Omit<ItemCatalogo, 'id'>,
        arquivos: File[]
    ): Promise<string> {
        // Upload em paralelo — muito mais rápido que sequencial
        const uploadResults = await Promise.allSettled(
            arquivos.map(arquivo =>
                uploadImagem(`catalogo/${Date.now()}_${arquivo.name}`, arquivo)
            )
        )
        const fotos = uploadResults
            .filter((r): r is PromiseFulfilledResult<string> => r.status === 'fulfilled')
            .map(r => r.value)

        if (uploadResults.some(r => r.status === 'rejected')) {
            const { toast } = await import('sonner')
            toast.warning('Algumas fotos não puderam ser enviadas.')
        }

        const id = await create(COL, { ...dados, fotos })

        // Update otimista: insere na lista local sem re-buscar tudo
        const novoItem: ItemCatalogo = {
            ...dados, fotos, id,
            quantidadeTotal: dados.quantidadeTotal,
        } as ItemCatalogo
        setItens(prev => [...prev, novoItem].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')))
        return id
    }

    async function atualizarItem(
        id: string,
        dados: Partial<Omit<ItemCatalogo, 'id'>>,
        novosArquivos: File[] = []
    ): Promise<void> {
        // Upload em paralelo
        const uploadResults = await Promise.allSettled(
            novosArquivos.map(arquivo =>
                uploadImagem(`catalogo/${Date.now()}_${arquivo.name}`, arquivo)
            )
        )
        const novasFotos = uploadResults
            .filter((r): r is PromiseFulfilledResult<string> => r.status === 'fulfilled')
            .map(r => r.value)

        if (uploadResults.some(r => r.status === 'rejected')) {
            const { toast } = await import('sonner')
            toast.warning('Algumas fotos não puderam ser enviadas. Verifique sua conexão.')
        }

        // Só atualiza fotos se foram explicitamente passadas ou há novas fotos
        // (evita apagar fotos existentes em updates parciais como toggleAtivo)
        const dadosSalvar: Record<string, unknown> = { ...dados }
        if (dados.fotos !== undefined || novasFotos.length > 0) {
            dadosSalvar.fotos = [...(dados.fotos ?? []), ...novasFotos]
        } else {
            delete dadosSalvar.fotos
        }

        await update(COL, id, dadosSalvar)

        // Update otimista: atualiza item na lista local
        setItens(prev =>
            prev.map(item => item.id === id ? { ...item, ...dadosSalvar } as ItemCatalogo : item)
        )
    }

    async function deletarItem(id: string): Promise<void> {
        await remove(COL, id)
        // Update otimista: remove da lista local
        setItens(prev => prev.filter(item => item.id !== id))
    }

    async function obterItem(id: string): Promise<ItemCatalogo | null> {
        return getById<ItemCatalogo>(COL, id)
    }

    return { itens, loading, error, carregar, criarItem, atualizarItem, deletarItem, obterItem }
}
