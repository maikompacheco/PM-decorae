'use client'

import { useState, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Sidebar from '@/components/layout/Sidebar'
import Header from '@/components/layout/Header'
import { PageLoading } from '@/components/ui/LoadingSpinner'
import { onAuthChange, signOut, authStateReady } from '@/lib/firebase/auth'
import type { User } from 'firebase/auth'

const BOOTSTRAP_ADMIN_EMAILS = [
    'maikom.pacheco@gmail.com',
    'laratondinflores@gmail.com',
    'matheus.bereta@gmail.com',
    'amanda.bereta.ail@gmail.com',
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [authLoading, setAuthLoading] = useState(true)
    const [sidebarAberta, setSidebarAberta] = useState(false)
    const router = useRouter()
    const pathname = usePathname()

    useEffect(() => {
        let unsub: (() => void) | undefined
        authStateReady().then(() => {
            unsub = onAuthChange(user => {
                setUser(user)
                setAuthLoading(false)
            })
        })
        return () => unsub?.()
    }, [])

    useEffect(() => {
        if (authLoading) return

        if (!user) {
            router.replace('/login')
            return
        }

        const email = (user.email ?? '').toLowerCase()
        if (!BOOTSTRAP_ADMIN_EMAILS.includes(email)) {
            signOut().finally(() => router.replace('/login'))
        }
    }, [authLoading, user, router])

    // Fecha sidebar ao navegar (mobile)
    useEffect(() => {
        setSidebarAberta(false)
    }, [pathname])

    if (authLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-cream">
                <PageLoading />
            </div>
        )
    }

    if (!user) return null

    const email = (user.email ?? '').toLowerCase()
    if (!BOOTSTRAP_ADMIN_EMAILS.includes(email)) return null

    return (
        <div className="flex h-[100dvh] overflow-hidden bg-cream">
            <Sidebar open={sidebarAberta} onClose={() => setSidebarAberta(false)} />

            <div className="flex flex-1 flex-col overflow-hidden lg:ml-0">
                <Header onMenuClick={() => setSidebarAberta(true)} />
                <main className="flex-1 overflow-y-auto p-4 lg:p-6 animate-fade-in">
                    {children}
                </main>
            </div>
        </div>
    )
}
