import {
    GoogleAuthProvider,
    signInWithPopup,
    signInWithRedirect,
    getRedirectResult,
    signOut as firebaseSignOut,
    onAuthStateChanged,
    type User,
} from 'firebase/auth'
import { auth } from './config'

const provider = new GoogleAuthProvider()

const ADMIN_EMAILS = [
    'maikom.pacheco@gmail.com',
    'laratondinflores@gmail.com',
]

async function validarAcesso(user: User): Promise<User> {
    const email = (user.email ?? '').toLowerCase()
    if (!ADMIN_EMAILS.includes(email)) {
        await firebaseSignOut(auth)
        throw new Error('Acesso não autorizado. Use a conta cadastrada.')
    }
    return user
}

export async function signInWithGoogle(): Promise<User> {
    try {
        const result = await signInWithPopup(auth, provider)
        return await validarAcesso(result.user)
    } catch (error) {
        const code = typeof error === 'object' && error && 'code' in error
            ? String((error as { code?: string }).code)
            : ''
        // Usuário fechou o popup intencionalmente — não fazer nada
        if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
            return new Promise<User>(() => { })
        }
        // Qualquer outro erro (bloqueado, interno, iOS) → redirecionar
        await signInWithRedirect(auth, provider)
        return new Promise<User>(() => { })
    }
}

export async function processarRedirect(): Promise<void> {
    // Apenas processa o redirect — autorização é verificada pelo layout
    await getRedirectResult(auth)
}


export async function signOut(): Promise<void> {
    await firebaseSignOut(auth)
}

export function onAuthChange(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, callback)
}

export function authStateReady(): Promise<void> {
    return auth.authStateReady()
}
