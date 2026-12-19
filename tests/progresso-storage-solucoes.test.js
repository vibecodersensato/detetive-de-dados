import { describe, expect, it } from 'vitest'
import {
  carregarProgresso,
  criarProgressoInicial,
  obterSolucaoMissao,
  reiniciarProgresso,
  salvarProgresso,
  salvarSolucaoMissao,
} from '../src/logic/progresso-storage.js'

function criarStorageMemoria() {
  const dados = new Map()
  return {
    get length() {
      return dados.size
    },
    key(index) {
      return Array.from(dados.keys())[index] ?? null
    },
    getItem(chave) {
      return dados.has(chave) ? dados.get(chave) : null
    },
    setItem(chave, valor) {
      dados.set(chave, String(valor))
    },
    removeItem(chave) {
      dados.delete(chave)
    },
  }
}

describe('persistência de soluções das missões', () => {
  it('salva solucao aprovada por missao e restaura ao consultar', () => {
    const inicial = criarProgressoInicial()
    const atualizado = salvarSolucaoMissao(inicial, 'm1', '  SELECT nome FROM pessoa;  ')

    expect(obterSolucaoMissao(inicial, 'm1')).toBe('')
    expect(obterSolucaoMissao(atualizado, 'm1')).toBe('SELECT nome FROM pessoa;')
  })

  it('persiste solucoesMissoes no localStorage e recupera ao recarregar', () => {
    const storage = criarStorageMemoria()
    const progresso = salvarSolucaoMissao(criarProgressoInicial(), 'm1', 'SELECT nome FROM pessoa;')
    expect(salvarProgresso(progresso, storage)).toBe(true)

    const recarregado = carregarProgresso(storage)
    expect(recarregado.disponivel).toBe(true)
    expect(obterSolucaoMissao(recarregado.progresso, 'm1')).toBe('SELECT nome FROM pessoa;')
  })

  it('nao altera solucao aprovada quando uma nova tentativa nao chama salvamento de sucesso', () => {
    const storage = criarStorageMemoria()
    const aprovado = salvarSolucaoMissao(criarProgressoInicial(), 'm1', 'SELECT nome FROM pessoa;')
    salvarProgresso(aprovado, storage)

    const recarregado = carregarProgresso(storage).progresso
    expect(obterSolucaoMissao(salvarSolucaoMissao(recarregado, 'm1', '   '), 'm1')).toBe('SELECT nome FROM pessoa;')
  })

  it('normaliza progresso antigo sem solucoesMissoes para objeto vazio', () => {
    const storage = criarStorageMemoria()
    storage.setItem(
      'detetive-de-dados:progresso',
      JSON.stringify({
        schemaVersion: 1,
        casoAtual: 'disquete-dourado',
        missaoAtual: 'm2',
        missoesResolvidas: { m1: 3 },
      }),
    )

    const recarregado = carregarProgresso(storage)
    expect(recarregado.progresso.solucoesMissoes).toEqual({})
    expect(obterSolucaoMissao(recarregado.progresso, 'm1')).toBe('')
  })

  it('apaga solucoes salvas ao reiniciar progresso', () => {
    const storage = criarStorageMemoria()
    const progresso = salvarSolucaoMissao(criarProgressoInicial(), 'm1', 'SELECT * FROM pessoa;')
    salvarProgresso(progresso, storage)

    const reiniciado = reiniciarProgresso(storage)
    expect(reiniciado.solucoesMissoes).toEqual({})
    expect(carregarProgresso(storage).progresso.solucoesMissoes).toEqual({})
  })

  it('persiste preferencia de tema e normaliza valor invalido para auto', () => {
    const storage = criarStorageMemoria()
    const inicial = criarProgressoInicial()
    expect(inicial.preferencias.tema).toBe('auto')

    const escuro = { ...inicial, preferencias: { ...inicial.preferencias, tema: 'escuro' } }
    salvarProgresso(escuro, storage)
    expect(carregarProgresso(storage).progresso.preferencias.tema).toBe('escuro')

    storage.setItem(
      'detetive-de-dados:progresso',
      JSON.stringify({
        schemaVersion: 1,
        casoAtual: 'disquete-dourado',
        missaoAtual: 'm1',
        missoesResolvidas: {},
        preferencias: { tema: 'roxo-neon' },
      }),
    )
    expect(carregarProgresso(storage).progresso.preferencias.tema).toBe('auto')
  })
})
