'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { ArrowLeft, CalendarPlus } from 'lucide-react'
import Link from 'next/link'
import { projetoDigitalSchema, type ProjetoDigitalForm } from '@/lib/schemas'
import { getById, update, remove, getAll, create } from '@/lib/firebase/firestore'
import { uploadImagem } from '@/lib/firebase/storage'
import ImageUpload from '@/components/ui/ImageUpload'
import CurrencyInput from '@/components/ui/CurrencyInput'
import PageHeader from '@/components/ui/PageHeader'
import LoadingSpinner, { PageLoading } from '@/components/ui/LoadingSpinner'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import {
    TIPOS_PROJETO_DIGITAL,
    STATUS_PROJETO_LABELS,
    type ProjetoDigital,
    type Cliente,
} from '@/types'

const VALORES_BASE: Record<string, number> = {
    'É só um bolinho': 150,
    'Pocket': 250,
    'Parabéns': 400,
    'Balãozinho': 300,
    'Confete': 500,
}

function resolverIdReal(paramId: string | undefined): string {
    if (paramId && paramId !== '_') return paramId
    if (typeof window !== 'undefined') {
        const partes = window.location.pathname.replace(/\/$/, '').split('/')
        const idx = partes.lastIndexOf('projetos-digitais')
        if (idx >= 0 && idx + 1 < partes.length) {
            const candidato = partes[idx + 1]
            if (candidato && candidato !== '_') return candidato
        }
    }
    return ''
}

