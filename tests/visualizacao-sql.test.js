import { describe, expect, it } from 'vitest'
import { gerarVisualizacaoSql } from '../src/logic/visualizacao-sql.js'
import { casoDisqueteDourado } from '../src/casos/disquete-dourado/caso.js'

describe('Visualização didática de WHERE e JOIN', () => {
  it('identifica linhas mantidas e descartadas em uma consulta com WHERE', () => {
    const viz = gerarVisualizacaoSql(
      'SELECT nome FROM pessoa WHERE altura_cm > 180;',
      { colunas: ['nome'], linhas: [['Bento'], ['Davi'], ['Fábio']] },
      casoDisqueteDourado,
    )

    expect(viz.temWhere).toBe(true)
    expect(viz.whereLinhas).toHaveLength(8)
    expect(viz.whereLinhas.filter((l) => l.mantida)).toHaveLength(3)
    expect(viz.whereLinhas.filter((l) => !l.mantida)).toHaveLength(5)
  })

  it('mostra os fios que ligam as linhas entre tabelas em uma consulta com JOIN', () => {
    const viz = gerarVisualizacaoSql(
      "SELECT p.nome, a.hora FROM pessoa p JOIN acesso a ON a.pessoa_id = p.id WHERE a.sala = 'Cofre';",
      { colunas: ['nome', 'hora'], linhas: [['Fábio', '21:15']] },
      casoDisqueteDourado,
    )

    expect(viz.temJoin).toBe(true)
    expect(viz.joinFios.length).toBeGreaterThan(0)
    expect(viz.joinFios[0].origemTabela).toBe('pessoa')
    expect(viz.joinFios[0].destinoTabela).toBe('acesso')
  })
})
