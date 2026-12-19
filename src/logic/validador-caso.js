import { criarSessaoSql } from './sql-core.js'
import { avaliarResultadoConsulta } from './avaliador-sql.js'
import { avaliarAcusacao } from './acusacao.js'

export function validarEstruturaCaso(caso) {
  const erros = []

  if (!caso || typeof caso !== 'object') {
    return ['O pacote do caso precisa ser um objeto.']
  }
  if (caso.schemaVersion !== 1) {
    erros.push('schemaVersion deve ser 1.')
  }
  if (!caso.id || typeof caso.id !== 'string') {
    erros.push('Campo id é obrigatório.')
  }
  if (!caso.titulo || typeof caso.titulo !== 'string') {
    erros.push('Campo titulo é obrigatório.')
  }
  if (!Array.isArray(caso.tabelas) || caso.tabelas.length === 0) {
    erros.push('O caso precisa definir ao menos uma tabela.')
  } else {
    for (const tabela of caso.tabelas) {
      if (!tabela.nome || !Array.isArray(tabela.colunas) || tabela.colunas.length === 0) {
        erros.push(`Tabela inválida: "${tabela?.nome || 'sem nome'}".`)
      }
    }
  }
  if (!Array.isArray(caso.capitulos) || caso.capitulos.length === 0) {
    erros.push('O caso precisa definir ao menos um capítulo.')
  } else {
    for (const capitulo of caso.capitulos) {
      if (!capitulo.id || !Array.isArray(capitulo.missoes) || capitulo.missoes.length === 0) {
        erros.push(`Capítulo inválido ou sem missões: "${capitulo?.id || 'sem id'}".`)
      }
    }
  }

  return erros
}

export function validarCaso(SQL, caso) {
  const erros = validarEstruturaCaso(caso)
  if (erros.length > 0) {
    return { valido: false, erros, missoesValidadas: 0 }
  }

  const sessao = criarSessaoSql(SQL)
  let missoesValidadas = 0

  try {
    for (const capitulo of caso.capitulos) {
      for (const missao of capitulo.missoes) {
        if (!missao.id || typeof missao.solucao !== 'string' || !missao.solucao.trim()) {
          erros.push(`Missão "${missao?.id || 'sem id'}" sem solução válida.`)
          continue
        }

        sessao.carregarMissao(caso, missao)
        const execucao = sessao.executar(missao.solucao)
        if (!execucao.ok) {
          erros.push(`Missão "${missao.id}": falha ao executar solução (${execucao.mensagem}).`)
          continue
        }

        let resultadoParaComparar = execucao.resultado
        if (missao.tipoValidacao === 'estado-tabela') {
          if (!missao.consultaVerificacao) {
            erros.push(`Missão "${missao.id}": tipo estado-tabela exige consultaVerificacao.`)
            continue
          }
          const verificacao = sessao.executar(missao.consultaVerificacao)
          if (!verificacao.ok) {
            erros.push(`Missão "${missao.id}": falha ao conferir estado da tabela (${verificacao.mensagem}).`)
            continue
          }
          resultadoParaComparar = verificacao.resultado
        }

        const comparacao =
          missao.tipoValidacao === 'acusacao'
            ? avaliarAcusacao(resultadoParaComparar, missao.esperado, {
                culpado: missao.culpadoEsperado,
                dicasInocentes: missao.dicasInocentes,
              })
            : avaliarResultadoConsulta(resultadoParaComparar, missao.esperado)

        if (!comparacao.correta) {
          erros.push(`Missão "${missao.id}": ${comparacao.mensagem}`)
          continue
        }

        missoesValidadas += 1
      }
    }
  } finally {
    sessao.fechar()
  }

  return {
    valido: erros.length === 0,
    erros,
    missoesValidadas,
  }
}
