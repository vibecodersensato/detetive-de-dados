export const PREFIXO_STORAGE = 'detetive-de-dados:'
export const CHAVE_PROGRESSO = `${PREFIXO_STORAGE}progresso`
export const SCHEMA_VERSION = 1

const TEMAS_VALIDOS = new Set(['auto', 'claro', 'escuro'])

function normalizarTema(valor) {
  return TEMAS_VALIDOS.has(valor) ? valor : 'auto'
}

export function criarProgressoInicial(casoId = 'disquete-dourado', missaoInicial = 'm1') {
  return {
    schemaVersion: SCHEMA_VERSION,
    casoAtual: casoId,
    missaoAtual: missaoInicial,
    briefingVisto: false,
    missoesResolvidas: {},
    solucoesMissoes: {},
    preferencias: {
      movimentoReduzido: null,
      tema: 'auto',
    },
  }
}

export function obterStoragePadrao() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null
    }
    return window.localStorage
  } catch {
    return null
  }
}

export function verificarStorageDisponivel(storage = obterStoragePadrao()) {
  if (!storage) return false
  const chaveTeste = `${PREFIXO_STORAGE}__teste__`
  try {
    storage.setItem(chaveTeste, '1')
    storage.removeItem(chaveTeste)
    return true
  } catch {
    return false
  }
}

export function carregarProgresso(storage = obterStoragePadrao()) {
  if (!verificarStorageDisponivel(storage)) {
    return {
      disponivel: false,
      aviso: 'Este navegador não permite salvar o progresso localmente. Você pode jogar, mas o avanço não ficará gravado.',
      progresso: criarProgressoInicial(),
    }
  }

  try {
    const bruto = storage.getItem(CHAVE_PROGRESSO)
    if (!bruto) {
      return {
        disponivel: true,
        aviso: null,
        progresso: criarProgressoInicial(),
      }
    }

    const lido = JSON.parse(bruto)
    if (!lido || typeof lido !== 'object' || lido.schemaVersion !== SCHEMA_VERSION) {
      return {
        disponivel: true,
        aviso: null,
        progresso: criarProgressoInicial(),
      }
    }

    const missoesResolvidas = lido.missoesResolvidas && typeof lido.missoesResolvidas === 'object'
      ? lido.missoesResolvidas
      : {}
    const temProgressoExistente = Object.keys(missoesResolvidas).length > 0 || (lido.missaoAtual && lido.missaoAtual !== 'm1')
    const briefingVisto = typeof lido.briefingVisto === 'boolean'
      ? lido.briefingVisto
      : temProgressoExistente

    return {
      disponivel: true,
      aviso: null,
      progresso: {
        ...criarProgressoInicial(lido.casoAtual, lido.missaoAtual),
        ...lido,
        briefingVisto,
        preferencias: {
          movimentoReduzido: lido.preferencias?.movimentoReduzido ?? null,
          tema: normalizarTema(lido.preferencias?.tema),
        },
        missoesResolvidas,
        solucoesMissoes: lido.solucoesMissoes && typeof lido.solucoesMissoes === 'object'
          ? lido.solucoesMissoes
          : {},
      },
    }
  } catch {
    return {
      disponivel: true,
      aviso: null,
      progresso: criarProgressoInicial(),
    }
  }
}

export function salvarProgresso(progresso, storage = obterStoragePadrao()) {
  if (!verificarStorageDisponivel(storage)) {
    return false
  }
  try {
    storage.setItem(CHAVE_PROGRESSO, JSON.stringify({
      ...progresso,
      schemaVersion: SCHEMA_VERSION,
    }))
    return true
  } catch {
    return false
  }
}

export function salvarSolucaoMissao(progresso, missaoId, sql) {
  if (!missaoId || typeof sql !== 'string') return progresso
  const textoLimpo = sql.trim()
  if (!textoLimpo) return progresso
  const atuais = progresso?.solucoesMissoes && typeof progresso.solucoesMissoes === 'object'
    ? progresso.solucoesMissoes
    : {}
  return {
    ...progresso,
    solucoesMissoes: {
      ...atuais,
      [missaoId]: textoLimpo,
    },
  }
}

export function obterSolucaoMissao(progresso, missaoId) {
  if (!missaoId || !progresso?.solucoesMissoes || typeof progresso.solucoesMissoes !== 'object') {
    return ''
  }
  const valor = progresso.solucoesMissoes[missaoId]
  return typeof valor === 'string' ? valor : ''
}

export function marcarBriefingVisto(progresso) {
  return {
    ...progresso,
    briefingVisto: true,
  }
}

export function deveExibirBriefingInicial(progresso) {
  return !progresso?.briefingVisto
}

export function reiniciarProgresso(storage = obterStoragePadrao()) {
  if (verificarStorageDisponivel(storage)) {
    const chavesParaRemover = []
    for (let i = 0; i < storage.length; i += 1) {
      const chave = storage.key(i)
      if (chave && chave.startsWith(PREFIXO_STORAGE)) {
        chavesParaRemover.push(chave)
      }
    }
    for (const chave of chavesParaRemover) {
      storage.removeItem(chave)
    }
  }
  return criarProgressoInicial()
}
