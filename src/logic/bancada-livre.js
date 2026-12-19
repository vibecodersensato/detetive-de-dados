export function bancadaLivreLiberada(caso, progresso) {
  const cap1 = caso?.capitulos?.[0]
  if (!cap1 || !Array.isArray(cap1.missoes) || cap1.missoes.length === 0) {
    return { liberada: false, motivo: 'Capítulo 1 não encontrado.' }
  }

  const resolvidas = progresso?.missoesResolvidas || {}
  const pendentes = cap1.missoes.filter((m) => !(resolvidas[m.id]?.estrelas > 0))

  if (pendentes.length > 0) {
    return {
      liberada: false,
      motivo: `A bancada livre libera ao concluir o Capítulo 1 (faltam ${pendentes.length} missão/missões).`,
    }
  }

  return {
    liberada: true,
    motivo: null,
  }
}

export function formatarSqlBasico(sql = '') {
  const limpo = String(sql || '').replace(/\s+/g, ' ').trim()
  if (!limpo) return ''

  return limpo
    .replace(
      /\s+(FROM|WHERE|INNER JOIN|LEFT JOIN|RIGHT JOIN|JOIN|GROUP BY|HAVING|ORDER BY|LIMIT|SET|VALUES)\b/gi,
      '\n$1',
    )
    .replace(/\s+(AND|OR)\b/gi, '\n  $1')
    .trim()
}

export function criarCasoBancadaLivre(caso) {
  return {
    ...caso,
    id: `${caso.id}-bancada`,
    tabelas: (caso.tabelas || []).map((tabela) => ({
      ...tabela,
      protegida: false,
      linhas: (tabela.linhas || []).map((linha) => ({ ...linha })),
    })),
  }
}
