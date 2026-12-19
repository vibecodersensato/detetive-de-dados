export const MAXIMO_ESTRELAS_MISSAO = 3
export const MAXIMO_ESTRELAS_CASO = 60

export function calcularEstrelas({ tentativas = 1, usouDica = false } = {}) {
  let estrelas = 1
  if (tentativas <= 1) {
    estrelas += 1
  }
  if (!usouDica) {
    estrelas += 1
  }
  return Math.min(MAXIMO_ESTRELAS_MISSAO, Math.max(1, estrelas))
}

export function atualizarEstrelasNoProgresso(progresso, missaoId, estrelasObtidas) {
  const atual = progresso?.missoesResolvidas?.[missaoId]?.estrelas || 0
  const novoValor = Math.max(atual, Math.min(MAXIMO_ESTRELAS_MISSAO, Math.max(1, estrelasObtidas)))

  return {
    ...progresso,
    missoesResolvidas: {
      ...(progresso?.missoesResolvidas || {}),
      [missaoId]: {
        ...(progresso?.missoesResolvidas?.[missaoId] || {}),
        estrelas: novoValor,
      },
    },
  }
}

export function calcularTotalEstrelas(progresso, maximo = MAXIMO_ESTRELAS_CASO) {
  const resolvidas = progresso?.missoesResolvidas || {}
  let soma = 0
  for (const entrada of Object.values(resolvidas)) {
    const valor = Number(entrada?.estrelas) || 0
    soma += Math.min(MAXIMO_ESTRELAS_MISSAO, Math.max(0, valor))
  }
  return {
    total: Math.min(maximo, soma),
    maximo,
  }
}
