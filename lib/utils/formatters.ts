import { format, parseISO, isValid } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function formatarMoeda(valor: number): string {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    }).format(valor)
}

export function formatarData(data: Date | string | undefined, padrao = "dd/MM/yyyy"): string {
    if (!data) return '—'
    const d = typeof data === 'string' ? parseISO(data) : data
    if (!isValid(d)) return '—'
    return format(d, padrao, { locale: ptBR })
}

export function formatarDataExtenso(data: Date | string | undefined): string {
    return formatarData(data, "d 'de' MMMM 'de' yyyy")
}

export function formatarTelefone(tel: string): string {
    const n = tel.replace(/\D/g, '')
    if (n.length === 11) return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`
    if (n.length === 10) return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`
    return tel
}

export function linkWhatsApp(numero: string, mensagem: string): string {
    const n = numero.replace(/\D/g, '')
    // Números brasileiros com DDD têm 10-11 dígitos — adiciona o DDI 55 se não tiver
    const completo = n.length <= 11 ? `55${n}` : n
    return `https://wa.me/${completo}?text=${encodeURIComponent(mensagem)}`
}

export function mesAnoLabel(mes: number, ano: number): string {
    const d = new Date(ano, mes - 1, 1)
    return format(d, "MMMM 'de' yyyy", { locale: ptBR })
}
