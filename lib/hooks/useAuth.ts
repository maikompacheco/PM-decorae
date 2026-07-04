'use client'

import { useState, useEffect } from 'react'
import { type User } from 'firebase/auth'
import { onAuthChange, signInWithGoogle, signOut } from '@/lib/firebase/auth'

export function useAuth() {
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const unsub = onAuthChange(u => {
            setUser(u)
            setLoading(false)
        })
        return unsub
    }, [])

    return { user, loading, signInWithGoogle, signOut }
}
