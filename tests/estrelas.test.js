import { describe, expect, it } from 'vitest'
import {
  atualizarEstrelasNoProgresso,
  calcularEstrelas,
  calcularTotalEstrelas,
} from '../src/logic/estrelas.js'

describe('Estrelas por missão', () => {
  it('concede 3 na primeira tentativa sem dica e 2 na segunda tentativa sem dica', () => {
    expect(calcularEstrelas({ tentativas: 1, usouDica: false })).toBe(3)
    expect(calcularEstrelas({ tentativas: 2, usouDica: false })).toBe(2)
  })

  it('concede 2 na primeira tentativa com dica e 1 na terceira tentativa com dica', () => {
    expect(calcularEstrelas({ tentativas: 1, usouDica: true })).toBe(2)
    expect(calcularEstrelas({ tentativas: 3, usouDica: true })).toBe(1)
  })

  it('mantém o maior placar ao refazer e respeita o limite máximo de 60 estrelas no caso', () => {
    let progresso = { missoesResolvidas: {} }
    progresso = atualizarEstrelasNoProgresso(progresso, 'm1', 2)
    expect(progresso.missoesResolvidas.m1.estrelas).toBe(2)

    progresso = atualizarEstrelasNoProgresso(progresso, 'm1', 1)
    expect(progresso.missoesResolvidas.m1.estrelas).toBe(2)

    progresso = atualizarEstrelasNoProgresso(progresso, 'm1', 3)
    expect(progresso.missoesResolvidas.m1.estrelas).toBe(3)

    const vinteMissoes = {}
    for (let i = 1; i <= 20; i += 1) {
      vinteMissoes[`m${i}`] = { estrelas: 3 }
    }
    expect(calcularTotalEstrelas({ missoesResolvidas: vinteMissoes })).toEqual({
      total: 60,
      maximo: 60,
    })
  })
})
