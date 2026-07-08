import { z } from 'zod'
import { TIPOS_PROJETO_DIGITAL } from '@/types'

// ─── Cliente ──────────────────────────────────────────────────────────────────
export const clienteSchema = z.object({
    nome: z.string().min(1, 'Nome é obrigatório'),
    telefone: z.string().min(10, 'Telefone inválido'),
    email: z.string().email('E-mail inválido').optional().or(z.literal('')),
    endereco: z.string().optional(),
    bairro: z.string().optional(),
    cidade: z.string().optional(),
    observacoes: z.string().optional(),
})
export type ClienteForm = z.infer<typeof clienteSchema>

// ─── Item do Catálogo ─────────────────────────────────────────────────────────
export const itemCatalogoSchema = z.object({
    nome: z.string().min(1, 'Nome é obrigatório'),
    descricao: z.string().optional().default(''),
    categoria: z.string().optional().transform(v => v || 'Outros'),
    subcategoria: z.string().optional(),
    preco: z.coerce.number().min(0).default(0),
    quantidadeTotal: z.coerce.number().int().min(1, 'Quantidade mínima é 1'),
    tags: z.array(z.string()),
    ativo: z.boolean().default(true),
})
export type ItemCatalogoForm = z.infer<typeof itemCatalogoSchema>

// ─── Reserva ──────────────────────────────────────────────────────────────────
export const reservaSchema = z.object({
    clienteId: z.string().min(1, 'Selecione um cliente'),
    dataEvento: z.string().min(1, 'Data do evento é obrigatória'),
    dataRetirada: z.string().min(1, 'Data de retirada é obrigatória'),
    dataDevolucao: z.string().min(1, 'Data de devolução é obrigatória'),
    localEvento: z.string().optional(),
    valorPago: z.coerce.number().min(0),
    observacoes: z.string().optional(),
})
export type ReservaForm = z.infer<typeof reservaSchema>

// ─── Despesa ─────────────────────────────────────────────────────────────────
export const despesaSchema = z.object({
    descricao: z.string().min(1, 'Descrição é obrigatória'),
    valor: z.coerce.number().positive('Valor deve ser positivo'),
    categoria: z.string().optional().transform(v => v || 'Outros'),
    data: z.string().min(1, 'Data é obrigatória'),
})
export type DespesaForm = z.infer<typeof despesaSchema>

// ─── Config do Negócio ────────────────────────────────────────────────────────
export const configNegocioSchema = z.object({
    nomeNegocio: z.string().min(1, 'Nome é obrigatório'),
    tagline: z.string().optional(),
    whatsapp: z.string().min(10, 'WhatsApp inválido'),
    email: z.string().email('E-mail inválido').optional().or(z.literal('')),
    instagram: z.string().optional(),
    adminEmails: z.array(z.string().email('E-mail inválido')).default([]),
})
export type ConfigNegocioForm = z.infer<typeof configNegocioSchema>

// ─── Item do Acervo ───────────────────────────────────────────────────────────
export const itemAcervoSchema = z.object({
    nome: z.string().min(1, 'Nome é obrigatório'),
    descricao: z.string().optional().default(''),
    categoria: z.string().optional().transform(v => v || 'Geral'),
    quantidade: z.coerce.number().int().min(1, 'Quantidade mínima é 1'),
    observacoes: z.string().optional(),
    ativo: z.boolean().default(true),
})
export type ItemAcervoForm = z.infer<typeof itemAcervoSchema>

// ─── Projeto Digital ─────────────────────────────────────────────────────────
export const projetoDigitalSchema = z.object({
    nome: z.string().min(1, 'Nome do projeto é obrigatório'),
    tipoProjeto: z.enum(TIPOS_PROJETO_DIGITAL, { required_error: 'Selecione o tipo de projeto' }),
    clienteNome: z.string().min(1, 'Nome do cliente é obrigatório'),
    clienteTelefone: z.string().optional(),
    descricao: z.string().optional(),
    valorOrcamento: z.coerce.number().min(0, 'Valor inválido'),
    status: z.enum(['rascunho', 'apresentado', 'aprovado', 'recusado']).default('rascunho'),
    observacoes: z.string().optional(),
})
export type ProjetoDigitalForm = z.infer<typeof projetoDigitalSchema>
