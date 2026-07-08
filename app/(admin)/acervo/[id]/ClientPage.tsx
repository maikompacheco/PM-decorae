'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { itemAcervoSchema, type ItemAcervoForm } from '@/lib/schemas'
import { getById, update, remove, getAll } from '@/lib/firebase/firestore'
import { uploadImagem } from '@/lib/firebase/storage'
import ImageUpload from '@/components/ui/ImageUpload'
import PageHeader from '@/components/ui/PageHeader'
import LoadingSpinner, { PageLoading } from '@/components/ui/LoadingSpinner'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import type { ItemAcervo } from '@/types'

const CATEGORIAS_PADRAO = ['Balões', 'Flores', 'Arranjos', 'Iluminação', 'Tecidos', 'Props', 'Mesas', 'Geral']

function resolverIdReal(paramId: string | undefined): string {
    if (paramId && paramId !== '_') return paramId
    if (typeof window !== 'undefined') {
        const partes = window.location.pathname.replace(/\/$/, '').split('/')
        const idx = partes.lastIndexOf('acervo')
        if (idx >= 0 && idx + 1 < partes.length) {
            const candidato = partes[idx + 1]
            if (candidato && candidato !== '_') return candidato
        }
    }
    return ''
}

export default function EditarAcervoPage() {
    const params = useParams<{ id: string }>()
    const router = useRouter()
    const [itemId, setItemId] = useState('')
    const [item, setItem] = useState<ItemAcervo | null>(null)
    const [carregando, setCarregando] = useState(true)
    const [novosArquivos, setNovosArquivos] = useState<File[]>([])
    const [salvando, setSalvando] = useState(false)
    const [fotosExistentes, setFotosExistentes] = useState<string[]>([])
    const [categorias, setCategorias] = useState<string[]>([])
    const [categoriaOutro, setCategoriaOutro] = useState(false)

    const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<ItemAcervoForm>({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        resolver: zodResolver(itemAcervoSchema) as any,
        defaultValues: { quantidade: 1, ativo: true },
    })

    const categoriaAtual = watch('categoria')
    const todasCategorias = Array.from(new Set([...CATEGORIAS_PADRAO, ...categorias])).sort((a, b) => a.localeCompare(b, 'pt-BR'))

    useEffect(() => {
        getAll<ItemAcervo>('acervo', []).then(items => {
            const cats = Array.from(new Set(items.map(i => i.categoria).filter(Boolean)))
            setCategorias(cats)
        }).catch(() => { })
    }, [])

    useEffect(() => {
        const id = resolverIdReal(params?.id)
        if (id) {
            setItemId(id)
        } else {
            setCarregando(false)
        }
    }, [params?.id])

    useEffect(() => {
        if (!itemId) return
        getById<ItemAcervo>('acervo', itemId).then(data => {
            if (data) {
                setItem(data)
                setFotosExistentes(data.fotos ?? [])
                reset({
                    nome: data.nome,
                    descricao: data.descricao ?? '',
                    categoria: data.categoria,
                    quantidade: data.quantidade,
                    observacoes: data.observacoes ?? '',
                    ativo: data.ativo,
                })
            }
        }).finally(() => setCarregando(false))
    }, [itemId, reset])

    async function onSubmit(data: ItemAcervoForm) {
        setSalvando(true)
        try {
            const uploadResults = await Promise.allSettled(
                novosArquivos.map(f => uploadImagem(`acervo/${Date.now()}_${f.name}`, f))
            )
            const novasFotos = uploadResults
                .filter((r): r is PromiseFulfilledResult<string> => r.status === 'fulfilled')
                .map(r => r.value)

            await update('acervo', itemId, {
                ...data,
                fotos: [...fotosExistentes, ...novasFotos],
            })
            toast.success('Item atualizado!')
            router.push('/acervo')
        } catch {
            toast.error('Erro ao salvar. Tente novamente.')
        } finally {
            setSalvando(false)
        }
    }

    async function handleDelete() {
        await remove('acervo', itemId)
        toast.success('Item removido do acervo.')
        router.push('/acervo')
    }

    if (carregando) return <PageLoading />
    if (!item) return (
        <div className="flex flex-col items-center justify-center gap-4 py-20 text-muted">
            <p>Item não encontrado.</p>
            <Link href="/acervo" className="text-sage underline">Voltar ao Acervo</Link>
        </div>
    )

    return (
        <div>
            <PageHeader
                titulo="Editar Item do Acervo"
                acoes={
                    <div className="flex items-center gap-2">
                        <ConfirmDialog
                            titulo="Remover item"
                            descricao={`Deseja remover "${item.nome}" permanentemente?`}
                            onConfirmar={handleDelete}
                        >
                            {abrir => (
                                <button onClick={abrir} className="rounded-xl border border-red-200 px-3 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors">
                                    Remover
                                </button>
                            )}
                        </ConfirmDialog>
                        <Link href="/acervo" className="flex items-center gap-2 rounded-xl border border-quartz px-3 py-2 text-sm text-muted hover:bg-cream-dark transition-colors">
                            <ArrowLeft className="h-4 w-4" /> Voltar
                        </Link>
                    </div>
                }
            />

            <form onSubmit={handleSubmit(onSubmit)} className="mx-auto max-w-2xl space-y-5">
                <div className="rounded-2xl border border-quartz bg-white p-5 shadow-sm space-y-4">
                    <h2 className="font-semibold text-primary">Informações</h2>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-primary">
                            Nome <span className="text-red-500">*</span>
                        </label>
                        <input
                            {...register('nome')}
                            className="w-full rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40"
                        />
                        {errors.nome && <p className="mt-1 text-xs text-red-500">{errors.nome.message}</p>}
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-primary">Descrição</label>
                        <textarea
                            {...register('descricao')}
                            rows={3}
                            className="w-full rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40 resize-none"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-primary">Categoria</label>
                            {categoriaOutro ? (
                                <div className="flex gap-2">
                                    <input
                                        {...register('categoria')}
                                        placeholder="Nova categoria"
                                        autoFocus
                                        className="flex-1 rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40"
                                    />
                                    <button type="button" onClick={() => { setCategoriaOutro(false); setValue('categoria', '') }}
                                        className="rounded-xl border border-quartz px-3 py-2 text-sm text-muted hover:bg-cream-dark">✕</button>
                                </div>
                            ) : (
                                <select
                                    value={categoriaAtual || ''}
                                    onChange={e => {
                                        if (e.target.value === '__outro__') { setCategoriaOutro(true); setValue('categoria', '') }
                                        else setValue('categoria', e.target.value)
                                    }}
                                    className="w-full appearance-none cursor-pointer rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40"
                                >
                                    <option value="">Selecionar...</option>
                                    {todasCategorias.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                                    <option value="__outro__">+ Nova categoria</option>
                                </select>
                            )}
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-primary">
                                Quantidade <span className="text-red-500">*</span>
                            </label>
                            <input
                                {...register('quantidade')}
                                type="number"
                                min={1}
                                className="w-full rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40"
                            />
                            {errors.quantidade && <p className="mt-1 text-xs text-red-500">{errors.quantidade.message}</p>}
                        </div>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-primary">Observações</label>
                        <textarea
                            {...register('observacoes')}
                            rows={2}
                            className="w-full rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40 resize-none"
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <label className="text-sm font-medium text-primary">Item ativo</label>
                        <input type="checkbox" {...register('ativo')} className="h-4 w-4 rounded border-quartz accent-sage" />
                    </div>
                </div>

                {/* Fotos */}
                <div className="rounded-2xl border border-quartz bg-white p-5 shadow-sm space-y-3">
                    <h2 className="font-semibold text-primary">Fotos</h2>
                    <ImageUpload
                        arquivos={novosArquivos}
                        onArquivosChange={setNovosArquivos}
                        fotos={fotosExistentes}
                        onFotosChange={setFotosExistentes}
                    />
                </div>

                <div className="flex justify-end gap-3">
                    <Link href="/acervo" className="rounded-xl border border-quartz px-5 py-2.5 text-sm font-medium text-muted hover:bg-cream-dark transition-colors">
                        Cancelar
                    </Link>
                    <button
                        type="submit"
                        disabled={salvando}
                        className="flex items-center gap-2 rounded-xl bg-sage px-5 py-2.5 text-sm font-medium text-white hover:bg-sage-dark transition-colors disabled:opacity-60 shadow-sm"
                    >
                        {salvando ? <LoadingSpinner size="sm" /> : null}
                        {salvando ? 'Salvando...' : 'Salvar Alterações'}
                    </button>
                </div>
            </form>
        </div>
    )
}
