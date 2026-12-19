import { describe, expect, it } from 'vitest'
import {
  calcularIndiceInsercao,
  criarItensBlocos,
  embaralharBlocos,
  reconstruirBlocosDeSql,
} from '../src/logic/blocos-sql.js'

describe('lógica de blocos SQL', () => {
  it('embaralha blocos garantindo ordem diferente da solucao', () => {
    const disponiveis = ['SELECT', 'nome', 'FROM', 'pessoa']
    const itens = criarItensBlocos(disponiveis, ['idade'])

    // RNG constante que tenderia a manter a ordem sem a proteção
    const embaralhados = embaralharBlocos(itens, {
      rng: () => 0.99,
      ordemProibida: disponiveis,
    })

    expect(embaralhados).toHaveLength(itens.length)
    expect(embaralhados.map((i) => i.texto).slice(0, disponiveis.length)).not.toEqual(disponiveis)
    expect(embaralhados.map((i) => i.texto).sort()).toEqual(itens.map((i) => i.texto).sort())
  })

  it('reconstroi blocos a partir do SQL mantendo itens da bandeja estaveis', () => {
    const disponiveis = ['SELECT', 'nome', 'FROM', 'pessoa', 'ORDER BY', 'nome']
    const itens = criarItensBlocos(disponiveis, ['WHERE'])
    const embaralhados = embaralharBlocos(itens, {
      rng: () => 0.35,
      ordemProibida: disponiveis,
    })

    const sql = 'SELECT nome FROM pessoa ORDER BY nome;'
    const montados = reconstruirBlocosDeSql(sql, embaralhados)

    expect(montados.map((b) => b.texto)).toEqual(disponiveis)
    const usados = new Set(montados.map((b) => b.uid))
    const bandeja = embaralhados.filter((item) => !usados.has(item.uid))
    expect(bandeja.map((b) => b.texto)).toEqual(['WHERE'])
  })

  it('calcula indice de insercao correto entre blocos', () => {
    const retangulos = [
      { left: 0, top: 0, width: 80, height: 32, bottom: 32 },
      { left: 90, top: 0, width: 80, height: 32, bottom: 32 },
      { left: 180, top: 0, width: 80, height: 32, bottom: 32 },
    ]

    expect(calcularIndiceInsercao(retangulos, 10, 16)).toBe(0)
    expect(calcularIndiceInsercao(retangulos, 60, 16)).toBe(1)
    expect(calcularIndiceInsercao(retangulos, 110, 16)).toBe(1)
    expect(calcularIndiceInsercao(retangulos, 160, 16)).toBe(2)
    expect(calcularIndiceInsercao(retangulos, 250, 16)).toBe(3)
  })
})
