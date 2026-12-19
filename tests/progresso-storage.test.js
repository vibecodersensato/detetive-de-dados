import { describe, expect, it } from 'vitest'
import {
  carregarProgresso,
  CHAVE_PROGRESSO,
  PREFIXO_STORAGE,
  reiniciarProgresso,
  salvarProgresso,
} from '../src/logic/progresso-storage.js'

function criarStorageMemoria(inicial = {}) {
  const mapa = new Map(Object.entries(inicial))
  return {
    get length() {
      return mapa.size
    },
    key(indice) {
      return Array.from(mapa.keys())[indice] ?? null
    },
    getItem(chave) {
      return mapa.has(chave) ? mapa.get(chave) : null
    },
    setItem(chave, valor) {
      mapa.set(chave, String(valor))
    },
    removeItem(chave) {
      mapa.delete(chave)
    },
  }
}

describe('Armazenamento local do progresso', () => {
  it('salva e recarrega missões resolvidas, estrelas, missão atual e preferência de movimento', () => {
    const storage = criarStorageMemoria()
    const progresso = {
      schemaVersion: 1,
      casoAtual: 'disquete-dourado',
      missaoAtual: 'm4',
      missoesResolvidas: {
        m1: { estrelas: 3 },
        m2: { estrelas: 2 },
      },
      preferencias: {
        movimentoReduzido: true,
      },
    }

    expect(salvarProgresso(progresso, storage)).toBe(true)
    expect(storage.getItem(CHAVE_PROGRESSO)).not.toBeNull()

    const carregado = carregarProgresso(storage)
    expect(carregado.disponivel).toBe(true)
    expect(carregado.aviso).toBeNull()
    expect(carregado.progresso.missaoAtual).toBe('m4')
    expect(carregado.progresso.missoesResolvidas.m1.estrelas).toBe(3)
    expect(carregado.progresso.preferencias.movimentoReduzido).toBe(true)
  })

  it('avisa claramente quando o armazenamento local está indisponível', () => {
    const storageBloqueado = {
      get length() {
        return 0
      },
      key() {
        return null
      },
      getItem() {
        throw new Error('SecurityError')
      },
      setItem() {
        throw new Error('SecurityError')
      },
      removeItem() {
        throw new Error('SecurityError')
      },
    }

    const carregado = carregarProgresso(storageBloqueado)
    expect(carregado.disponivel).toBe(false)
    expect(carregado.aviso).toContain('não permite salvar')
    expect(salvarProgresso(carregado.progresso, storageBloqueado)).toBe(false)
  })

  it('apaga apenas as chaves do jogo ao reiniciar o progresso', () => {
    const storage = criarStorageMemoria({
      [CHAVE_PROGRESSO]: JSON.stringify({ schemaVersion: 1, missaoAtual: 'm9' }),
      [`${PREFIXO_STORAGE}extra`]: 'valor',
      'outro-projeto:tema': 'escuro',
    })

    const reiniciado = reiniciarProgresso(storage)
    expect(reiniciado.missaoAtual).toBe('m1')
    expect(reiniciado.missoesResolvidas).toEqual({})
    expect(storage.getItem(CHAVE_PROGRESSO)).toBeNull()
    expect(storage.getItem(`${PREFIXO_STORAGE}extra`)).toBeNull()
    expect(storage.getItem('outro-projeto:tema')).toBe('escuro')
  })
})
