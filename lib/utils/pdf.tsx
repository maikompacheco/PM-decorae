import {
    Document, Page, Text, View, StyleSheet, pdf, Font,
} from '@react-pdf/renderer'
import type { Reserva, ConfigNegocio } from '@/types'
import { formatarData, formatarTelefone } from './formatters'

const estilos = StyleSheet.create({
    pagina: { padding: 40, fontFamily: 'Helvetica', backgroundColor: '#FFF8F0', color: '#3D3035' },
    cabecalho: { marginBottom: 24, borderBottomWidth: 1, borderBottomColor: '#D4C5C7', paddingBottom: 16 },
    marca: { fontSize: 22, fontFamily: 'Helvetica-Bold', color: '#3D3035', letterSpacing: 1 },
    tagline: { fontSize: 10, color: '#7C6B6F', marginTop: 2 },
    numero: { fontSize: 10, color: '#7C6B6F', marginTop: 8 },
    secao: { marginBottom: 16 },
    titulo: { fontSize: 11, fontFamily: 'Helvetica-Bold', color: '#3D3035', marginBottom: 8 },
    linha: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
    label: { fontSize: 10, color: '#7C6B6F' },
    valor: { fontSize: 10, color: '#3D3035' },
    tabelaHeader: { flexDirection: 'row', backgroundColor: '#B2C9AD', padding: '6 8', borderRadius: 4, marginBottom: 2 },
    tabelaLinha: { flexDirection: 'row', padding: '5 8', backgroundColor: '#fff', marginBottom: 1, borderRadius: 4 },
    colNome: { flex: 3, fontSize: 10 },
    colQtd: { flex: 1, fontSize: 10, textAlign: 'center' },
    colPreco: { flex: 1.5, fontSize: 10, textAlign: 'right' },
    colTotal: { flex: 1.5, fontSize: 10, textAlign: 'right' },
    totais: { marginTop: 8, borderTopWidth: 1, borderTopColor: '#D4C5C7', paddingTop: 8 },
    rodape: { position: 'absolute', bottom: 30, left: 40, right: 40, textAlign: 'center', fontSize: 9, color: '#7C6B6F', borderTopWidth: 1, borderTopColor: '#D4C5C7', paddingTop: 8 },
})

function formatarBRL(valor: number) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor)
}

function OrcamentoPDF({ reserva, config }: { reserva: Reserva; config: ConfigNegocio }) {
    return (
        <Document>
            <Page size="A4" style={estilos.pagina}>
                {/* Cabeçalho */}
                <View style={estilos.cabecalho}>
                    <Text style={estilos.marca}>{config.nomeNegocio}</Text>
                    {config.tagline && <Text style={estilos.tagline}>{config.tagline}</Text>}
                    <Text style={estilos.numero}>
                        Orçamento #{reserva.id.slice(-6).toUpperCase()} · Emitido em {formatarData(new Date())}
                    </Text>
                </View>

                {/* Dados do cliente */}
                <View style={estilos.secao}>
                    <Text style={estilos.titulo}>Dados do Cliente</Text>
                    <View style={estilos.linha}>
                        <Text style={estilos.label}>Nome</Text>
                        <Text style={estilos.valor}>{reserva.nomeCliente}</Text>
                    </View>
                    <View style={estilos.linha}>
                        <Text style={estilos.label}>Telefone</Text>
                        <Text style={estilos.valor}>{formatarTelefone(reserva.telefoneCliente)}</Text>
                    </View>
                </View>

                {/* Datas do evento */}
                <View style={estilos.secao}>
                    <Text style={estilos.titulo}>Detalhes do Evento</Text>
                    <View style={estilos.linha}>
                        <Text style={estilos.label}>Data do Evento</Text>
                        <Text style={estilos.valor}>{formatarData(reserva.dataEvento)}</Text>
                    </View>
                    <View style={estilos.linha}>
                        <Text style={estilos.label}>Retirada</Text>
                        <Text style={estilos.valor}>{formatarData(reserva.dataRetirada)}</Text>
                    </View>
                    <View style={estilos.linha}>
                        <Text style={estilos.label}>Devolução</Text>
                        <Text style={estilos.valor}>{formatarData(reserva.dataDevolucao)}</Text>
                    </View>
                    {reserva.localEvento && (
                        <View style={estilos.linha}>
                            <Text style={estilos.label}>Local</Text>
                            <Text style={estilos.valor}>{reserva.localEvento}</Text>
                        </View>
                    )}
                </View>

                {/* Itens */}
                <View style={estilos.secao}>
                    <Text style={estilos.titulo}>Itens</Text>
                    <View style={estilos.tabelaHeader}>
                        <Text style={[estilos.colNome, { color: '#fff' }]}>Item</Text>
                        <Text style={[estilos.colQtd, { color: '#fff' }]}>Qtd</Text>
                        <Text style={[estilos.colPreco, { color: '#fff' }]}>Unitário</Text>
                        <Text style={[estilos.colTotal, { color: '#fff' }]}>Subtotal</Text>
                    </View>
                    {reserva.itens.map((item, i) => (
                        <View key={i} style={estilos.tabelaLinha}>
                            <Text style={estilos.colNome}>{item.nomeItem}</Text>
                            <Text style={estilos.colQtd}>{item.quantidade}</Text>
                            <Text style={estilos.colPreco}>{formatarBRL(item.precoUnitario)}</Text>
                            <Text style={estilos.colTotal}>{formatarBRL(item.quantidade * item.precoUnitario)}</Text>
                        </View>
                    ))}

                    {/* Totais */}
                    <View style={estilos.totais}>
                        <View style={estilos.linha}>
                            <Text style={estilos.label}>Total</Text>
                            <Text style={[estilos.valor, { fontFamily: 'Helvetica-Bold' }]}>{formatarBRL(reserva.totalValor)}</Text>
                        </View>
                        <View style={estilos.linha}>
                            <Text style={estilos.label}>Valor Pago</Text>
                            <Text style={estilos.valor}>{formatarBRL(reserva.valorPago)}</Text>
                        </View>
                        <View style={estilos.linha}>
                            <Text style={[estilos.label, { color: '#D4929E' }]}>Saldo Devedor</Text>
                            <Text style={[estilos.valor, { color: '#D4929E', fontFamily: 'Helvetica-Bold' }]}>{formatarBRL(reserva.saldoDevedor)}</Text>
                        </View>
                    </View>
                </View>

                {reserva.observacoes && (
                    <View style={estilos.secao}>
                        <Text style={estilos.titulo}>Observações</Text>
                        <Text style={[estilos.valor, { fontSize: 10, color: '#7C6B6F' }]}>{reserva.observacoes}</Text>
                    </View>
                )}

                {/* Rodapé */}
                <Text style={estilos.rodape}>
                    Obrigada pela confiança! 🌸 {config.nomeNegocio} · {config.whatsapp}{config.instagram ? ` · @${config.instagram}` : ''}
                </Text>
            </Page>
        </Document>
    )
}

export async function gerarPDFReserva(reserva: Reserva, config: ConfigNegocio): Promise<void> {
    const blob = await pdf(<OrcamentoPDF reserva={reserva} config={config} />).toBlob()
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `orcamento-decorae-${reserva.id.slice(-6).toUpperCase()}.pdf`
    link.click()
    URL.revokeObjectURL(url)
}
