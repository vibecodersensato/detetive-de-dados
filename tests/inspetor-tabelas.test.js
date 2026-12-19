import { beforeAll, describe, expect, it } from 'vitest'
import initSqlJs from 'sql.js'
import { descreverTabelasDisponiveis } from '../src/logic/inspetor-tabelas.js'
import { casoDisqueteDourado } from '../src/casos/disquete-dourado/caso.js'

let SQL

beforeAll(async () => {
  SQL = await initSqlJs()
})

describe('Inspetor de tabelas do caso e do caderno', () => {
  it('exibe colunas, descrições em português e linhas de amostra das tabelas do caso', () => {
    const tabelas = descreverTabelasDisponiveis(SQL, casoDisqueteDourado, casoDisqueteDourado.capitulos[0].missoes[0])
    const pessoa = tabelas.find((t) => t.nome === 'pessoa')

    expect(pessoa.criada).toBe(true)
    expect(pessoa.protegida).toBe(true)
    expect(pessoa.colunas.map((c) => c.nome)).toEqual(['id', 'nome', 'profissao', 'altura_cm'])
    expect(pessoa.colunas.every((c) => c.descricao.length > 5)).toBe(true)
    expect(pessoa.amostra).toHaveLength(3)
  })

  it('avisa claramente quando a tabela do caderno ainda não foi criada', () => {
    const tabelas = descreverTabelasDisponiveis(SQL, casoDisqueteDourado, casoDisqueteDourado.capitulos[0].missoes[0])
    const suspeito = tabelas.find((t) => t.nome === 'suspeito')

    expect(suspeito.criada).toBe(false)
    expect(suspeito.aviso).toContain('ainda não foi criada')
  })
})
