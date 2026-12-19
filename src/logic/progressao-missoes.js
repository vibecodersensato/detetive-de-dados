export function listarMissoesEmOrdem(caso) {
  const lista = []
  for (const capitulo of caso?.capitulos || []) {
    for (const missao of capitulo.missoes || []) {
      lista.push({
        id: missao.id,
        capituloId: capitulo.id,
        capituloTitulo: capitulo.titulo,
        apoio: capitulo.apoio,
        enunciado: missao.enunciado,
      })
    }
  }
  return lista
}

export function obterStatusMissoes(caso, progresso) {
  const resolvidas = progresso?.missoesResolvidas || {}
  const missoes = listarMissoesEmOrdem(caso)
  let anteriorConcluida = true

  return missoes.map((missao) => {
    const entrada = resolvidas[missao.id]
    const concluida = Boolean(entrada && Number(entrada.estrelas) > 0)
    const status = concluida ? 'concluida' : anteriorConcluida ? 'liberada' : 'bloqueada'
    anteriorConcluida = concluida

    return {
      ...missao,
      status,
      estrelas: concluida ? Number(entrada.estrelas) : 0,
    }
  })
}

export function missaoEstaTravada(statusMissao) {
  return statusMissao === 'concluida'
}

export function tentarAbrirMissao(caso, progresso, missaoId) {
  const lista = obterStatusMissoes(caso, progresso)
  const indice = lista.findIndex((item) => item.id === missaoId)

  if (indice === -1) {
    return {
      permitido: false,
      motivo: 'Esta missão não foi encontrada neste caso.',
    }
  }

  const alvo = lista[indice]
  if (alvo.status === 'bloqueada') {
    const anterior = lista[indice - 1]
    return {
      permitido: false,
      motivo: `Conclua a missão anterior (${anterior.id}) antes de abrir esta.`,
    }
  }

  return {
    permitido: true,
    motivo: null,
    missao: alvo,
  }
}
