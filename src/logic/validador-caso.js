import { criarSessaoSql } from './sql-core.js'

function serializarLinha(linha) {
  return JSON.stringify(linha)
}

function compararResultados(obtido, esperado) {
  if (!esperado || !Array.isArray(esperado.colunas) || !Array.isArray(esperado.linhas)) {
    return { valido: false, erro: 'Resultado esperado ausente ou malformado.' }
  }

  if (obtido.colunas.length !== esperado.colunas.length) {
    return {
      valido: false,
      erro: `Quantidade de colunas incompatível: esperado ${esperado.colunas.length}, obtido ${obtido.colunas.length}.`,
    }
  }

  if (obtido.linhas.length !== esperado.linhas.length) {
    return {
      valido: false,
      erro: `Quantidade de linhas incompatível: esperado ${esperado.linhas.length}, obtido ${obtido.linhas.length}.`,
    }
  }

  const obtidoSerializado = obtido.linhas.map(serializarLinha)
  const esperadoSerializado = esperado.linhas.map(serializarLinha)

  if (esperado.ordenado) {
    for (let i = 0; i < esperadoSerializado.length; i += 1) {
      if (obtidoSerializado[i] !== esperadoSerializado[i]) {
        return {
          valido: false,
          erro: `Ordem ou valor diferente na linha ${i + 1}.`,
        }
      }
    }
    return { valido: true, erro: null }
  }

  const ordenadoObtido = [...obtidoSerializado].sort()
  const ordenadoEsperado = [...esperadoSerializado].sort()
  for (let i = 0; i < ordenadoEsperado.length; i += 1) {
    if (ordenadoObtido[i] !== ordenadoEsperado[i]) {
      return {
        valido: false,
        erro: 'Os registros retornados não coincidem com o resultado esperado.',
      }
    }
  }

  return { valido: true, erro: null }
}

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

        const comparacao = compararResultados(execucao.resultado, missao.esperado)
        if (!comparacao.valido) {
          erros.push(`Missão "${missao.id}": ${comparacao.erro}`)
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
