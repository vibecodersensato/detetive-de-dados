import { describe, expect, it } from 'vitest'
import { avaliarResultadoConsulta } from '../src/logic/avaliador-sql.js'

describe('Avaliador de resultado SQL', () => {
  it('aceita consultas equivalentes com nomes de coluna diferentes e diferencia maiúsculas/minúsculas', () => {
    const esperado = {
      colunas: ['nome'],
      linhas: [['Bento'], ['Davi'], ['Fábio']],
      ordenado: false,
    }

    const obtido = {
      colunas: ['pessoa_encontrada'],
      linhas: [['Fábio'], ['Bento'], ['Davi']],
    }
    expect(avaliarResultadoConsulta(obtido, esperado).correta).toBe(true)

    const caixaDiferente = {
      colunas: ['nome'],
      linhas: [['bento'], ['Davi'], ['Fábio']],
    }
    expect(avaliarResultadoConsulta(caixaDiferente, esperado).correta).toBe(false)
  })

  it('aceita ordem diferente quando não ordenada e recusa quando a missão exige ordem', () => {
    const esperadoSemOrdem = {
      colunas: ['nome'],
      linhas: [['Ada'], ['Bento']],
      ordenado: false,
    }
    expect(
      avaliarResultadoConsulta({ colunas: ['nome'], linhas: [['Bento'], ['Ada']] }, esperadoSemOrdem).correta,
    ).toBe(true)

    const esperadoComOrdem = {
      colunas: ['nome'],
      linhas: [['Ada'], ['Bento']],
      ordenado: true,
    }
    const fora = avaliarResultadoConsulta(
      { colunas: ['nome'], linhas: [['Bento'], ['Ada']] },
      esperadoComOrdem,
    )
    expect(fora.correta).toBe(false)
    expect(fora.foraDeOrdem).toBe(true)
  })

  it('recusa quando a ordem ou quantidade das colunas não bate com o esperado', () => {
    const esperado = {
      colunas: ['nome', 'altura_cm'],
      linhas: [['Ada', 168]],
      ordenado: false,
    }

    const colunasInvertidas = avaliarResultadoConsulta(
      { colunas: ['altura_cm', 'nome'], linhas: [[168, 'Ada']] },
      esperado,
    )
    expect(colunasInvertidas.correta).toBe(false)

    const colunaMenos = avaliarResultadoConsulta({ colunas: ['nome'], linhas: [['Ada']] }, esperado)
    expect(colunaMenos.correta).toBe(false)
    expect(colunaMenos.tipo).toBe('QUANTIDADE_COLUNAS')
  })

  it('informa resumo numérico e no máximo 3 exemplos de linhas a mais e faltando', () => {
    const esperado = {
      colunas: ['id'],
      linhas: [[1], [2], [3], [4], [5]],
      ordenado: false,
    }
    const obtido = {
      colunas: ['id'],
      linhas: [[1], [10], [11], [12], [13], [14]],
    }

    const resultado = avaliarResultadoConsulta(obtido, esperado)
    expect(resultado.correta).toBe(false)
    expect(resultado.extras).toHaveLength(3)
    expect(resultado.faltando).toHaveLength(3)
    expect(resultado.resumo).toContain('5 linha(s) a mais')
    expect(resultado.resumo).toContain('4 linha(s) faltando')
  })
})
