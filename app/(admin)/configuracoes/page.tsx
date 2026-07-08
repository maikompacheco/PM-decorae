'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Settings, Flower2 } from 'lucide-react'
import Image from 'next/image'
import { useConfig } from '@/lib/hooks/useConfig'
import { configNegocioSchema, type ConfigNegocioForm } from '@/lib/schemas'
import PageHeader from '@/components/ui/PageHeader'
import LoadingSpinner, { PageLoading } from '@/components/ui/LoadingSpinner'
import { signOut } from '@/lib/firebase/auth'
import { useRouter } from 'next/navigation'

export default function ConfiguracoesPage() {
    const router = useRouter()
    const { config, loading, salvar } = useConfig()
    const [logoArquivo, setLogoArquivo] = useState<File | undefined>()
    const [logoPreview, setLogoPreview] = useState<string>('')
    const [salvando, setSalvando] = useState(false)
    const [logoSalvando, setLogoSalvando] = useState(false)

    const { register, handleSubmit, formState: { errors } } = useForm<ConfigNegocioForm>({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        resolver: zodResolver(configNegocioSchema) as any,
        values: {
            nomeNegocio: config.nomeNegocio,
            tagline: config.tagline,
            whatsapp: config.whatsapp,
            email: config.email,
            instagram: config.instagram ?? '',
            adminEmails: [],
        },
    })

    if (loading) return <PageLoading />

    async function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        if (!file) return
        setLogoArquivo(file)
        setLogoPreview(URL.createObjectURL(file))
        setLogoSalvando(true)
        try {
            await salvar({}, file)
            toast.success('Logo atualizada com sucesso!')
        } catch {
            toast.error('Erro ao salvar logo. Tente novamente.')
        } finally {
            setLogoSalvando(false)
        }
    }

    async function onSubmit(data: ConfigNegocioForm) {
        setSalvando(true)
        try {
            await salvar(data)
            toast.success('Configurações salvas!')
        } catch {
            toast.error('Erro ao salvar configurações.')
        } finally {
            setSalvando(false)
        }
    }

    async function handleLogout() {
        await signOut()
        router.push('/login')
    }

    const logoAtual = logoPreview || config.logoUrl

    return (
        <div>
            <PageHeader titulo="Configurações" descricao="Personalize o seu negócio" />

            <div className="mx-auto max-w-2xl space-y-5">
                {/* Logo */}
                <div className="rounded-2xl border border-quartz/40 bg-white p-5">
                    <h2 className="mb-4 font-playfair font-semibold text-primary">Logo do Negócio</h2>
                    <div className="flex items-center gap-4">
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-rose/20">
                            {logoAtual ? (
                                <Image src={logoAtual} alt="Logo" width={80} height={80} className="h-full w-full object-cover" />
                            ) : (
                                <Flower2 className="h-10 w-10 text-rose-dark" />
                            )}
                        </div>
                        <div className="flex flex-col justify-center gap-1.5">
                            <label htmlFor="logo" className={`inline-flex cursor-pointer items-center rounded-xl border border-quartz px-4 py-2 text-sm font-medium text-muted transition-colors ${logoSalvando ? 'opacity-50 pointer-events-none' : 'active:bg-cream-dark'}`}>
                                {logoSalvando ? 'Salvando...' : 'Trocar logo'}
                            </label>
                            <input id="logo" type="file" accept="image/*" className="hidden" onChange={handleLogoChange} disabled={logoSalvando} />
                            <p className="text-xs text-muted">PNG ou JPG, até 2 MB · Salva automaticamente</p>
                        </div>
                    </div>
                </div>

                {/* Dados */}
                <form onSubmit={handleSubmit(onSubmit)} className="rounded-2xl border border-quartz/40 bg-white p-5 space-y-4">
                    <h2 className="font-playfair font-semibold text-primary">Dados do Negócio</h2>

                    <div>
                        <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Nome do Negócio *</label>
                        <input {...register('nomeNegocio')} className="w-full rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40" />
                        {errors.nomeNegocio && <p className="mt-1 text-xs text-red-500">{errors.nomeNegocio.message}</p>}
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Tagline</label>
                        <input {...register('tagline')} className="w-full rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40" placeholder="Ex: Decorações com essência e afeto" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">WhatsApp *</label>
                            <input {...register('whatsapp')} className="w-full rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40" placeholder="5541999999999" />
                            {errors.whatsapp && <p className="mt-1 text-xs text-red-500">{errors.whatsapp.message}</p>}
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">Instagram</label>
                            <input {...register('instagram')} className="w-full rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40" placeholder="@decorae" />
                        </div>
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-muted uppercase tracking-wide">E-mail</label>
                        <input {...register('email')} type="email" className="w-full rounded-xl border border-quartz bg-cream px-3 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-sage/40" />
                        {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
                    </div>

                    <button type="submit" disabled={salvando}
                        className="w-full flex items-center justify-center gap-2 rounded-2xl bg-sage py-3.5 text-sm font-medium text-white hover:bg-sage-dark transition-colors disabled:opacity-60 shadow-sm">
                        {salvando ? <><LoadingSpinner size="sm" className="border-white/40 border-t-white" /> Salvando...</> : <><Settings className="h-4 w-4" /> Salvar Configurações</>}
                    </button>
                </form>

                {/* Link catálogo público */}
                <div className="rounded-2xl border border-sage/30 bg-sage/10 p-5">
                    <h2 className="mb-2 font-playfair font-semibold text-sage-dark">Catálogo Público</h2>
                    <p className="mb-3 text-sm text-muted">Compartilhe este link com seus clientes para que vejam os itens disponíveis:</p>
                    <div className="flex items-center gap-2 rounded-xl border border-sage/30 bg-white px-3 py-2">
                        <code className="flex-1 text-xs text-primary truncate">{typeof window !== 'undefined' ? window.location.origin : ''}/catalogo-publico</code>
                        <button
                            onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/catalogo-publico`); toast.success('Link copiado!') }}
                            className="rounded-lg bg-sage/20 px-2 py-1 text-xs text-sage-dark hover:bg-sage/30 transition-colors">
                            Copiar
                        </button>
                    </div>
                </div>

                {/* Sair */}
                <div className="rounded-2xl border border-red-100 bg-white p-5">
                    <h2 className="mb-2 font-playfair font-semibold text-primary">Sessão</h2>
                    <p className="mb-3 text-sm text-muted">Encerrar a sessão atual no dispositivo.</p>
                    <button onClick={handleLogout}
                        className="rounded-xl border border-red-200 px-4 py-2 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors">
                        Sair do painel
                    </button>
                </div>
            </div>
        </div>
    )
}