export default function EditarProjetoDigitalPage() {
    const params = useParams<{ id: string }>()
    const router = useRouter()
    const [projetoId, setProjetoId] = useState('')
    const [projeto, setProjeto] = useState<ProjetoDigital | null>(null)
    const [carregando, setCarregando] = useState(true)
    const [novosArquivos, setNovosArquivos] = useState<File[]>([])
    const [salvando, setSalvando] = useState(false)
    const [convertendo, setConvertendo] = useState(false)
    const [fotosExistentes, setFotosExistentes] = useState<string[]>([])

    const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<ProjetoDigitalForm>({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        resolver: zodResolver(projetoDigitalSchema) as any,
        defaultValues: { status: 'rascunho', valorOrcamento: 0 },
    })

    const tipoSelecionado = watch('tipoProjeto')
    const valorAtual = watch('valorOrcamento')
    const statusAtual = watch('status')

    useEffect(() => {
        const id = resolverIdReal(params?.id)
        if (id) setProjetoId(id)
        else setCarregando(false)
    }, [params?.id])

    useEffect(() => {
        if (!projetoId) return
        getById<ProjetoDigital>('projetos-digitais', projetoId).then(data => {
            if (data) {
                setProjeto(data)
                setFotosExistentes(data.fotos ?? [])
                reset({
                    nome: data.nome,
                    tipoProjeto: data.tipoProjeto,
                    clienteNome: data.clienteNome,
                    clienteTelefone: data.clienteTelefone ?? '',
                    descricao: data.descricao ?? '',
                    valorOrcamento: data.valorOrcamento,
                    status: data.status,
                    observacoes: data.observacoes ?? '',
                })
            }
        }).finally(() => setCarregando(false))
    }, [projetoId, reset])

    async function onSubmit(data: ProjetoDigitalForm) {
        setSalvando(true)
        try {
            const uploadResults = await Promise.allSettled(
                novosArquivos.map(f => uploadImagem(`projetos-digitais/${Date.now()}_${f.name}`, f))
            )
            const novasFotos = uploadResults
                .filter((r): r is PromiseFulfilledResult<string> => r.status === 'fulfilled')
                .map(r => r.value)

            await update('projetos-digitais', projetoId, {
                ...data,
                fotos: [...fotosExistentes, ...novasFotos],
                atualizadoEm: new Date(),
            })
            toast.success('Projeto atualizado!')
            router.push('/projetos-digitais')
        } catch {
            toast.error('Erro ao salvar. Tente novamente.')
        } finally {
            setSalvando(false)
        }
    }

    async function handleDelete() {
        await remove('projetos-digitais', projetoId)
        toast.success('Projeto excluído.')
        router.push('/projetos-digitais')
    }

    async function converterEmReserva() {
        if (!projeto) return
        setConvertendo(true)
        try {
            let clienteId = ''
            if (projeto.clienteTelefone) {
                const todos = await getAll<Cliente>('clientes', [])
                const existente = todos.find(c => c.telefone === projeto.clienteTelefone)
                if (existente) clienteId = existente.id
            }
            if (!clienteId) {
                clienteId = await create('clientes', {
                    nome: projeto.clienteNome,
                    telefone: projeto.clienteTelefone ?? '',
                    observacoes: `Criado a partir do Projeto Digital: ${projeto.nome}`,
                })
                toast.success(`Cliente "${projeto.clienteNome}" cadastrado automaticamente.`)
            }
            router.push(`/reservas/nova?clienteId=${clienteId}&projeto=${encodeURIComponent(projeto.nome)}`)
        } catch {
            toast.error('Erro ao converter em reserva.')
        } finally {
            setConvertendo(false)
        }
    }

    if (carregando) return <PageLoading />
    if (!projeto) return (
        <div className="flex flex-col items-center justify-center gap-4 py-20 text-muted">
            <p>Projeto não encontrado.</p>
            <Link href="/projetos-digitais" className="text-sage underline">Voltar</Link>
        </div>
    )

    return (
        <div>
            <PageHeader
                titulo="Editar Projeto Digital"
                acoes={
                    <div className="flex items-center gap-2">
                        <ConfirmDialog
                            titulo="Excluir projeto"
                            descricao={`Deseja excluir o projeto "${projeto.nome}"?`}
                            onConfirmar={handleDelete}
                        >
                            {abrir => (
                                <button onClick={abrir} className="rounded-xl border border-red-200 px-3 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors">
                                    Excluir
                                </button>
                            )}
                        </ConfirmDialog>
                        <Link href="/projetos-digitais" className="flex items-center gap-2 rounded-xl border border-quartz px-3 py-2 text-sm text-muted hover:bg-cream-dark transition-colors">
                            <ArrowLeft className="h-4 w-4" /> Voltar
                        </Link>
                    </div>
                }
            />

            {(projeto.status === 'aprovado' || statusAtual === 'aprovado') && (
                <div className="mx-auto max-w-2xl mb-5 flex items-center justify-between rounded-2xl border border-sage/40 bg-sage/10 px-4 py-3">
                    <div>
                        <p className="text-sm font-semibold text-sage-dark">Projeto aprovado! 🎉</p>
                        <p className="text-xs text-muted">Converta em reserva para confirmar com a cliente.</p>
                    </div>
                    <button
                        type="button"
                        onClick={converterEmReserva}
                        disabled={convertendo}
                        className="flex items-center gap-2 rounded-xl bg-sage px-4 py-2 text-sm font-medium text-white hover:bg-sage-dark transition-colors disabled:opacity-60 shadow-sm"
                    >
                        {convertendo ? <LoadingSpinner size="sm" /> : <CalendarPlus className="h-4 w-4" />}
                        {convertendo ? 'Aguarde...' : 'Converter em Reserva'}
                    </button>
                </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="mx-auto max-w-2xl space-y-5">
                {/* Tipo */}
                <div className="rounded-2xl border border-quartz bg-white p-5 shadow-sm space-y-4">
                    <h2 className="font-semibold text-primary">Tipo de Projeto</h2>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-primary">Tipo <span className="text-red-500">*</span></label>
                            <select
                                value={tipoSelecionado ?? ''}
                                onChange={e => setValue('tipoProjeto', e.target.value as (typeof TIPOS_PROJETO_DIGITAL)[number])}
                                className={`w-full appearance-none cursor-pointer rounded-xl border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose/40 transition-colors ${tipoSelecionado ? 'border-rose bg-rose/5 text-rose-dark font-medium' : 'border-quartz bg-cream/30 text-muted'
                                    }`}
                            >
                                <option value="">Selecionar...</option>
                                {TIPOS_PROJETO_DIGITAL.map(tipo => (
                                    <option key={tipo} value={tipo}>{tipo} — R$ {(VALORES_BASE[tipo] ?? 0).toLocaleString('pt-BR')}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-primary">Status</label>
                            <select {...register('status')}
                                className="w-full appearance-none cursor-pointer rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-rose/40">
                                {(['rascunho', 'apresentado', 'aprovado', 'recusado'] as const).map(s => (
                                    <option key={s} value={s}>{STATUS_PROJETO_LABELS[s]}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Dados */}
                <div className="rounded-2xl border border-quartz bg-white p-5 shadow-sm space-y-4">
                    <h2 className="font-semibold text-primary">Dados do Projeto</h2>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-primary">Nome <span className="text-red-500">*</span></label>
                        <input {...register('nome')}
                            className="w-full rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-rose/40" />
                        {errors.nome && <p className="mt-1 text-xs text-red-500">{errors.nome.message}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-primary">Cliente <span className="text-red-500">*</span></label>
                            <input {...register('clienteNome')}
                                className="w-full rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-rose/40" />
                            {errors.clienteNome && <p className="mt-1 text-xs text-red-500">{errors.clienteNome.message}</p>}
                        </div>
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-primary">WhatsApp</label>
                            <input {...register('clienteTelefone')}
                                className="w-full rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-rose/40" />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-primary">Descrição / Ideia</label>
                        <textarea {...register('descricao')} rows={3}
                            className="w-full rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-rose/40 resize-none" />
                    </div>
                </div>

                {/* Orçamento */}
                <div className="rounded-2xl border border-quartz bg-white p-5 shadow-sm space-y-4">
                    <h2 className="font-semibold text-primary">Orçamento</h2>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-primary">Valor total <span className="text-red-500">*</span></label>
                            <CurrencyInput
                                value={valorAtual ?? 0}
                                onChange={v => setValue('valorOrcamento', v)}
                                className="w-full rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-rose/40"
                            />
                        </div>
                        <div className="flex items-end">
                            {tipoSelecionado && (
                                <p className="text-xs text-muted pb-3">
                                    Base sugerida: <span className="font-semibold text-rose-dark">R$ {(VALORES_BASE[tipoSelecionado] ?? 0).toLocaleString('pt-BR')}</span>
                                </p>
                            )}
                        </div>
                    </div>
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-primary">Observações</label>
                        <textarea {...register('observacoes')} rows={2}
                            className="w-full rounded-xl border border-quartz bg-cream/30 px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-rose/40 resize-none" />
                    </div>
                </div>
                <div className="rounded-2xl border border-quartz bg-white p-5 shadow-sm space-y-3">
                    <h2 className="font-semibold text-primary">Imagens</h2>
                    <ImageUpload
                        arquivos={novosArquivos}
                        onArquivosChange={setNovosArquivos}
                        fotos={fotosExistentes}
                        onFotosChange={setFotosExistentes}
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
                        {salvando ? 'Salvando...' : 'Salvar Alterações'}
                    </button>
                </div>
            </form>
        </div>
    )
}
