'use client'

import { Menu } from 'lucide-react'

interface Props {
    onMenuClick: () => void
}

export default function Header({ onMenuClick }: Props) {
    return (
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-quartz/50 bg-cream/95 px-4 backdrop-blur-sm lg:hidden">
            <button
                onClick={onMenuClick}
                className="rounded-xl p-2 hover:bg-cream-dark transition-colors"
                aria-label="Abrir menu"
            >
                <Menu className="h-5 w-5 text-primary" />
            </button>
            <span className="font-playfair text-lg font-bold text-primary">Decoraê</span>
        </header>
    )
}
