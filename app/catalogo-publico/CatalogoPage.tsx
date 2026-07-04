'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { Package, Phone } from 'lucide-react'
import { getAll } from '@/lib/firebase/firestore'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'
import { where } from 'firebase/firestore'
import type { ItemCatalogo, ConfigNegocio } from '@/types'
import { linkWhatsApp } from '@/lib/utils/formatters'

const INSTAGRAM_URL = process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? 'https://www.instagram.com/decorae.oficial'

const configPadrao: ConfigNegocio = {
    nomeNegocio: 'Decoraê',
    tagline: 'Decorações com essência e afeto',
    whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '',
    email: '',
}

export default function CatalogoPublicoPage() {
    const [itens, setItens] = useState<ItemCatalogo[]>([])
    const [config, setConfig] = useState<ConfigNegocio>(configPadrao)
    const [carregando, setCarregando] = useState(true)
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    useEffect(() => {
        if (!mounted) return
        async function carregar() {
            try {
                const [itensData, configSnap] = await Promise.all([
                    getAll<ItemCatalogo>('catalogo', [where('ativo', '==', true)]),
                    getDoc(doc(db, 'config/negocio')),
                ])
                setItens(itensData.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')))
                if (configSnap.exists()) setConfig(configSnap.data() as ConfigNegocio)
            } catch {
                // Continua com valores padrão
            } finally {
                setCarregando(false)
            }
        }
        carregar()
    }, [mounted])

    const categorias = Array.from(new Set(itens.map(i => i.categoria)))
    const whatsappLink = linkWhatsApp(config.whatsapp || configPadrao.whatsapp, `Olá! Vi o catálogo do ${config.nomeNegocio} e gostaria de fazer uma reserva. 🌸`)
    const instagramUrl = config.instagram
        ? (config.instagram.startsWith('http') ? config.instagram : `https://instagram.com/${config.instagram.replace('@', '')}`)
        : INSTAGRAM_URL

    if (!mounted || carregando) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-cream">
                <div className="text-center">
                    <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-rose border-t-transparent" />
                    <p className="text-muted text-sm">Carregando catálogo...</p>
                </div>
            </main>
        )
    }

    return (
        <main className="min-h-screen bg-cream pb-24">
            {/* Hero */}
            <div className="relative overflow-hidden bg-gradient-to-br from-rose/30 via-cream to-sage/20 px-6 py-16 text-center">
                <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
                    <svg viewBox="0 0 800 400" xmlns="http://www.w3.org/2000/svg" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
                        <defs><filter id="b"><feGaussianBlur stdDeviation="50" /></filter></defs>
                        <ellipse cx="200" cy="150" rx="250" ry="180" fill="#F4C2C2" opacity="0.3" filter="url(#b)" />
                        <ellipse cx="600" cy="250" rx="220" ry="160" fill="#B2C9AD" opacity="0.25" filter="url(#b)" />
                    </svg>
                </div>
                <div className="relative">
                    {config.logoUrl && (
                        <Image src={config.logoUrl} alt={config.nomeNegocio} width={80} height={80}
                            className="mx-auto mb-4 h-20 w-20 rounded-full object-cover shadow-lg" />
                    )}
                    <h1 className="font-playfair text-4xl font-bold text-primary">{config.nomeNegocio}</h1>
                    <p className="mt-2 text-lg text-muted">{config.tagline}</p>
                    <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-3">
                        <a href={instagramUrl} target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity">
                            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" /></svg>
                            Siga no Instagram
                        </a>
                        <a href={whatsappLink} target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-2 rounded-2xl bg-green-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-green-600 transition-colors">
                            <Phone className="h-4 w-4" />
                            Fazer Reserva
                        </a>
                    </div>
                </div>
            </div>

            {/* Catálogo */}
            <div className="mx-auto max-w-5xl px-4 py-10">
                {itens.length === 0 ? (
                    <div className="py-20 text-center">
                        <Package className="mx-auto mb-4 h-12 w-12 text-quartz" />
                        <p className="font-playfair text-lg text-primary mb-1">Catálogo em preparação</p>
                        <p className="text-muted text-sm">Em breve novos itens! Fale conosco pelo WhatsApp. 🌸</p>
                    </div>
                ) : (
                    <div className="space-y-12">
                        {categorias.map(categoria => {
                            const itensCat = itens.filter(i => i.categoria === categoria)
                            return (
                                <section key={categoria}>
                                    <div className="mb-5 flex items-center gap-3">
                                        <h2 className="font-playfair text-2xl font-semibold text-primary">{categoria}</h2>
                                        <div className="flex-1 h-px bg-quartz/40" />
                                        <span className="text-xs text-muted bg-white border border-quartz/40 rounded-full px-2 py-0.5">{itensCat.length} {itensCat.length === 1 ? 'item' : 'itens'}</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                                        {itensCat.map(item => (
                                            <div key={item.id} className="group overflow-hidden rounded-2xl border border-quartz/40 bg-white shadow-sm hover:shadow-md transition-shadow">
                                                <div className="relative h-48 bg-cream-dark overflow-hidden">
                                                    {item.fotos?.[0] ? (
                                                        <Image src={item.fotos[0]} alt={item.nome} fill
                                                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                                                            sizes="(max-width: 640px) 50vw, 25vw" />
                                                    ) : (
                                                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-rose/10 to-sage/10">
                                                            <Package className="h-10 w-10 text-quartz" />
                                                        </div>
                                                    )}
                                                    {item.subcategoria && (
                                                        <span className="absolute bottom-2 left-2 rounded-full bg-white/90 backdrop-blur-sm px-2 py-0.5 text-[10px] font-medium text-primary shadow-sm">
                                                            {item.subcategoria}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="p-3">
                                                    <p className="font-semibold text-primary text-sm line-clamp-1">{item.nome}</p>
                                                    {item.descricao && (
                                                        <p className="mt-0.5 text-xs text-muted line-clamp-2">{item.descricao}</p>
                                                    )}
                                                    {(item.preco ?? 0) > 0 && (
                                                        <p className="mt-2 font-playfair text-base font-bold text-sage-dark">
                                                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.preco)}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            )
                        })}
                    </div>
                )}
            </div>

            {/* CTA fixo */}
            <div className="fixed bottom-0 left-0 right-0 border-t border-quartz/40 bg-white/95 px-4 py-3 backdrop-blur-sm shadow-lg">
                <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
                    <p className="text-sm text-muted hidden sm:block">Gostou? Faça sua reserva agora!</p>
                    <a href={whatsappLink} target="_blank" rel="noopener noreferrer"
                        className="flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-2xl bg-green-500 px-6 py-3 text-sm font-semibold text-white hover:bg-green-600 transition-colors shadow-sm">
                        <Phone className="h-4 w-4" />
                        Reservar pelo WhatsApp
                    </a>
                </div>
            </div>
        </main>
    )
}

