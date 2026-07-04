'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { ArrowLeft, Plus, X, Star } from 'lucide-react'
import Link from 'next/link'
import { itemCatalogoSchema, type ItemCatalogoForm } from '@/lib/schemas'
import { getById, update, remove, getAll } from '@/lib/firebase/firestore'
import { uploadImagem } from '@/lib/firebase/storage'
import ImageUpload from '@/components/ui/ImageUpload'
import CurrencyInput from '@/components/ui/CurrencyInput'
import PageHeader from '@/components/ui/PageHeader'
import LoadingSpinner, { PageLoading } from '@/components/ui/LoadingSpinner'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import type { ItemCatalogo } from '@/types'

const TIPOS_PROJETO = [
    'É só um bolinho',
    'Pocket',
    'Parabéns',
    'Balãozinho',
    'Confete',
]

/** Extrai o ID real da URL — necessário no export estático onde useParams pode retornar '_' */
function resolverIdReal(paramId: string | undefined): string {
    if (paramId && paramId !== '_') return paramId
    if (typeof window !== 'undefined') {
        const partes = window.location.pathname.replace(/\/$/, '').split('/')
        const idx = partes.lastIndexOf('catalogo')
        if (idx >= 0 && idx + 1 < partes.length) {
            const candidato = partes[idx + 1]
            if (candidato && candidato !== '_') return candidato
        }
    }
    return ''
}

