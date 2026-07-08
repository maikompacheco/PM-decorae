'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { itemAcervoSchema, type ItemAcervoForm } from '@/lib/schemas'
import { useAcervo } from '@/lib/hooks/useAcervo'
import ImageUpload from '@/components/ui/ImageUpload'
import PageHeader from '@/components/ui/PageHeader'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

const CATEGORIAS_PADRAO = ['Balões', 'Flores', 'Arranjos', 'Iluminação', 'Tecidos', 'Props', 'Mesas', 'Geral']

export default function NovoAcervoPage() {
    const router = useRouter()
    const { criarItem, itens } = useAcervo()
    const categoriasExistentes = Array.from(new Set([...CATEGORIAS_PADRAO, ...itens.map(i => i.categoria).filter(Boolean)])).sort((a, b) => a.localeCompare(b, 'pt-BR'))

    const [arquivos, setArquivos] = useState<File[]>([])
    const [salvando, setSalvando] = useState(false)
    const [categoriaOutro, setCategoriaOutro] = useState(false)

    const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<ItemAcervoForm>({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        resolver: zodResolver(itemAcervoSchema) as any,
        defaultValues: { quantidade: 1, ativo: true },
    })

    const categoriaAtual = watch('categoria')

    async function onSubmit(data: ItemAcervoForm) {
        setSalvando(true)
        try {
            await criarItem({ ...data, fotos: [] }, arquivos)
            toast.success('Item adicionado ao acervo!')
            router.push('/acervo')
        } catch {
            toast.error('Erro ao salvar item. Tente novamente.')
        } finally {
            setSalvando(false)
        }
    }

    return (
        <div>
            <PageHeader
                titulo="Novo Item do Acervo"
                descricao="Adicione um item ao inventário físico"
                acoes={
                    <Link href="/acervo" className="flex items-center gap-2 rounded-xl border border-quartz px-3 py-2 text-sm text-muted hover:bg-cream-dark transition-colors">
                        <ArrowLeft className="h-4 w-4" /> Voltar
                    </Link>
                }
            />

            <form onSubmit={handleSubmit(onSubmit)} className="mx-auto max-w-2xl space-y-5">
                {/* Nome */}
                <div className="rounded-2xl border border-quartz bg-white p-5 shadow-sm space-y-4">
                    <h2 className="font-semibold text-primary">Informações</h2>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-primary">
                            Nome do item <span className="text-red-500">*</span>
                        </label>
                        <input
                            {...register('nome')}
                            placeholder="Ex: Balão metalizado dourado"
                            className="w-full rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-sage/40"
                        />
                        {errors.nome && <p className="mt-1 text-xs text-red-500">{errors.nome.message}</p>}
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-primary">Descrição</label>
                        <textarea
                            {...register('descricao')}
                            rows={3}
                            placeholder="Detalhes do item..."
                            className="w-full rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-sage/40 resize-none"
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
                                        className="flex-1 rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-sage/40"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => { setCategoriaOutro(false); setValue('categoria', '') }}
                                        className="rounded-xl border border-quartz px-3 py-2 text-sm text-muted hover:bg-cream-dark"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ) : (
                                <select
                                    value={categoriaAtual || ''}
                                    onChange={e => {
                                        if (e.target.value === '__outro__') {
                                            setCategoriaOutro(true)
                                            setValue('categoria', '')
                                        } else {
                                            setValue('categoria', e.target.value)
                                        }
                                    }}
                                    className="w-full appearance-none cursor-pointer rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40"
                                >
                                    <option value="">Selecionar...</option>
                                    {categoriasExistentes.map(cat => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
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
                            placeholder="Estado de conservação, local de armazenamento..."
                            className="w-full rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-sage/40 resize-none"
                        />
                    </div>
                </div>

                {/* Fotos */}
                <div className="rounded-2xl border border-quartz bg-white p-5 shadow-sm space-y-3">
                    <h2 className="font-semibold text-primary">Fotos</h2>
                    <ImageUpload
                        arquivos={arquivos}
                        onArquivosChange={setArquivos}
                        fotos={[]}
                        onFotosChange={() => { }}
                    />
                </div>

                {/* Botão */}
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
                        {salvando ? 'Salvando...' : 'Adicionar ao Acervo'}
                    </button>
                </div>
            </form>
        </div>
    )
}
