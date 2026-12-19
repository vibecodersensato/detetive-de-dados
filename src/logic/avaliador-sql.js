const MAX_EXEMPLOS_DIFF = 3

function serializarLinha(linha) {
  return JSON.stringify(linha)
}

function contarOcorrencias(linhas) {
  const mapa = new Map()
  for (const linha of linhas) {
    const chave = serializarLinha(linha)
    const atual = mapa.get(chave)
    if (atual) {
      atual.quantidade += 1
    } else {
      mapa.set(chave, { linha, quantidade: 1 })
    }
  }
  return mapa
}

export function avaliarResultadoConsulta(obtido, esperado) {
  if (!esperado || !Array.isArray(esperado.colunas) || !Array.isArray(esperado.linhas)) {
    return {
      correta: false,
      tipo: 'ESPERADO_INVALIDO',
      mensagem: 'Resultado esperado ausente ou malformado.',
      resumo: null,
      extras: [],
      faltando: [],
      foraDeOrdem: false,
    }
  }

  const colunasObtidas = Array.isArray(obtido?.colunas) ? obtido.colunas : []
  const linhasObtidas = Array.isArray(obtido?.linhas) ? obtido.linhas : []

  if (colunasObtidas.length !== esperado.colunas.length) {
    return {
      correta: false,
      tipo: 'QUANTIDADE_COLUNAS',
      mensagem: `A consulta retornou ${colunasObtidas.length} coluna(s), mas a missão precisa de ${esperado.colunas.length}.`,
      resumo: `${colunasObtidas.length} coluna(s) obtida(s) vs. ${esperado.colunas.length} esperada(s).`,
      extras: [],
      faltando: [],
      foraDeOrdem: false,
    }
  }

  const mapaObtido = contarOcorrencias(linhasObtidas)
  const mapaEsperado = contarOcorrencias(esperado.linhas)

  const extrasCompletas = []
  for (const [chave, { linha, quantidade }] of mapaObtido.entries()) {
    const esperada = mapaEsperado.get(chave)?.quantidade || 0
    for (let i = 0; i < quantidade - esperada; i += 1) {
      extrasCompletas.push(linha)
    }
  }

  const faltandoCompletas = []
  for (const [chave, { linha, quantidade }] of mapaEsperado.entries()) {
    const obtida = mapaObtido.get(chave)?.quantidade || 0
    for (let i = 0; i < quantidade - obtida; i += 1) {
      faltandoCompletas.push(linha)
    }
  }

  if (extrasCompletas.length === 0 && faltandoCompletas.length === 0) {
    if (esperado.ordenado) {
      const mesmoAlinhamento = linhasObtidas.every(
        (linha, indice) => serializarLinha(linha) === serializarLinha(esperado.linhas[indice]),
      )
      if (!mesmoAlinhamento) {
        return {
          correta: false,
          tipo: 'FORA_DE_ORDEM',
          mensagem: 'As linhas estão certas, mas fora da ordem pedida. Confira se você usou ORDER BY na direção certa.',
          resumo: `${linhasObtidas.length} linha(s) correta(s), mas fora de ordem.`,
          extras: [],
          faltando: [],
          foraDeOrdem: true,
        }
      }
    }

    return {
      correta: true,
      tipo: 'CORRETA',
      mensagem: 'Muito bem! O resultado bate com o que a missão pediu.',
      resumo: `${linhasObtidas.length} linha(s) correta(s).`,
      extras: [],
      faltando: [],
      foraDeOrdem: false,
    }
  }

  const partesResumo = []
  if (extrasCompletas.length > 0) {
    partesResumo.push(`${extrasCompletas.length} linha(s) a mais`)
  }
  if (faltandoCompletas.length > 0) {
    partesResumo.push(`${faltandoCompletas.length} linha(s) faltando`)
  }

  return {
    correta: false,
    tipo: 'LINHAS_DIFERENTES',
    mensagem: `O resultado ainda não bate com o esperado (${partesResumo.join(' e ')}).`,
    resumo: partesResumo.join(' e '),
    extras: extrasCompletas.slice(0, MAX_EXEMPLOS_DIFF),
    faltando: faltandoCompletas.slice(0, MAX_EXEMPLOS_DIFF),
    foraDeOrdem: false,
  }
}
