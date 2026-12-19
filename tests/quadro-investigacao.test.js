import { describe, expect, it } from 'vitest'
import { montarQuadroInvestigacao } from '../src/logic/quadro-investigacao.js'
import { casoDisqueteDourado } from '../src/casos/disquete-dourado/caso.js'

describe('Quadro de investigação', () => {
  it('mostra apenas o ponto de partida sem spoilers quando nenhuma missão foi concluída', () => {
    const quadro = montarQuadroInvestigacao(casoDisqueteDourado, { missoesResolvidas: {} })
    expect(quadro.nos).toHaveLength(1)
    expect(quadro.nos[0].id).toBe('inicio')
    expect(quadro.ligacoes).toEqual([])
  })

  it('adiciona pistas ligadas entre si conforme as missões são concluídas', () => {
    const quadro = montarQuadroInvestigacao(casoDisqueteDourado, {
      missoesResolvidas: {
        m1: { estrelas: 3 },
        m2: { estrelas: 2 },
      },
    })
    expect(quadro.nos.map((n) => n.id)).toEqual(['inicio', 'm1', 'm2'])
    expect(quadro.ligacoes).toEqual([
      { de: 'inicio', para: 'm1' },
      { de: 'm1', para: 'm2' },
    ])
  })
})
