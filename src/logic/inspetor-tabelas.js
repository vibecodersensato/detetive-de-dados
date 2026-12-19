import { montarBancoMissao } from './sql-core.js'

export function descreverTabelasDisponiveis(SQL, caso, missao, nomesEsperadosCaderno = ['suspeito', 'pista']) {
  const db = montarBancoMissao(SQL, caso, missao)

  try {
    const resultado = []
    const tabelasCaso = caso?.tabelas || []

    for (const tabela of tabelasCaso) {
      const amostraConsulta = db.exec(`SELECT * FROM "${tabela.nome}" LIMIT 3;`)
      const amostra = amostraConsulta.length > 0 ? amostraConsulta[0].values : []
      resultado.push({
        nome: tabela.nome,
        criada: true,
        protegida: Boolean(tabela.protegida),
        colunas: tabela.colunas || [],
        amostra,
        aviso: null,
      })
    }

    const existentes = db.exec("SELECT name FROM sqlite_master WHERE type = 'table';")
    const conjuntoExistentes = new Set(
      existentes.length > 0 ? existentes[0].values.map((linha) => linha[0]) : [],
    )

    for (const nome of nomesEsperadosCaderno) {
      if (tabelasCaso.some((t) => t.nome === nome)) continue

      if (conjuntoExistentes.has(nome)) {
        const info = db.exec(`PRAGMA table_info("${nome}");`)
        const colunas =
          info.length > 0
            ? info[0].values.map((c) => ({
                nome: c[1],
                tipo: c[2] || 'TEXT',
                descricao: 'Coluna criada no seu caderno.',
              }))
            : []
        const amostraConsulta = db.exec(`SELECT * FROM "${nome}" LIMIT 3;`)
        const amostra = amostraConsulta.length > 0 ? amostraConsulta[0].values : []
        resultado.push({
          nome,
          criada: true,
          protegida: false,
          colunas,
          amostra,
          aviso: null,
        })
      } else {
        resultado.push({
          nome,
          criada: false,
          protegida: false,
          colunas: [],
          amostra: [],
          aviso: `A tabela "${nome}" do seu caderno ainda não foi criada. Use CREATE TABLE para criá-la quando a missão pedir.`,
        })
      }
    }

    return resultado
  } finally {
    db.close()
  }
}
