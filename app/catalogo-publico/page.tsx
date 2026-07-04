import type { Viewport } from 'next'
import CatalogoPage from './CatalogoPage'

export const viewport: Viewport = {
    themeColor: '#F4C2C2',
}

export default function Page() {
    return <CatalogoPage />
}
