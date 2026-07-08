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
    origem?: 'catalogo' | 'acervo' | 'avulso'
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

// ─── Item do Acervo (Inventário físico) ──────────────────────────────────────
export interface ItemAcervo {
    id: string
    nome: string
    descricao?: string
    categoria: string
    quantidade: number
    fotos: string[]
    observacoes?: string
    ativo: boolean
    criadoEm: Date
}

// ─── Tipos de Projeto Digital ─────────────────────────────────────────────────
export const TIPOS_PROJETO_DIGITAL = [
    'É só um bolinho',
    'Pocket',
    'Parabéns',
    'Balãozinho',
    'Confete',
] as const
export type TipoProjetoDigital = (typeof TIPOS_PROJETO_DIGITAL)[number]

export const STATUS_PROJETO = ['rascunho', 'apresentado', 'aprovado', 'recusado'] as const
export type StatusProjeto = (typeof STATUS_PROJETO)[number]

export const STATUS_PROJETO_LABELS: Record<StatusProjeto, string> = {
    rascunho: 'Rascunho',
    apresentado: 'Apresentado',
    aprovado: 'Aprovado',
    recusado: 'Recusado',
}

export const STATUS_PROJETO_COLORS: Record<StatusProjeto, string> = {
    rascunho: 'bg-quartz/30 text-quartz-dark border-quartz',
    apresentado: 'bg-gold/30 text-gold-dark border-gold',
    aprovado: 'bg-sage/30 text-sage-dark border-sage',
    recusado: 'bg-red-100 text-red-600 border-red-200',
}

export interface ProjetoDigital {
    id: string
    nome: string
    tipoProjeto: TipoProjetoDigital
    clienteNome: string
    clienteTelefone?: string
    descricao?: string
    fotos: string[]
    valorOrcamento: number
    status: StatusProjeto
    observacoes?: string
    criadoEm: Date
    atualizadoEm: Date
}

// ─── Métricas do Dashboard ────────────────────────────────────────────────────
export interface MetricasMes {
    totalReservas: number
    receitaMes: number
    reservasPendentes: number
    totalItensCatalogo: number
}
