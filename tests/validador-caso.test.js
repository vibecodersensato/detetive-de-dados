import { beforeAll, describe, expect, it } from 'vitest'
import initSqlJs from 'sql.js'
import { validarCaso } from '../src/logic/validador-caso.js'
import { casoExemplo } from '../src/casos/caso-exemplo/caso.js'

let SQL

beforeAll(async () => {
  SQL = await initSqlJs()
})

describe('Validador de pacotes de casos', () => {
  it('valida o caso de exemplo executando todas as missões com sucesso', () => {
    const resultado = validarCaso(SQL, casoExemplo)
    expect(resultado.valido).toBe(true)
    expect(resultado.erros).toEqual([])
    expect(resultado.missoesValidadas).toBe(2)
  })

  it('reprova pacote sem estrutura obrigatória', () => {
    const resultado = validarCaso(SQL, { id: 'incompleto' })
    expect(resultado.valido).toBe(false)
    expect(resultado.erros.length).toBeGreaterThan(0)
  })

  it('reprova missão com solução inválida ou resultado incompatível', () => {
    const casoQuebrado = structuredClone(casoExemplo)
    casoQuebrado.capitulos[0].missoes[0].solucao = 'SELECT coluna_que_nao_existe FROM pessoa;'
    casoQuebrado.capitulos[0].missoes[1].esperado.linhas = [['Ada']]

    const resultado = validarCaso(SQL, casoQuebrado)
    expect(resultado.valido).toBe(false)
    expect(resultado.erros).toHaveLength(2)
    expect(resultado.erros[0]).toContain('m1')
    expect(resultado.erros[1]).toContain('m2')
  })
})
