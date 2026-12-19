function encontrarTabelaFrom(sql, tabelas) {
  const match = String(sql || '').match(/\bFROM\s+([a-zA-Z_][a-zA-Z0-9_]*)/i)
  if (!match) return null
  const nome = match[1].toLowerCase()
  return (tabelas || []).find((t) => t.nome.toLowerCase() === nome) || null
}

function extrairJoins(sql) {
  const regex = /\bJOIN\s+([a-zA-Z_][a-zA-Z0-9_]*)(?:\s+[a-zA-Z_][a-zA-Z0-9_]*)?\s+ON\s+([^\s;]+)\s*=\s*([^\s;]+)/gi
  const encontrados = []
  let match = regex.exec(String(sql || ''))
  while (match) {
    encontrados.push({
      tabela: match[1].toLowerCase(),
      esquerda: match[2],
      direita: match[3],
    })
    match = regex.exec(String(sql || ''))
  }
  return encontrados
}

function extrairColunaLimpa(referencia) {
  const partes = String(referencia || '').split('.')
  return partes[partes.length - 1]
}

export function gerarVisualizacaoSql(sql, resultado, caso) {
  const texto = String(sql || '')
  const temWhere = /\bWHERE\b/i.test(texto)
  const temJoin = /\bJOIN\b/i.test(texto)

  const whereLinhas = []
  const joinFios = []

  const tabelas = caso?.tabelas || []
  const tabelaPrincipal = encontrarTabelaFrom(texto, tabelas)

  if (temWhere && tabelaPrincipal && resultado && Array.isArray(resultado.linhas)) {
    const colunasResultado = (resultado.colunas || []).map((c) => String(c).toLowerCase())
    const valoresMantidos = new Set()

    const idxNome = colunasResultado.indexOf('nome')
    const idxId = colunasResultado.indexOf('id')
    const idxHora = colunasResultado.indexOf('hora')
    const idxItem = colunasResultado.indexOf('item')

    for (const linha of resultado.linhas) {
      if (idxNome >= 0 && linha[idxNome] !== undefined) valoresMantidos.add(`nome:${linha[idxNome]}`)
      if (idxId >= 0 && linha[idxId] !== undefined) valoresMantidos.add(`id:${linha[idxId]}`)
      if (idxHora >= 0 && linha[idxHora] !== undefined) valoresMantidos.add(`hora:${linha[idxHora]}`)
      if (idxItem >= 0 && linha[idxItem] !== undefined) valoresMantidos.add(`item:${linha[idxItem]}`)
    }

    for (const registro of tabelaPrincipal.linhas || []) {
      let mantida = false
      if (idxNome >= 0 && valoresMantidos.has(`nome:${registro.nome}`)) mantida = true
      else if (idxId >= 0 && valoresMantidos.has(`id:${registro.id}`)) mantida = true
      else if (idxHora >= 0 && valoresMantidos.has(`hora:${registro.hora}`)) mantida = true
      else if (idxItem >= 0 && valoresMantidos.has(`item:${registro.item}`)) mantida = true

      const rotulo = registro.nome
        ? `${registro.nome} (${registro.altura_cm ? `${registro.altura_cm} cm` : registro.profissao || ''})`
        : registro.sala
          ? `${registro.sala} às ${registro.hora}`
          : registro.item
            ? `${registro.item} (R$ ${registro.valor})`
            : JSON.stringify(registro)

      whereLinhas.push({
        rotulo,
        mantida,
      })
    }
  }

  if (temJoin && tabelaPrincipal) {
    const joins = extrairJoins(texto)
    for (const j of joins) {
      const tabelaDestino = tabelas.find((t) => t.nome.toLowerCase() === j.tabela)
      if (!tabelaDestino) continue

      const colEsq = extrairColunaLimpa(j.esquerda)
      const colDir = extrairColunaLimpa(j.direita)

      const mapaOrigem = new Map()
      for (const r of tabelaPrincipal.linhas || []) {
        const chave = r[colDir] !== undefined ? r[colDir] : r[colEsq]
        if (chave !== undefined) {
          mapaOrigem.set(chave, r)
        }
      }

      for (const d of tabelaDestino.linhas || []) {
        const chave = d[colEsq] !== undefined ? d[colEsq] : d[colDir]
        const origem = mapaOrigem.get(chave)
        if (!origem) continue

        joinFios.push({
          origemTabela: tabelaPrincipal.nome,
          origemRotulo: origem.nome || `#${origem.id}`,
          destinoTabela: tabelaDestino.nome,
          destinoRotulo: d.sala ? `${d.sala} (${d.hora})` : d.item ? `${d.item} (R$ ${d.valor})` : `#${d.id}`,
          chave: `${j.esquerda} = ${j.direita}`,
        })
      }
    }
  }

  return {
    temWhere,
    temJoin,
    tabelaPrincipal: tabelaPrincipal?.nome || null,
    whereLinhas,
    joinFios: joinFios.slice(0, 12),
  }
}
