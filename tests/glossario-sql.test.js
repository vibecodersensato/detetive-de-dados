import { describe, expect, it } from 'vitest'
import { detectarTermosNovos } from '../src/logic/glossario-sql.js'

describe('Glossário inline de termos SQL', () => {
  it('detecta termos novos na primeira aparição em português simples', () => {
    const resultado = detectarTermosNovos("SELECT nome FROM pessoa WHERE altura_cm > 180;", [])
    expect(resultado.novos.map((item) => item.termo)).toEqual(['SELECT', 'FROM', 'WHERE'])
    expect(resultado.novos.every((item) => item.resumo.length > 10)).toBe(true)
  })

  it('não repete como novos os termos já apresentados em missões anteriores', () => {
    const resultado = detectarTermosNovos("SELECT nome FROM pessoa WHERE altura_cm > 180;", ['SELECT', 'FROM'])
    expect(resultado.novos.map((item) => item.termo)).toEqual(['WHERE'])
    expect(resultado.todosDaMissao.map((item) => item.termo)).toEqual(['SELECT', 'FROM', 'WHERE'])
  })
})
