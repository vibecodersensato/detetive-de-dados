import { beforeAll, describe, expect, it } from 'vitest'
import initSqlJs from 'sql.js'
import { validarCaso } from '../src/logic/validador-caso.js'
import { avaliarAcusacao } from '../src/logic/acusacao.js'
import { criarSessaoSql } from '../src/logic/sql-core.js'
import { casoDisqueteDourado } from '../src/casos/disquete-dourado/caso.js'

let SQL

beforeAll(async () => {
  SQL = await initSqlJs()
})

describe('Caso 1: O sumiço do disquete dourado', () => {
  it('valida todas as 20 missões incluindo caderno e acusação final com culpado único', () => {
    const resultado = validarCaso(SQL, casoDisqueteDourado)
    expect(resultado.erros).toEqual([])
    expect(resultado.valido).toBe(true)
    expect(resultado.missoesValidadas).toBe(20)
  })

  it('explica quando o estado final do caderno não bate com o esperado', () => {
    const casoIncompleto = structuredClone(casoDisqueteDourado)
    casoIncompleto.capitulos[2].missoes[3].solucao = "SELECT nome FROM suspeito WHERE nome = 'Clara';"
    const resultado = validarCaso(SQL, casoIncompleto)

    expect(resultado.valido).toBe(false)
    expect(resultado.erros[0]).toContain('m12')
  })

  it('recusa acusação com inocentes explicando por que a prova não sustenta a acusação', () => {
    const sessao = criarSessaoSql(SQL)
    const missaoFinal = casoDisqueteDourado.capitulos[4].missoes[3]
    sessao.carregarMissao(casoDisqueteDourado, missaoFinal)

    const semFiltroAltura = sessao.executar(
      "SELECT p.nome FROM pessoa p JOIN acesso a ON a.pessoa_id = p.id JOIN compra c ON c.pessoa_id = p.id WHERE a.sala = 'Cofre' AND a.hora BETWEEN '21:00' AND '21:59' AND c.item = 'lanterna';",
    )
    const avaliacaoHeitor = avaliarAcusacao(semFiltroAltura.resultado, missaoFinal.esperado, {
      culpado: missaoFinal.culpadoEsperado,
      dicasInocentes: missaoFinal.dicasInocentes,
    })
    expect(avaliacaoHeitor.correta).toBe(false)
    expect(avaliacaoHeitor.mensagem).toContain('Heitor')
    expect(avaliacaoHeitor.mensagem).toContain('progresso está salvo')

    const semFiltroLanterna = sessao.executar(
      "SELECT p.nome FROM pessoa p JOIN acesso a ON a.pessoa_id = p.id WHERE a.sala = 'Cofre' AND a.hora BETWEEN '21:00' AND '21:59' AND p.altura_cm > 175;",
    )
    const avaliacaoClara = avaliarAcusacao(semFiltroLanterna.resultado, missaoFinal.esperado, {
      culpado: missaoFinal.culpadoEsperado,
      dicasInocentes: missaoFinal.dicasInocentes,
    })
    expect(avaliacaoClara.correta).toBe(false)
    expect(avaliacaoClara.mensagem).toContain('Clara')

    sessao.fechar()
  })

  it('possui reflexao narrativa do detetive em todas as 20 missoes', () => {
    const todas = casoDisqueteDourado.capitulos.flatMap((cap) => cap.missoes)
    expect(todas).toHaveLength(20)
    for (const missao of todas) {
      expect(typeof missao.reflexao).toBe('string')
      expect(missao.reflexao.trim().length).toBeGreaterThan(20)
    }
  })
})