export default function EditarCatalogoPage() {
    const params = useParams<{ id: string }>()
    const router = useRouter()
    const [itemId, setItemId] = useState('')
    const [item, setItem] = useState<ItemCatalogo | null>(null)
    const [carregando, setCarregando] = useState(true)
    const [novosArquivos, setNovosArquivos] = useState<File[]>([])
    const [tagInput, setTagInput] = useState('')
    const [salvando, setSalvando] = useState(false)
    const [fotosExistentes, setFotosExistentes] = useState<string[]>([])
    const [categorias, setCategorias] = useState<string[]>([])
    const [categoriaOutro, setCategoriaOutro] = useState(false)

    const { register, handleSubmit, control, watch, setValue, reset, formState: { errors } } = useForm<ItemCatalogoForm>({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        resolver: zodResolver(itemCatalogoSchema) as any,
        defaultValues: { preco: 0, quantidadeTotal: 1, tags: [], ativo: true },
    })

    const tags = watch('tags') ?? []
    const categoriaAtual = watch('categoria')
    const todasCategorias = Array.from(new Set([...categorias, 'Projetos Prontos'])).sort((a, b) => a.localeCompare(b, 'pt-BR'))

    // Resolve o ID real (useParams pode retornar '_' no export estático)
    useEffect(() => {
        getAll<ItemCatalogo>('catalogo', []).then(items => {
            const cats = Array.from(new Set(items.map(i => i.categoria).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'pt-BR'))
            setCategorias(cats)
        }).catch(() => { })
    }, [])

    // Resolve o ID real (useParams pode retornar '_' no export estático)
    useEffect(() => {
        const id = resolverIdReal(params?.id)
        if (id) {
            setItemId(id)
        } else {
            setCarregando(false)
        }
    }, [params?.id])

    // Busca os dados do item quando o ID estiver disponível
    useEffect(() => {
        if (!itemId) return
        setCarregando(true)
        getById<ItemCatalogo>('catalogo', itemId)
            .then(data => {
                if (data) {
                    setItem(data)
                    reset({
                        nome: data.nome,
                        descricao: data.descricao ?? '',
                        categoria: data.categoria,
                        subcategoria: data.subcategoria ?? '',
                        preco: data.preco ?? 0,
                        quantidadeTotal: data.quantidadeTotal,
                        tags: data.tags ?? [],
                        ativo: data.ativo ?? true,
                    })
                    setFotosExistentes(data.fotos ?? [])
                }
                setCarregando(false)
            })
            .catch(err => {
                console.error('Erro ao carregar item:', err)
                toast.error('Não foi possível carregar o item.')
                setCarregando(false)
            })
    }, [itemId, reset])

    function definirCapaFoto(index: number) {
        setFotosExistentes(prev => {
            const arr = [...prev]
            const [capa] = arr.splice(index, 1)
            return [capa, ...arr]
        })
    }

    function removerFotoExistente(index: number) {
        setFotosExistentes(prev => prev.filter((_, i) => i !== index))
    }

    function adicionarTag() {
        const t = tagInput.trim().toLowerCase()
        if (t && !tags.includes(t)) setValue('tags', [...tags, t])
        setTagInput('')
    }

    async function onSubmit(data: ItemCatalogoForm) {
        if (!itemId) return
        setSalvando(true)
        try {
            // Upload de novas fotos em paralelo
            const uploadResults = await Promise.allSettled(
                novosArquivos.map(arquivo =>
                    uploadImagem(`catalogo/${Date.now()}_${arquivo.name}`, arquivo)
                )
            )
            const novasFotos = uploadResults
                .filter((r): r is PromiseFulfilledResult<string> => r.status === 'fulfilled')
                .map(r => r.value)

            if (uploadResults.some(r => r.status === 'rejected')) {
                toast.warning('Algumas fotos não puderam ser enviadas.')
            }

            const fotosFinais = [...fotosExistentes, ...novasFotos]
            await update('catalogo', itemId, { ...data, fotos: fotosFinais })
            toast.success('Item atualizado!')
            router.push('/catalogo')
        } catch {
            toast.error('Erro ao salvar. Tente novamente.')
        } finally {
            setSalvando(false)
        }
    }

    if (carregando) return <PageLoading />

    if (!item) return (
        <div className="flex flex-col items-center py-16 text-center">
            <p className="font-playfair text-lg text-primary mb-2">Item não encontrado</p>
            <p className="text-sm text-muted mb-4">Este item pode ter sido removido.</p>
            <Link href="/catalogo"
                className="rounded-xl bg-sage px-4 py-2 text-sm font-medium text-white hover:bg-sage-dark transition-colors">
                Voltar ao Catálogo
            </Link>
        </div>
    )

    return (
        <div>
            <PageHeader
                titulo="Editar Item"
                acoes={
                    <div className="flex gap-2">
                        <ConfirmDialog
                            titulo="Excluir item?"
                            descricao={`"${item?.nome}" será removido permanentemente.`}
                            labelConfirmar="Excluir"
                            onConfirmar={async () => {
                                await remove('catalogo', itemId)
                                toast.success('Item excluído')
                                router.push('/catalogo')
                            }}
                        >
                            {abrir => (
                                <button onClick={abrir}
                                    className="rounded-xl border border-red-200 px-3 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors">
                                    Excluir
                                </button>
                            )}
                        </ConfirmDialog>
                        <Link href="/catalogo" className="flex items-center gap-2 rounded-xl border border-quartz px-3 py-2 text-sm text-muted hover:bg-cream-dark transition-colors">
                            <ArrowLeft className="h-4 w-4" /> Voltar
                        </Link>
                    </div>
                }
            />

            <form onSubmit={handleSubmit(onSubmit)} className="mx-auto max-w-2xl space-y-5">
                {/* Fotos existentes */}
                {fotosExistentes.length > 0 && (
                    <div className="rounded-2xl border border-quartz/40 bg-white p-5">
                        <label className="mb-3 block text-sm font-medium text-primary">
                            Fotos atuais
                            <span className="ml-2 text-xs text-muted font-normal">toque para opções • ⭐ = capa</span>
                        </label>
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                            {fotosExistentes.map((url, i) => (
                                <div key={url + i} className="relative group aspect-square">
                                    <img src={url} alt={`Foto ${i + 1}`}
                                        className="h-full w-full rounded-xl object-cover border-2 border-transparent group-hover:border-sage/40 transition-all"
                                    />
                                    {i === 0 && (
                                        <span className="absolute top-1 left-1 flex items-center gap-0.5 rounded-full bg-gold/90 px-1.5 py-0.5 text-[10px] font-medium text-white shadow">
                                            <Star className="h-2.5 w-2.5" fill="currentColor" /> Capa
                                        </span>
                                    )}
                                    <div className="absolute inset-0 flex items-end justify-center gap-1 pb-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                        {i !== 0 && (
                                            <button type="button" onClick={() => definirCapaFoto(i)}
                                                className="rounded-lg bg-gold/90 px-1.5 py-0.5 text-[10px] font-medium text-white hover:bg-gold transition-colors shadow">
                                                Capa
                                            </button>
                                        )}
                                        <button type="button" onClick={() => removerFotoExistente(i)}
                                            className="rounded-lg bg-red-500/90 px-1.5 py-0.5 text-[10px] font-medium text-white hover:bg-red-500 transition-colors shadow">
                                            <X className="h-3 w-3" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Upload de novas fotos */}
                <div className="rounded-2xl border border-quartz/40 bg-white p-5">
                    <label className="mb-3 block text-sm font-medium text-primary">
                        {fotosExistentes.length > 0 ? 'Adicionar mais fotos' : 'Fotos'}
                    </label>
                    <ImageUpload
                        onChange={setNovosArquivos}
                        maxFotos={Math.max(0, 5 - fotosExistentes.length)}
                    />
                </div>

                {/* Informações */}
                <div className="rounded-2xl border border-quartz/40 bg-white p-5 space-y-4">
                    <h2 className="font-playfair font-semibold text-primary">Informações</h2>

                    <div>
                        <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Nome *</label>
                        <input {...register('nome')}
                            className="w-full rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40" />
                        {errors.nome && <p className="mt-1 text-xs text-red-500">{errors.nome.message}</p>}
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Descrição</label>
                        <textarea {...register('descricao')} rows={3}
                            className="w-full rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40 resize-none" />
                        {errors.descricao && <p className="mt-1 text-xs text-red-500">{errors.descricao.message}</p>}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Categoria *</label>
                            <select
                                value={categoriaOutro ? 'Outro' : (watch('categoria') ?? '')}
                                onChange={e => {
                                    if (e.target.value === 'Outro') {
                                        setCategoriaOutro(true)
                                        setValue('categoria', '')
                                    } else {
                                        setCategoriaOutro(false)
                                        setValue('categoria', e.target.value)
                                    }
                                }}
                                className="w-full rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40">
                                <option value="">Selecionar...</option>
                                {todasCategorias.map(c => <option key={c} value={c}>{c}</option>)}
                                <option value="Outro">Outro (digitar)</option>
                            </select>
                            {categoriaOutro && (
                                <input
                                    {...register('categoria')}
                                    autoFocus
                                    placeholder="Ex: Arranjos, Balões, Toalhas..."
                                    className="mt-2 w-full rounded-xl border border-sage/60 bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40"
                                />
                            )}
                            {errors.categoria && <p className="mt-1 text-xs text-red-500">{errors.categoria.message}</p>}
                        </div>

                        {watch('categoria') === 'Projetos Prontos' && (
                            <div>
                                <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Tipo do Projeto</label>
                                <select {...register('subcategoria')}
                                    className="w-full rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40">
                                    <option value="">Selecionar tipo...</option>
                                    {TIPOS_PROJETO.map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                            </div>
                        )}
                        <div>
                            <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Quantidade Total *</label>
                            <input {...register('quantidadeTotal')} type="number" min={1}
                                className="w-full rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40" />
                            {errors.quantidadeTotal && <p className="mt-1 text-xs text-red-500">{errors.quantidadeTotal.message}</p>}
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Preço por Evento</label>
                        <Controller name="preco" control={control} render={({ field }) => (
                            <CurrencyInput
                                value={field.value ?? 0}
                                onChange={field.onChange}
                                className="w-full rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40"
                                placeholder="R$ 0,00"
                            />
                        )} />
                        {errors.preco && <p className="mt-1 text-xs text-red-500">{errors.preco.message}</p>}
                    </div>
                </div>

                {/* Tags */}
                <div className="rounded-2xl border border-quartz/40 bg-white p-5">
                    <label className="mb-3 block text-sm font-medium text-primary">Tags</label>
                    <div className="flex gap-2">
                        <input value={tagInput} onChange={e => setTagInput(e.target.value)}
                            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); adicionarTag() } }}
                            placeholder="Ex: casamento, aniversário..."
                            className="flex-1 rounded-xl border border-quartz bg-cream px-3 py-2 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40"
                        />
                        <button type="button" onClick={adicionarTag}
                            className="rounded-xl bg-sage/20 px-3 py-2 text-sm text-sage-dark hover:bg-sage/30 transition-colors">
                            <Plus className="h-4 w-4" />
                        </button>
                    </div>
                    {tags.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                            {tags.map(t => (
                                <span key={t} className="flex items-center gap-1 rounded-full bg-rose/20 px-3 py-1 text-xs font-medium text-rose-dark">
                                    {t}
                                    <button type="button" onClick={() => setValue('tags', tags.filter(x => x !== t))}>
                                        <X className="h-3 w-3" />
                                    </button>
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {/* Ativo */}
                <div className="flex items-center gap-3 rounded-2xl border border-quartz/40 bg-white p-5">
                    <Controller name="ativo" control={control} render={({ field }) => (
                        <input type="checkbox" id="ativo" checked={field.value} onChange={field.onChange}
                            className="h-4 w-4 rounded border-quartz text-sage focus:ring-sage/40" />
                    )} />
                    <label htmlFor="ativo" className="text-sm text-primary">Item ativo e visível no catálogo público</label>
                </div>

                <button type="submit" disabled={salvando}
                    className="w-full rounded-2xl bg-sage py-3.5 text-sm font-medium text-white hover:bg-sage-dark transition-colors disabled:opacity-60 flex items-center justify-center gap-2 shadow-sm">
                    {salvando
                        ? <><LoadingSpinner size="sm" className="border-white/40 border-t-white" /> Salvando...</>
                        : 'Salvar Alterações'
                    }
                </button>
            </form>
        </div>
    )
}
