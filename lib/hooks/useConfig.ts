'use client'

import { useState, useEffect, useCallback } from 'react'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'
import { uploadImagem } from '@/lib/firebase/storage'
import type { ConfigNegocio } from '@/types'

const CONFIG_PATH = 'config/negocio'

const DEFAULTS: ConfigNegocio = {
    nomeNegocio: 'Decoraê',
    tagline: 'Decorações com essência e afeto',
    whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '',
    email: '',
    instagram: '',
    logoUrl: '',
    adminEmails: [],
}

export function useConfig() {
    const [config, setConfig] = useState<ConfigNegocio>(DEFAULTS)
    const [loading, setLoading] = useState(true)

    const carregar = useCallback(async () => {
        try {
            const snap = await getDoc(doc(db, CONFIG_PATH))
            if (snap.exists()) {
                const data = snap.data() as ConfigNegocio
                setConfig({
                    ...DEFAULTS,
                    ...data,
                    adminEmails: data.adminEmails ?? [],
                })
            }
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => { carregar() }, [carregar])

    async function salvar(dados: Partial<ConfigNegocio>, logoArquivo?: File): Promise<void> {
        let logoUrl = dados.logoUrl ?? config.logoUrl
        if (logoArquivo) {
            logoUrl = await uploadImagem(`config/logo_${Date.now()}`, logoArquivo)
        }
        const novaConfig = {
            ...config,
            ...dados,
            logoUrl,
            adminEmails: dados.adminEmails ?? config.adminEmails ?? [],
        }
        await setDoc(doc(db, CONFIG_PATH), novaConfig)
        setConfig(novaConfig)
    }

    return { config, loading, salvar }
}
