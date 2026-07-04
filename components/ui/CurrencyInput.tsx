'use client'

import { useRef } from 'react'
import { cn } from '@/lib/utils'

interface CurrencyInputProps {
    value: number
    onChange: (value: number) => void
    className?: string
    placeholder?: string
    disabled?: boolean
    id?: string
}

/**
 * Input monetário com máscara automática no padrão brasileiro.
 * Digitar "1500" exibe "R$ 1.500,00".
 * Armazena centavos internamente e converte para reais no onChange.
 */
export default function CurrencyInput({
    value,
    onChange,
    className,
    placeholder = 'R$ 0,00',
    disabled,
    id,
}: CurrencyInputProps) {
    const inputRef = useRef<HTMLInputElement>(null)

    // Formata o número para exibição
    function formatar(num: number): string {
        if (!num && num !== 0) return ''
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
            minimumFractionDigits: 2,
        }).format(num)
    }

    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
        // Remove tudo que não é dígito
        const apenasDigitos = e.target.value.replace(/\D/g, '')
        if (!apenasDigitos) {
            onChange(0)
            return
        }
        // Interpreta como centavos: "1500" → 15,00
        const centavos = parseInt(apenasDigitos, 10)
        const reais = centavos / 100
        onChange(reais)
    }

    function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
        // Permite Backspace, Delete, Tab, Escape, Enter e teclas de navegação
        const permitidas = ['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight', 'Home', 'End']
        if (permitidas.includes(e.key)) return
        // Permite Ctrl/Cmd + A, C, V, X
        if ((e.ctrlKey || e.metaKey) && ['a', 'c', 'v', 'x'].includes(e.key.toLowerCase())) return
        // Bloqueia letras que não são dígitos
        if (!/\d/.test(e.key)) e.preventDefault()
    }

    return (
        <input
            ref={inputRef}
            id={id}
            type="text"
            inputMode="numeric"
            value={formatar(value)}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder={placeholder}
            className={cn(className)}
        />
    )
}
