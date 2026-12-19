import { traduzirErroSql } from './tradutor-erros-sql.js'

export const LIMITE_LINHAS_PADRAO = 200
export const MENSAGEM_PROVA_PROTEGIDA = 'Prova não se altera! Use o seu caderno.'
export const MENSAGEM_TABELA_REMOVIDA =
  'Uma tabela foi apagada com DROP. O estado inicial da missão foi restaurado automaticamente.'

function escaparIdentificador(nome) {
  return `"${String(nome).replaceAll('"', '""')}"`
}

function escaparTextoSql(valor) {
  return `'${String(valor).replaceAll("'", "''")}'`
}

function detectarComandoDrop(sql) {
  const semComentarios = String(sql)
    .replace(/--.*$/gm, ' ')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
  return /\bdrop\s+table\b/i.test(semComentarios)
}

function gerarSqlCriacaoTabela(tabela) {
  const definicoes = tabela.colunas.map((coluna) => {
    const tipo = coluna.tipo ? ` ${coluna.tipo}` : ''
    return `${escaparIdentificador(coluna.nome)}${tipo}`
  })
  return `CREATE TABLE ${escaparIdentificador(tabela.nome)} (${definicoes.join(', ')});`
}

function gerarSqlInsercaoLinha(tabela, linha) {
  const nomes = tabela.colunas.map((c) => escaparIdentificador(c.nome))
  const valores = tabela.colunas.map((c) => {
    const valor = linha[c.nome]
    if (valor === null || valor === undefined) return 'NULL'
    if (typeof valor === 'number') return String(valor)
    return escaparTextoSql(valor)
  })
  return `INSERT INTO ${escaparIdentificador(tabela.nome)} (${nomes.join(', ')}) VALUES (${valores.join(', ')});`
}

function gerarSqlGatilhosProtecao(tabela) {
  const nome = tabela.nome
  const id = escaparIdentificador(nome)
  const msg = escaparTextoSql(MENSAGEM_PROVA_PROTEGIDA)
  const operacoes = ['INSERT', 'UPDATE', 'DELETE']
  return operacoes.map((op) => {
    const gatilho = escaparIdentificador(`proteger_${nome}_${op.toLowerCase()}`)
    return `CREATE TRIGGER ${gatilho} BEFORE ${op} ON ${id} BEGIN SELECT RAISE(ABORT, ${msg}); END;`
  })
}

export function montarBancoMissao(SQL, caso, missao) {
  const db = new SQL.Database()

  for (const tabela of caso.tabelas || []) {
    db.run(gerarSqlCriacaoTabela(tabela))
    for (const linha of tabela.linhas || []) {
      db.run(gerarSqlInsercaoLinha(tabela, linha))
    }
  }

  if (missao && missao.sqlInicialExtra) {
    db.run(missao.sqlInicialExtra)
  }

  for (const tabela of caso.tabelas || []) {
    if (tabela.protegida) {
      for (const sqlGatilho of gerarSqlGatilhosProtecao(tabela)) {
        db.run(sqlGatilho)
      }
    }
  }

  return db
}

export function executarConsultaLimitada(db, sql, limiteLinhas = LIMITE_LINHAS_PADRAO) {
  const resultados = db.exec(sql)
  if (!resultados || resultados.length === 0) {
    return {
      colunas: [],
      linhas: [],
      totalLinhas: 0,
      truncado: false,
      aviso: null,
    }
  }

  const ultimo = resultados[resultados.length - 1]
  const totalLinhas = ultimo.values.length
  const truncado = totalLinhas > limiteLinhas
  const linhas = truncado ? ultimo.values.slice(0, limiteLinhas) : ultimo.values
  const aviso = truncado ? `Mostrando ${limiteLinhas} de ${totalLinhas} linhas.` : null

  return {
    colunas: ultimo.columns,
    linhas,
    totalLinhas,
    truncado,
    aviso,
  }
}

export function criarSessaoSql(SQL) {
  let db = null
  let casoAtual = null
  let missaoAtual = null

  function fechar() {
    if (db) {
      db.close()
      db = null
    }
  }

  function restaurar() {
    fechar()
    if (!casoAtual) {
      throw new Error('Nenhum caso carregado para restaurar.')
    }
    db = montarBancoMissao(SQL, casoAtual, missaoAtual)
  }

  function carregarMissao(caso, missao) {
    casoAtual = caso
    missaoAtual = missao || null
    restaurar()
    return { ok: true }
  }

  function executar(sql, limiteLinhas = LIMITE_LINHAS_PADRAO) {
    if (!db) {
      return {
        ok: false,
        codigo: 'ERRO_INIT',
        mensagem: 'O banco da missão ainda não foi carregado.',
        detalheOriginal: null,
      }
    }

    const texto = String(sql || '').trim()
    if (!texto) {
      return {
        ok: false,
        codigo: 'ERRO_SQL',
        mensagem: 'Escreva um comando SQL antes de executar.',
        detalheOriginal: null,
      }
    }

    if (detectarComandoDrop(texto)) {
      restaurar()
      return {
        ok: false,
        codigo: 'TABELA_REMOVIDA',
        mensagem: MENSAGEM_TABELA_REMOVIDA,
        detalheOriginal: null,
        restaurado: true,
      }
    }

    try {
      const resultado = executarConsultaLimitada(db, texto, limiteLinhas)
      return {
        ok: true,
        resultado,
      }
    } catch (erro) {
      const detalhe = erro instanceof Error ? erro.message : String(erro)
      if (detalhe.includes(MENSAGEM_PROVA_PROTEGIDA)) {
        return {
          ok: false,
          codigo: 'PROVA_PROTEGIDA',
          mensagem: MENSAGEM_PROVA_PROTEGIDA,
          detalheOriginal: detalhe,
        }
      }
      const traducao = traduzirErroSql(detalhe)
      return {
        ok: false,
        codigo: 'ERRO_SQL',
        titulo: traducao.titulo,
        mensagem: traducao.explicacao,
        trechoProvavel: traducao.trechoProvavel,
        detalheOriginal: traducao.detalheOriginal,
      }
    }
  }

  return {
    carregarMissao,
    executar,
    restaurar,
    fechar,
  }
}
