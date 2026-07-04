'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { Upload, X, ImageIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
    fotos?: string[]
    onChange: (arquivos: File[]) => void
    onRemoverFoto?: (url: string) => void
    maxFotos?: number
    className?: string
}

export default function ImageUpload({
    fotos = [],
    onChange,
    onRemoverFoto,
    maxFotos = 5,
    className,
}: Props) {
    const inputRef = useRef<HTMLInputElement>(null)
    const [previews, setPreviews] = useState<{ file: File; url: string }[]>([])

    function handleFiles(files: FileList | null) {
        if (!files) return
        const novos = Array.from(files).slice(0, maxFotos - fotos.length - previews.length)
        const novosPreview = novos.map(f => ({ file: f, url: URL.createObjectURL(f) }))
        setPreviews(p => [...p, ...novosPreview])
        onChange([...previews.map(p => p.file), ...novos])
    }

    function removerPreview(url: string) {
        setPreviews(p => {
            const novo = p.filter(pr => pr.url !== url)
            onChange(novo.map(pr => pr.file))
            return novo
        })
    }

    const totalFotos = fotos.length + previews.length
    const podeAdicionar = totalFotos < maxFotos

    return (
        <div className={cn('space-y-3', className)}>
            <div className="flex flex-wrap gap-2">
                {fotos.map(url => (
                    <div key={url} className="relative h-24 w-24 overflow-hidden rounded-xl border border-quartz">
                        <Image src={url} alt="Foto" fill className="object-cover" sizes="96px" />
                        {onRemoverFoto && (
                            <button
                                type="button"
                                onClick={() => onRemoverFoto(url)}
                                className="absolute right-1 top-1 rounded-full bg-white/80 p-0.5 hover:bg-white transition-colors"
                            >
                                <X className="h-3 w-3 text-primary" />
                            </button>
                        )}
                    </div>
                ))}
                {previews.map(({ url }) => (
                    <div key={url} className="relative h-24 w-24 overflow-hidden rounded-xl border border-sage">
                        <Image src={url} alt="Preview" fill className="object-cover" sizes="96px" />
                        <button
                            type="button"
                            onClick={() => removerPreview(url)}
                            className="absolute right-1 top-1 rounded-full bg-white/80 p-0.5 hover:bg-white transition-colors"
                        >
                            <X className="h-3 w-3 text-primary" />
                        </button>
                    </div>
                ))}
                {podeAdicionar && (
                    <button
                        type="button"
                        onClick={() => inputRef.current?.click()}
                        className="flex h-24 w-24 flex-col items-center justify-center rounded-xl border-2 border-dashed border-quartz bg-cream-dark hover:border-sage hover:bg-sage/10 transition-colors"
                    >
                        <Upload className="h-5 w-5 text-muted" />
                        <span className="mt-1 text-xs text-muted">Adicionar</span>
                    </button>
                )}
                {fotos.length === 0 && previews.length === 0 && (
                    <p className="flex items-center gap-2 text-sm text-muted">
                        <ImageIcon className="h-4 w-4" />
                        Nenhuma foto adicionada
                    </p>
                )}
            </div>
            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={e => handleFiles(e.target.files)}
            />
            <p className="text-xs text-muted">
                {totalFotos}/{maxFotos} fotos — Formatos: JPG, PNG, WEBP
            </p>
        </div>
    )
}
