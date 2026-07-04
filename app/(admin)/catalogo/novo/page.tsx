'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { ArrowLeft, Plus, X } from 'lucide-react'
import Link from 'next/link'
import { itemCatalogoSchema, type ItemCatalogoForm } from '@/lib/schemas'
import { useCatalogo } from '@/lib/hooks/useCatalogo'
import ImageUpload from '@/components/ui/ImageUpload'
import CurrencyInput from '@/components/ui/CurrencyInput'
import PageHeader from '@/components/ui/PageHeader'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

const TIPOS_PROJETO = [
    'É só um bolinho',
    'Pocket',
    'Parabéns',
    'Balãozinho',
    'Confete',
]

export default function NovoCatalogoPage() {
    const router = useRouter()
    const { criarItem, itens } = useCatalogo()
    const categoriasExistentes = Array.from(new Set(itens.map(i => i.categoria).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'pt-BR'))
    const todasCategorias = Array.from(new Set([...categoriasExistentes, 'Projetos Prontos'])).sort((a, b) => a.localeCompare(b, 'pt-BR'))
    const [arquivos, setArquivos] = useState<File[]>([])
    const [tagInput, setTagInput] = useState('')
    const [salvando, setSalvando] = useState(false)
    const [categoriaOutro, setCategoriaOutro] = useState(false)

    const { register, handleSubmit, control, watch, setValue, formState: { errors } } = useForm<ItemCatalogoForm>({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        resolver: zodResolver(itemCatalogoSchema) as any,
        defaultValues: {
            tags: [],
            ativo: true,
        },
    })

    const tags = watch('tags') ?? []
    const categoriaAtual = watch('categoria')

    function adicionarTag() {
        const t = tagInput.trim().toLowerCase()
        if (t && !tags.includes(t)) {
            setValue('tags', [...tags, t])
        }
        setTagInput('')
    }

    function removerTag(t: string) {
        setValue('tags', tags.filter(x => x !== t))
    }

    async function onSubmit(data: ItemCatalogoForm) {
        setSalvando(true)
        try {
            await criarItem({ ...data, fotos: [] }, arquivos)
            toast.success('Item criado com sucesso!')
            router.push('/catalogo')
        } catch {
            toast.error('Erro ao criar item. Tente novamente.')
        } finally {
            setSalvando(false)
        }
    }

    return (
        <div>
            <PageHeader
                titulo="Novo Item"
                descricao="Adicione um novo item ao catálogo"
                acoes={
                    <Link href="/catalogo" className="flex items-center gap-2 rounded-xl border border-quartz px-3 py-2 text-sm text-muted hover:bg-cream-dark transition-colors">
                        <ArrowLeft className="h-4 w-4" /> Voltar
                    </Link>
                }
            />

            <form onSubmit={handleSubmit(onSubmit)} className="mx-auto max-w-2xl space-y-5">
                {/* Fotos */}
                <div className="rounded-2xl border border-quartz/40 bg-white p-5">
                    <label className="mb-3 block text-sm font-medium text-primary">Fotos</label>
                    <ImageUpload onChange={setArquivos} maxFotos={5} />
                </div>

                {/* Dados */}
                <div className="rounded-2xl border border-quartz/40 bg-white p-5 space-y-4">
                    <h2 className="font-playfair font-semibold text-primary">Informações</h2>

                    <div>
                        <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Nome *</label>
                        <input {...register('nome')}
                            className="w-full rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40"
                            placeholder="Ex: Centro de Mesa Espelho"
                        />
                        {errors.nome && <p className="mt-1 text-xs text-red-500">{errors.nome.message}</p>}
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Descrição</label>
                        <textarea {...register('descricao')} rows={3}
                            className="w-full rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40 resize-none"
                            placeholder="Descreva o item..."
                        />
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
                            <div className="sm:col-span-2">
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
                                className="w-full rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40"
                            />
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
                        <input
                            value={tagInput}
                            onChange={e => setTagInput(e.target.value)}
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
                                    <button type="button" onClick={() => removerTag(t)}><X className="h-3 w-3" /></button>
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
                    {salvando ? <><LoadingSpinner size="sm" className="border-white/40 border-t-white" /> Salvando...</> : 'Salvar Item'}
                </button>
            </form>
        </div>
    )
}
