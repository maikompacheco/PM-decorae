import {
    collection,
    doc,
    getDocs,
    getDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    serverTimestamp,
    Timestamp,
    type QueryConstraint,
} from 'firebase/firestore'
import { db } from './config'

// ─── Helpers de conversão ────────────────────────────────────────────────────
export function timestampToDate(ts: Timestamp | Date | undefined): Date {
    if (!ts) return new Date()
    if (ts instanceof Timestamp) return ts.toDate()
    return ts
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function convertDates(data: Record<string, any>): Record<string, any> {
    const result = { ...data }
    for (const key of Object.keys(result)) {
        if (result[key] instanceof Timestamp) {
            result[key] = result[key].toDate()
        }
    }
    return result
}

// ─── CRUD Genérico ────────────────────────────────────────────────────────────
export async function getAll<T>(
    colecao: string,
    constraints: QueryConstraint[] = []
): Promise<T[]> {
    const ref = collection(db, colecao)
    const q = constraints.length ? query(ref, ...constraints) : query(ref)
    const snap = await getDocs(q)
    return snap.docs.map(d => ({ id: d.id, ...convertDates(d.data()) } as T))
}

export async function getById<T>(colecao: string, id: string): Promise<T | null> {
    const ref = doc(db, colecao, id)
    const snap = await getDoc(ref)
    if (!snap.exists()) return null
    return { id: snap.id, ...convertDates(snap.data()) } as T
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function create(colecao: string, data: Record<string, any>): Promise<string> {
    const ref = await addDoc(collection(db, colecao), {
        ...data,
        criadoEm: serverTimestamp(),
    })
    return ref.id
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function update(colecao: string, id: string, data: Record<string, any>): Promise<void> {
    await updateDoc(doc(db, colecao, id), {
        ...data,
        atualizadoEm: serverTimestamp(),
    })
}

export async function remove(colecao: string, id: string): Promise<void> {
    await deleteDoc(doc(db, colecao, id))
}

// ─── Queries reutilizáveis ────────────────────────────────────────────────────
export { where, orderBy, collection, doc, serverTimestamp, Timestamp }
