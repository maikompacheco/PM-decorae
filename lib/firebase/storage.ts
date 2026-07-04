const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME!
const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!

export async function uploadImagem(
    _caminho: string,
    arquivo: File
): Promise<string> {
    const formData = new FormData()
    formData.append('file', arquivo)
    formData.append('upload_preset', UPLOAD_PRESET)

    const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        { method: 'POST', body: formData }
    )

    if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err?.error?.message ?? `Upload falhou: ${res.status}`)
    }

    const data = await res.json()
    return data.secure_url as string
}

export async function deletarImagem(_url: string): Promise<void> {
    // Cloudinary: deleção requer assinatura server-side.
    // As fotos ficam no Cloudinary e podem ser removidas manualmente no console.
    // Para este app, ignoramos a deleção remota.
}
