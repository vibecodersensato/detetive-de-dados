export function classificarBloco(texto) {
  const maiusc = String(texto).toUpperCase().trim()
  if (/^(SELECT|FROM|WHERE|AND|OR|BETWEEN|LIKE|ORDER BY|CREATE TABLE|INSERT INTO|UPDATE|DELETE FROM|SET|VALUES|GROUP BY|HAVING|JOIN|INNER JOIN|LEFT JOIN|ON|DROP TABLE)/.test(maiusc)) {
    return 'comando'
  }
  if (/^(pessoa|acesso|compra|suspeito|pista)\b/i.test(texto)) {
    return 'tabela'
  }
  if (/[=<>]|'/.test(texto)) {
    return 'condicao'
  }
  return 'coluna'
}

export function criarItensBlocos(disponiveis = [], falsos = []) {
  const todos = [...disponiveis, ...falsos]
  return todos.map((texto, idx) => ({
    uid: `${idx}-${texto}`,
    texto,
    falso: idx >= disponiveis.length,
    tipo: classificarBloco(texto),
  }))
}

function mesmaSequenciaTexto(itens, sequenciaProibida) {
  if (!Array.isArray(sequenciaProibida) || sequenciaProibida.length === 0) return false
  if (itens.length < sequenciaProibida.length) return false
  for (let i = 0; i < sequenciaProibida.length; i += 1) {
    if (String(itens[i].texto) !== String(sequenciaProibida[i])) {
      return false
    }
  }
  return true
}

export function embaralharBlocos(itens = [], { rng = Math.random, ordemProibida = null } = {}) {
  const lista = [...itens]
  if (lista.length <= 1) return lista

  const textosDistintos = new Set(lista.map((item) => item.texto))
  const deveEvitarOrdem = Array.isArray(ordemProibida) && ordemProibida.length >= 2 && textosDistintos.size >= 2

  for (let tentativa = 0; tentativa < 8; tentativa += 1) {
    for (let i = lista.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1))
      const temp = lista[i]
      lista[i] = lista[j]
      lista[j] = temp
    }
    if (!deveEvitarOrdem || !mesmaSequenciaTexto(lista, ordemProibida)) {
      return lista
    }
  }

  if (deveEvitarOrdem && mesmaSequenciaTexto(lista, ordemProibida)) {
    const idxDiferente = lista.findIndex((item) => item.texto !== lista[0].texto)
    if (idxDiferente > 0) {
      const temp = lista[0]
      lista[0] = lista[idxDiferente]
      lista[idxDiferente] = temp
    }
  }

  return lista
}

function normalizarEspacos(texto) {
  return String(texto || '').trim().replace(/;+$/, '').replace(/\s+/g, ' ').trim()
}

export function reconstruirBlocosDeSql(sql, todosItens = []) {
  let restante = normalizarEspacos(sql)
  if (!restante || !Array.isArray(todosItens) || todosItens.length === 0) {
    return []
  }

  const usados = new Set()
  const escolhidos = []

  while (restante.length > 0) {
    const candidatos = todosItens
      .filter((item) => !usados.has(item.uid))
      .map((item) => ({ item, norm: normalizarEspacos(item.texto) }))
      .filter(({ norm }) => norm.length > 0)
      .sort((a, b) => b.norm.length - a.norm.length)

    const match = candidatos.find(({ norm }) => {
      const upperRest = restante.toUpperCase()
      const upperNorm = norm.toUpperCase()
      if (!upperRest.startsWith(upperNorm)) return false
      const proximo = upperRest[upperNorm.length]
      return proximo === undefined || proximo === ' '
    })

    if (!match) {
      return []
    }

    usados.add(match.item.uid)
    escolhidos.push(match.item)
    restante = restante.slice(match.norm.length).trim()
  }

  return escolhidos
}

export function calcularIndiceInsercao(retangulos = [], ponteiroX = 0, ponteiroY = 0) {
  if (!Array.isArray(retangulos) || retangulos.length === 0) return 0

  for (let i = 0; i < retangulos.length; i += 1) {
    const rect = retangulos[i]
    const centroX = rect.left + rect.width / 2
    if (ponteiroY < rect.top) {
      return i
    }
    const naMesmaLinha = ponteiroY >= rect.top && ponteiroY <= rect.bottom
    if (naMesmaLinha && ponteiroX < centroX) {
      return i
    }
  }

  return retangulos.length
}
