import { beforeAll, describe, expect, it } from 'vitest'
import initSqlJs from 'sql.js'
import { bancadaLivreLiberada, criarCasoBancadaLivre, formatarSqlBasico } from '../src/logic/bancada-livre.js'
import { criarSessaoSql } from '../src/logic/sql-core.js'
import { casoDisqueteDourado } from '../src/casos/disquete-dourado/caso.js'

let SQL

beforeAll(async () => {
  SQL = await initSqlJs()
})

describe('Bancada livre', () => {
  it('mantém a bancada bloqueada antes de concluir o Capítulo 1 e libera após m1 a m4', () => {
    const antes = bancadaLivreLiberada(casoDisqueteDourado, {
      missoesResolvidas: { m1: { estrelas: 3 }, m2: { estrelas: 2 } },
    })
    expect(antes.liberada).toBe(false)
    expect(antes.motivo).toContain('Capítulo 1')

    const depois = bancadaLivreLiberada(casoDisqueteDourado, {
      missoesResolvidas: {
        m1: { estrelas: 3 },
        m2: { estrelas: 2 },
        m3: { estrelas: 1 },
        m4: { estrelas: 3 },
      },
    })
    expect(depois.liberada).toBe(true)
    expect(depois.motivo).toBeNull()
  })

  it('permite alterar e restaurar tabelas copiadas sem afetar o caso original', () => {
    const copia = criarCasoBancadaLivre(casoDisqueteDourado)
    const sessao = criarSessaoSql(SQL)
    sessao.carregarMissao(copia)

    const alteracao = sessao.executar("UPDATE pessoa SET nome = 'Teste Livre' WHERE id = 1;")
    expect(alteracao.ok).toBe(true)

    const aposAlteracao = sessao.executar('SELECT nome FROM pessoa WHERE id = 1;')
    expect(aposAlteracao.resultado.linhas).toEqual([['Teste Livre']])

    sessao.restaurar()
    const aposRestaurar = sessao.executar('SELECT nome FROM pessoa WHERE id = 1;')
    expect(aposRestaurar.resultado.linhas).toEqual([['Ada']])
    expect(casoDisqueteDourado.tabelas[0].linhas[0].nome).toBe('Ada')

    sessao.fechar()
  })

  it('formata clausulas SQL principais em linhas separadas', () => {
    const bruto = "SELECT p.nome FROM pessoa p JOIN acesso a ON a.pessoa_id = p.id WHERE a.sala = 'Cofre' AND a.hora > '21:00' ORDER BY a.hora;"
    const formatado = formatarSqlBasico(bruto)
    expect(formatado).toBe(
      "SELECT p.nome\nFROM pessoa p\nJOIN acesso a ON a.pessoa_id = p.id\nWHERE a.sala = 'Cofre'\n  AND a.hora > '21:00'\nORDER BY a.hora;",
    )
    expect(formatarSqlBasico('   ')).toBe('')
  })
})
