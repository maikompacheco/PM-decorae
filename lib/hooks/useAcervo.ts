'use client'

import { useState, useEffect, useCallback } from 'react'
import { orderBy } from 'firebase/firestore'
import { getAll, create, update, remove } from '@/lib/firebase/firestore'
import { uploadImagem } from '@/lib/firebase/storage'
import type { ItemAcervo } from '@/types'

const COL = 'acervo'

export function useAcervo() {
    const [itens, setItens] = useState<ItemAcervo[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const carregar = useCallback(async () => {
        try {
            setLoading(true)
            const dados = await getAll<ItemAcervo>(COL, [orderBy('nome')])
            setItens(dados)
        } catch (e) {
            setError('Erro ao carregar acervo.')
            console.error(e)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => { carregar() }, [carregar])

    async function criarItem(
        dados: Omit<ItemAcervo, 'id' | 'criadoEm'>,
        arquivos: File[]
    ): Promise<string> {
        const uploadResults = await Promise.allSettled(
            arquivos.map(arquivo =>
                uploadImagem(`acervo/${Date.now()}_${arquivo.name}`, arquivo)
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
        setItens(prev => [...prev, { ...dados, fotos, id, criadoEm: new Date() }].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')))
        return id
    }

    async function atualizarItem(
        id: string,
        dados: Partial<Omit<ItemAcervo, 'id' | 'criadoEm'>>,
        novosArquivos: File[] = []
    ): Promise<void> {
        const uploadResults = await Promise.allSettled(
            novosArquivos.map(arquivo =>
                uploadImagem(`acervo/${Date.now()}_${arquivo.name}`, arquivo)
            )
        )
        const novasFotos = uploadResults
            .filter((r): r is PromiseFulfilledResult<string> => r.status === 'fulfilled')
            .map(r => r.value)

        const dadosSalvar: Record<string, unknown> = { ...dados }
        if (dados.fotos !== undefined || novasFotos.length > 0) {
            dadosSalvar.fotos = [...(dados.fotos ?? []), ...novasFotos]
        } else {
            delete dadosSalvar.fotos
        }

        await update(COL, id, dadosSalvar)
        setItens(prev => prev.map(item => item.id === id ? { ...item, ...dadosSalvar } as ItemAcervo : item))
    }

    async function deletarItem(id: string): Promise<void> {
        await remove(COL, id)
        setItens(prev => prev.filter(i => i.id !== id))
    }

    return { itens, loading, error, criarItem, atualizarItem, deletarItem, recarregar: carregar }
}
