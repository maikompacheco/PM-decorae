'use client'

import { useState, useEffect, useCallback } from 'react'
import { orderBy } from 'firebase/firestore'
import { getAll, getById, create, update, remove } from '@/lib/firebase/firestore'
import { uploadImagem } from '@/lib/firebase/storage'
import type { ProjetoDigital, StatusProjeto } from '@/types'

const COL = 'projetos-digitais'

export function useProjetosDigitais() {
    const [projetos, setProjetos] = useState<ProjetoDigital[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const carregar = useCallback(async () => {
        try {
            setLoading(true)
            const dados = await getAll<ProjetoDigital>(COL, [orderBy('criadoEm', 'desc')])
            setProjetos(dados)
        } catch (e) {
            setError('Erro ao carregar projetos.')
            console.error(e)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => { carregar() }, [carregar])

    async function criarProjeto(
        dados: Omit<ProjetoDigital, 'id' | 'criadoEm' | 'atualizadoEm'>,
        arquivos: File[]
    ): Promise<string> {
        const uploadResults = await Promise.allSettled(
            arquivos.map(arquivo =>
                uploadImagem(`projetos-digitais/${Date.now()}_${arquivo.name}`, arquivo)
            )
        )
        const fotos = uploadResults
            .filter((r): r is PromiseFulfilledResult<string> => r.status === 'fulfilled')
            .map(r => r.value)

        if (uploadResults.some(r => r.status === 'rejected')) {
            const { toast } = await import('sonner')
            toast.warning('Algumas imagens não puderam ser enviadas.')
        }

        const id = await create(COL, { ...dados, fotos, atualizadoEm: new Date() })
        await carregar()
        return id
    }

    async function atualizarProjeto(
        id: string,
        dados: Partial<Omit<ProjetoDigital, 'id' | 'criadoEm'>>,
        novosArquivos: File[] = []
    ): Promise<void> {
        const uploadResults = await Promise.allSettled(
            novosArquivos.map(arquivo =>
                uploadImagem(`projetos-digitais/${Date.now()}_${arquivo.name}`, arquivo)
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

        await update(COL, id, { ...dadosSalvar, atualizadoEm: new Date() })
        setProjetos(prev => prev.map(p => p.id === id ? { ...p, ...dadosSalvar } as ProjetoDigital : p))
    }

    async function atualizarStatus(id: string, status: StatusProjeto): Promise<void> {
        await update(COL, id, { status, atualizadoEm: new Date() })
        setProjetos(prev => prev.map(p => p.id === id ? { ...p, status } : p))
    }

    async function obterProjeto(id: string): Promise<ProjetoDigital | null> {
        return getById<ProjetoDigital>(COL, id)
    }

    async function deletarProjeto(id: string): Promise<void> {
        await remove(COL, id)
        setProjetos(prev => prev.filter(p => p.id !== id))
    }

    return { projetos, loading, error, criarProjeto, atualizarProjeto, atualizarStatus, obterProjeto, deletarProjeto, recarregar: carregar }
}
