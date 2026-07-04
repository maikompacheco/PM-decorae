'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Flower2, Sparkles } from 'lucide-react'
import WatercolorBackground from '@/components/layout/WatercolorBackground'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { authStateReady, onAuthChange, processarRedirect, signInWithGoogle } from '@/lib/firebase/auth'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    useEffect(() => {
        let unsub: (() => void) | undefined
        let cancelled = false

        authStateReady()
            .then(() => processarRedirect())
            .catch(err => {
                if (err instanceof Error && err.message) toast.error(err.message)
            })
            .finally(() => {
                if (cancelled) return
                unsub = onAuthChange(user => {
                    if (user) router.replace('/dashboard')
                })
            })

        return () => {
            cancelled = true
            unsub?.()
        }
    }, [router])

    async function handleGoogle() {
        setLoading(true)
        try {
            await signInWithGoogle()
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Erro ao entrar com o Google.'
            if (msg) toast.error(msg)
        } finally {
            setLoading(false)
        }
    }

    return (
        <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-cream p-6">
            <WatercolorBackground />

            <div className="relative w-full max-w-sm animate-fade-in">
                <div className="rounded-3xl border border-quartz/50 bg-white/80 backdrop-blur-sm px-8 py-10 shadow-xl text-center">
                    <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-rose/30">
                        <Flower2 className="h-8 w-8 text-rose-dark" />
                    </div>

                    <h1 className="font-playfair text-3xl font-bold text-primary">Decoraê</h1>
                    <p className="mt-2 text-sm text-muted">Decorações com essência e afeto</p>

                    <div className="my-8 h-px bg-quartz/40" />

                    <button
                        onClick={handleGoogle}
                        disabled={loading}
                        className="flex w-full items-center justify-center gap-3 rounded-2xl bg-sage px-5 py-3.5 text-sm font-medium text-white shadow-sm hover:bg-sage-dark transition-colors disabled:opacity-60"
                    >
                        {loading ? (
                            <LoadingSpinner size="sm" className="border-white/40 border-t-white" />
                        ) : (
                            <>
                                <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden>
                                    <path fill="#fff" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                    <path fill="rgba(255,255,255,0.8)" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                    <path fill="rgba(255,255,255,0.6)" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                    <path fill="rgba(255,255,255,0.9)" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                </svg>
                                Entrar com Google
                            </>
                        )}
                    </button>

                    <p className="mt-6 flex items-center justify-center gap-1 text-xs text-muted">
                        <Sparkles className="h-3 w-3" />
                        Acesso restrito à administradora
                    </p>
                </div>
            </div>
        </main>
    )
}

