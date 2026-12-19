import { avaliarResultadoConsulta } from './avaliador-sql.js'

export function avaliarAcusacao(obtido, esperado, { culpado = 'Fábio', dicasInocentes = {} } = {}) {
  const base = avaliarResultadoConsulta(obtido, esperado)

  if (base.correta) {
    return {
      correta: true,
      mensagem: `Caso encerrado! As provas apontam apenas para ${culpado}.`,
      detalhe: base,
    }
  }

  const nomesRetornados = new Set()
  for (const linha of obtido?.linhas || []) {
    if (typeof linha[0] === 'string') {
      nomesRetornados.add(linha[0])
    }
  }

  const avisosEspecificos = []
  for (const [inocente, explicacao] of Object.entries(dicasInocentes)) {
    if (nomesRetornados.has(inocente)) {
      avisosEspecificos.push(explicacao)
    }
  }

  if (avisosEspecificos.length > 0) {
    return {
      correta: false,
      mensagem: `Essa prova ainda não sustenta a acusação: ${avisosEspecificos.join(' ')} Seu progresso está salvo — revise os filtros e tente novamente.`,
      detalhe: base,
    }
  }

  return {
    correta: false,
    mensagem: `A consulta ainda não prova que apenas ${culpado} é o culpado. ${base.mensagem} Seu progresso está salvo.`,
    detalhe: base,
  }
}
