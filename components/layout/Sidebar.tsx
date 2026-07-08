'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import {
    LayoutDashboard,
    CalendarDays,
    Package,
    Users,
    Wallet,
    Settings,
    LogOut,
    Flower2,
    X,
    Archive,
    Sparkles,
    ExternalLink,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { signOut } from '@/lib/firebase/auth'
import { useRouter } from 'next/navigation'
import { useConfig } from '@/lib/hooks/useConfig'

const NAV = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/reservas', label: 'Reservas', icon: CalendarDays },
    { href: '/catalogo', label: 'Catálogo', icon: Package },
    { href: '/acervo', label: 'Acervo', icon: Archive },
    { href: '/projetos-digitais', label: 'Projetos Digitais', icon: Sparkles },
    { href: '/clientes', label: 'Clientes', icon: Users },
    { href: '/financeiro', label: 'Financeiro', icon: Wallet },
    { href: '/configuracoes', label: 'Configurações', icon: Settings },
]

interface Props {
    open?: boolean
    onClose?: () => void
}

export default function Sidebar({ open = true, onClose }: Props) {
    const pathname = usePathname()
    const router = useRouter()
    const { config } = useConfig()

    async function handleLogout() {
        await signOut()
        router.push('/login')
    }

    return (
        <>
            {/* Overlay mobile */}
            {open && onClose && (
                <div
                    className="fixed inset-0 z-40 bg-black/30 lg:hidden"
                    onClick={onClose}
                />
            )}

            <aside className={cn(
                'fixed left-0 top-0 z-50 flex h-[100dvh] w-60 flex-col bg-cream border-r border-quartz/50',
                'transition-transform duration-300',
                'lg:translate-x-0 lg:static lg:z-auto',
                open ? 'translate-x-0' : '-translate-x-full'
            )}>
                {/* Logo */}
                <div className="relative flex items-center gap-2 px-5 py-5 border-b border-quartz/40">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-rose/40">
                        {config.logoUrl ? (
                            <Image src={config.logoUrl} alt={config.nomeNegocio} width={36} height={36} className="h-full w-full object-cover" />
                        ) : (
                            <Flower2 className="h-5 w-5 text-rose-dark" />
                        )}
                    </div>
                    <div>
                        <span className="font-playfair text-lg font-bold text-primary leading-none">{config.nomeNegocio || 'Decoraê'}</span>
                        <p className="text-[10px] text-muted leading-none mt-0.5">Admin</p>
                    </div>
                    {onClose && (
                        <button
                            onClick={onClose}
                            className="absolute right-3 top-3 rounded-lg p-1 hover:bg-cream-dark lg:hidden"
                        >
                            <X className="h-4 w-4 text-muted" />
                        </button>
                    )}
                </div>

                {/* Navegação */}
                <nav className="flex-1 overflow-y-auto py-4 px-3">
                    <ul className="space-y-1">
                        {NAV.map(({ href, label, icon: Icon }) => {
                            const ativo = pathname === href || pathname.startsWith(href + '/')
                            return (
                                <li key={href}>
                                    <Link
                                        href={href}
                                        onClick={onClose}
                                        className={cn(
                                            'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                                            ativo
                                                ? 'bg-sage/25 text-sage-dark'
                                                : 'text-muted hover:bg-cream-dark hover:text-primary'
                                        )}
                                    >
                                        <Icon className={cn('h-4 w-4 shrink-0', ativo ? 'text-sage-dark' : 'text-quartz-dark')} />
                                        {label}
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>
                </nav>

                {/* Logout */}
                <div className="border-t border-quartz/40 p-3 space-y-1 pb-safe">
                    <a
                        href="/catalogo-publico"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:bg-cream-dark hover:text-primary transition-colors"
                    >
                        <ExternalLink className="h-4 w-4" />
                        Ver Catálogo Público
                    </a>
                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                        <LogOut className="h-4 w-4" />
                        Sair
                    </button>
                </div>
            </aside>
        </>
    )
}
