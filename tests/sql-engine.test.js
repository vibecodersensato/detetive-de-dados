import { beforeAll, describe, expect, it } from 'vitest'
import initSqlJs from 'sql.js'
import {
  criarSessaoSql,
  LIMITE_LINHAS_PADRAO,
  MENSAGEM_PROVA_PROTEGIDA,
  MENSAGEM_TABELA_REMOVIDA,
} from '../src/logic/sql-core.js'
import { casoExemplo } from '../src/casos/caso-exemplo/caso.js'

let SQL

beforeAll(async () => {
  SQL = await initSqlJs()
})

describe('Motor SQL puro e proteção de tabelas', () => {
  it('retorna todas as linhas e colunas quando a consulta traz até 200 linhas', () => {
    const sessao = criarSessaoSql(SQL)
    sessao.carregarMissao(casoExemplo, casoExemplo.capitulos[0].missoes[0])

    const resposta = sessao.executar('SELECT nome, altura_cm FROM pessoa ORDER BY id;')
    expect(resposta.ok).toBe(true)
    expect(resposta.resultado.colunas).toEqual(['nome', 'altura_cm'])
    expect(resposta.resultado.linhas).toHaveLength(3)
    expect(resposta.resultado.totalLinhas).toBe(3)
    expect(resposta.resultado.truncado).toBe(false)
    expect(resposta.resultado.aviso).toBeNull()

    sessao.fechar()
  })

  it('limita a exibição a 200 linhas e informa o total exato quando ultrapassa o limite', () => {
    const linhasGrandes = Array.from({ length: 245 }, (_, idx) => ({
      id: idx + 1,
      nome: `Registro ${idx + 1}`,
    }))
    const casoGrande = {
      schemaVersion: 1,
      id: 'caso-grande',
      titulo: 'Caso grande',
      tabelas: [
        {
          nome: 'evento',
          colunas: [
            { nome: 'id', tipo: 'INTEGER', descricao: 'ID' },
            { nome: 'nome', tipo: 'TEXT', descricao: 'Nome' },
          ],
          linhas: linhasGrandes,
          protegida: true,
        },
      ],
      capitulos: [],
    }

    const sessao = criarSessaoSql(SQL)
    sessao.carregarMissao(casoGrande)

    const resposta = sessao.executar('SELECT id, nome FROM evento ORDER BY id;')
    expect(resposta.ok).toBe(true)
    expect(resposta.resultado.linhas).toHaveLength(LIMITE_LINHAS_PADRAO)
    expect(resposta.resultado.totalLinhas).toBe(245)
    expect(resposta.resultado.truncado).toBe(true)
    expect(resposta.resultado.aviso).toBe('Mostrando 200 de 245 linhas.')

    sessao.fechar()
  })

  it('recusa INSERT, UPDATE e DELETE em tabela protegida mantendo os dados intactos', () => {
    const sessao = criarSessaoSql(SQL)
    sessao.carregarMissao(casoExemplo)

    for (const comando of [
      "INSERT INTO pessoa (id, nome, altura_cm) VALUES (99, 'Intruso', 170);",
      "UPDATE pessoa SET nome = 'Alterado' WHERE id = 1;",
      'DELETE FROM pessoa WHERE id = 1;',
    ]) {
      const resposta = sessao.executar(comando)
      expect(resposta.ok).toBe(false)
      expect(resposta.codigo).toBe('PROVA_PROTEGIDA')
      expect(resposta.mensagem).toBe(MENSAGEM_PROVA_PROTEGIDA)
    }

    const conferencia = sessao.executar('SELECT nome FROM pessoa ORDER BY id;')
    expect(conferencia.ok).toBe(true)
    expect(conferencia.resultado.linhas).toEqual([['Ada'], ['Bento'], ['Fábio']])

    sessao.fechar()
  })

  it('detecta DROP TABLE em tabela do caso ou do caderno e restaura a missão', () => {
    const sessao = criarSessaoSql(SQL)
    sessao.carregarMissao(casoExemplo, {
      sqlInicialExtra: 'CREATE TABLE suspeito (nome TEXT);',
    })

    const dropCaso = sessao.executar('DROP TABLE pessoa;')
    expect(dropCaso.ok).toBe(false)
    expect(dropCaso.codigo).toBe('TABELA_REMOVIDA')
    expect(dropCaso.mensagem).toBe(MENSAGEM_TABELA_REMOVIDA)
    expect(dropCaso.restaurado).toBe(true)

    const dropCaderno = sessao.executar('DROP TABLE suspeito;')
    expect(dropCaderno.ok).toBe(false)
    expect(dropCaderno.codigo).toBe('TABELA_REMOVIDA')
    expect(dropCaderno.restaurado).toBe(true)

    const conferenciaPessoa = sessao.executar('SELECT COUNT(*) AS total FROM pessoa;')
    expect(conferenciaPessoa.ok).toBe(true)
    expect(conferenciaPessoa.resultado.linhas).toEqual([[3]])

    const conferenciaSuspeito = sessao.executar('SELECT COUNT(*) AS total FROM suspeito;')
    expect(conferenciaSuspeito.ok).toBe(true)
    expect(conferenciaSuspeito.resultado.linhas).toEqual([[0]])

    sessao.fechar()
  })

  it('recria o banco limpo ao iniciar ou reiniciar uma missão', () => {
    const sessao = criarSessaoSql(SQL)
    const missao = { sqlInicialExtra: 'CREATE TABLE suspeito (nome TEXT);' }
    sessao.carregarMissao(casoExemplo, missao)

    const insercao = sessao.executar("INSERT INTO suspeito (nome) VALUES ('Ada');")
    expect(insercao.ok).toBe(true)

    sessao.carregarMissao(casoExemplo, missao)
    const conferencia = sessao.executar('SELECT COUNT(*) AS total FROM suspeito;')
    expect(conferencia.ok).toBe(true)
    expect(conferencia.resultado.linhas).toEqual([[0]])

    sessao.fechar()
  })
})
