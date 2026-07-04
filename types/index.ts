// ─── Status de Reserva ───────────────────────────────────────────────────────
export type StatusReserva =
    | 'pendente'
    | 'confirmada'
    | 'em_preparacao'
    | 'entregue'
    | 'devolvida'
    | 'cancelada'

export const STATUS_LABELS: Record<StatusReserva, string> = {
    pendente: 'Pendente',
    confirmada: 'Confirmada',
    em_preparacao: 'Em Preparação',
    entregue: 'Entregue',
    devolvida: 'Devolvida',
    cancelada: 'Cancelada',
}

export const STATUS_COLORS: Record<StatusReserva, string> = {
    pendente: 'bg-gold/30 text-gold-dark border-gold',
    confirmada: 'bg-sage/30 text-sage-dark border-sage',
    em_preparacao: 'bg-rose/30 text-rose-dark border-rose',
    entregue: 'bg-blue-100 text-blue-700 border-blue-200',
    devolvida: 'bg-quartz/30 text-quartz-dark border-quartz',
    cancelada: 'bg-red-100 text-red-600 border-red-200',
}

// ─── Workflow de status ───────────────────────────────────────────────────────
export const STATUS_WORKFLOW: Record<StatusReserva, StatusReserva[]> = {
    pendente: ['confirmada', 'cancelada'],
    confirmada: ['em_preparacao', 'cancelada'],
    em_preparacao: ['entregue'],
    entregue: ['devolvida'],
    devolvida: [],
    cancelada: [],
}

// ─── Cliente ─────────────────────────────────────────────────────────────────
export interface Cliente {
    id: string
    nome: string
    telefone: string
    email?: string
    endereco?: string
    bairro?: string
    cidade?: string
    observacoes?: string
    criadoEm: Date
}

// ─── Item do Catálogo ─────────────────────────────────────────────────────────
export interface ItemCatalogo {
    id: string
    nome: string
    descricao: string
    categoria: string
    preco: number
    quantidadeTotal: number
    fotos: string[]
    subcategoria?: string
    tags: string[]
    ativo: boolean
}

// ─── Reserva ──────────────────────────────────────────────────────────────────
export interface ItemReserva {
    itemId: string
    nomeItem: string
    quantidade: number
    precoUnitario: number
}

export interface Reserva {
    id: string
    clienteId: string
    nomeCliente: string
    telefoneCliente: string
    dataEvento: Date
    dataRetirada: Date
    dataDevolucao: Date
    localEvento?: string
    itens: ItemReserva[]
    totalValor: number
    valorPago: number
    saldoDevedor: number
    status: StatusReserva
    observacoes?: string
    criadoEm: Date
    atualizadoEm: Date
}

// ─── Despesa ─────────────────────────────────────────────────────────────────
export interface Despesa {
    id: string
    descricao: string
    valor: number
    categoria: string
    data: Date
    criadoEm: Date
}

// ─── Configurações do Negócio ─────────────────────────────────────────────────
export interface ConfigNegocio {
    nomeNegocio: string
    tagline: string
    whatsapp: string
    email: string
    instagram?: string
    logoUrl?: string
    adminEmails?: string[]
}

// ─── Métricas do Dashboard ────────────────────────────────────────────────────
export interface MetricasMes {
    totalReservas: number
    receitaMes: number
    reservasPendentes: number
    totalItensCatalogo: number
}
