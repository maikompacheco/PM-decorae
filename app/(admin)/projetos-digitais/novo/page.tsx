'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { projetoDigitalSchema, type ProjetoDigitalForm } from '@/lib/schemas'
import { useProjetosDigitais } from '@/lib/hooks/useProjetosDigitais'
import ImageUpload from '@/components/ui/ImageUpload'
import CurrencyInput from '@/components/ui/CurrencyInput'
import PageHeader from '@/components/ui/PageHeader'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { TIPOS_PROJETO_DIGITAL, STATUS_PROJETO_LABELS } from '@/types'

const VALORES_BASE: Record<string, number> = {
    'É só um bolinho': 150,
    'Pocket': 250,
    'Parabéns': 400,
    'Balãozinho': 300,
    'Confete': 500,
}

export default function NovoProjetoDigitalPage() {
    const router = useRouter()
    const { criarProjeto } = useProjetosDigitais()
    const [arquivos, setArquivos] = useState<File[]>([])
    const [salvando, setSalvando] = useState(false)

    const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<ProjetoDigitalForm>({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        resolver: zodResolver(projetoDigitalSchema) as any,
        defaultValues: {
            status: 'rascunho',
            valorOrcamento: 0,
        },
    })

    const tipoSelecionado = watch('tipoProjeto')
    const valorAtual = watch('valorOrcamento')

    function handleTipoChange(tipo: string) {
        setValue('tipoProjeto', tipo as (typeof TIPOS_PROJETO_DIGITAL)[number])
        if (!valorAtual || valorAtual === 0) {
            setValue('valorOrcamento', VALORES_BASE[tipo] ?? 0)
        }
    }

    async function onSubmit(data: ProjetoDigitalForm) {
        setSalvando(true)
        try {
            await criarProjeto({ ...data, fotos: [] }, arquivos)
            toast.success('Projeto criado com sucesso!')
            router.push('/projetos-digitais')
        } catch {
            toast.error('Erro ao criar projeto. Tente novamente.')
        } finally {
            setSalvando(false)
        }
    }

    return (
        <div>
            <PageHeader
                titulo="Novo Projeto Digital"
                descricao="Crie um projeto para apresentar ao cliente"
                acoes={
                    <Link href="/projetos-digitais" className="flex items-center gap-2 rounded-xl border border-quartz px-3 py-2 text-sm text-muted hover:bg-cream-dark transition-colors">
                        <ArrowLeft className="h-4 w-4" /> Voltar
                    </Link>
                }
            />

            <form onSubmit={handleSubmit(onSubmit)} className="mx-auto max-w-2xl space-y-5">

                {/* Tipo de Projeto */}
                <div className="rounded-2xl border border-quartz bg-white p-5 shadow-sm space-y-4">
                    <h2 className="font-semibold text-primary">Tipo de Projeto</h2>
                    <p className="text-xs text-muted -mt-2">Cada tipo tem um valor base sugerido que você pode ajustar.</p>

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {TIPOS_PROJETO_DIGITAL.map(tipo => (
                            <button
                                key={tipo}
                                type="button"
                                onClick={() => handleTipoChange(tipo)}
                                className={`rounded-xl border px-3 py-3 text-sm font-medium text-center transition-all ${tipoSelecionado === tipo
                                    ? 'border-rose bg-rose/15 text-rose-dark shadow-sm'
                                    : 'border-quartz bg-cream/40 text-muted hover:bg-cream-dark hover:text-primary'
                                    }`}
                            >
                                <span className="block text-base mb-0.5">
                                    {tipo === 'É só um bolinho' ? '🎂' :
                                        tipo === 'Pocket' ? '🎁' :
                                            tipo === 'Parabéns' ? '🎉' :
                                                tipo === 'Balãozinho' ? '🎈' : '🎊'}
                                </span>
                                {tipo}
                                <span className="block text-[10px] text-muted mt-0.5">
                                    R$ {(VALORES_BASE[tipo] ?? 0).toLocaleString('pt-BR')}
                                </span>
                            </button>
                        ))}
                    </div>
                    {errors.tipoProjeto && <p className="text-xs text-red-500">{errors.tipoProjeto.message}</p>}
                </div>

                {/* Dados do Projeto */}
                <div className="rounded-2xl border border-quartz bg-white p-5 shadow-sm space-y-4">
                    <h2 className="font-semibold text-primary">Dados do Projeto</h2>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-primary">
                            Nome do projeto <span className="text-red-500">*</span>
                        </label>
                        <input
                            {...register('nome')}
                            placeholder="Ex: Festa da Valentina — Unicórnio"
                            className="w-full rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-rose/40"
                        />
                        {errors.nome && <p className="mt-1 text-xs text-red-500">{errors.nome.message}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-primary">
                                Nome do cliente <span className="text-red-500">*</span>
                            </label>
                            <input
                                {...register('clienteNome')}
                                placeholder="Nome da cliente"
                                className="w-full rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-rose/40"
                            />
                            {errors.clienteNome && <p className="mt-1 text-xs text-red-500">{errors.clienteNome.message}</p>}
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-primary">WhatsApp da cliente</label>
                            <input
                                {...register('clienteTelefone')}
                                placeholder="(00) 00000-0000"
                                className="w-full rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-rose/40"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-primary">Descrição / Ideia do projeto</label>
                        <textarea
                            {...register('descricao')}
                            rows={3}
                            placeholder="Descreva a ideia do projeto, tema, cores, referências..."
                            className="w-full rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-rose/40 resize-none"
                        />
                    </div>
                </div>

                {/* Orçamento */}
                <div className="rounded-2xl border border-quartz bg-white p-5 shadow-sm space-y-4">
                    <h2 className="font-semibold text-primary">Orçamento</h2>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-primary">
                                Valor total <span className="text-red-500">*</span>
                            </label>
                            <CurrencyInput
                                value={valorAtual ?? 0}
                                onChange={v => setValue('valorOrcamento', v)}
                                className="w-full rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-rose/40"
                            />
                            {errors.valorOrcamento && <p className="mt-1 text-xs text-red-500">{errors.valorOrcamento.message}</p>}
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-primary">Status inicial</label>
                            <select
                                {...register('status')}
                                className="w-full appearance-none cursor-pointer rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-rose/40"
                            >
                                {(['rascunho', 'apresentado', 'aprovado', 'recusado'] as const).map(s => (
                                    <option key={s} value={s}>{STATUS_PROJETO_LABELS[s]}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-primary">Observações internas</label>
                        <textarea
                            {...register('observacoes')}
                            rows={2}
                            placeholder="Notas internas sobre o projeto..."
                            className="w-full rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-rose/40 resize-none"
                        />
                    </div>
                </div>

                {/* Imagens de referência */}
                <div className="rounded-2xl border border-quartz bg-white p-5 shadow-sm space-y-3">
                    <h2 className="font-semibold text-primary">Imagens de referência</h2>
                    <p className="text-xs text-muted">Adicione fotos do projeto ou referências visuais.</p>
                    <ImageUpload
                        arquivos={arquivos}
                        onArquivosChange={setArquivos}
                        fotos={[]}
                        onFotosChange={() => { }}
                    />
                </div>

                <div className="flex justify-end gap-3">
                    <Link href="/projetos-digitais" className="rounded-xl border border-quartz px-5 py-2.5 text-sm font-medium text-muted hover:bg-cream-dark transition-colors">
                        Cancelar
                    </Link>
                    <button
                        type="submit"
                        disabled={salvando}
                        className="flex items-center gap-2 rounded-xl bg-rose-dark px-5 py-2.5 text-sm font-medium text-white hover:opacity-90 transition-opacity disabled:opacity-60 shadow-sm"
                    >
                        {salvando ? <LoadingSpinner size="sm" /> : null}
                        {salvando ? 'Criando...' : 'Criar Projeto'}
                    </button>
                </div>
            </form>
        </div>
    )
}
