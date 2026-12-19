import { describe, expect, it } from 'vitest'
import { missaoEstaTravada, obterStatusMissoes, tentarAbrirMissao } from '../src/logic/progressao-missoes.js'
import { casoDisqueteDourado } from '../src/casos/disquete-dourado/caso.js'

describe('Progressão sequencial das missões', () => {
  it('libera apenas a primeira missão ao iniciar o caso', () => {
    const status = obterStatusMissoes(casoDisqueteDourado, { missoesResolvidas: {} })
    expect(status).toHaveLength(20)
    expect(status[0].id).toBe('m1')
    expect(status[0].status).toBe('liberada')
    expect(status[1].status).toBe('bloqueada')
    expect(status[19].status).toBe('bloqueada')
  })

  it('libera a próxima missão em ordem e permite refazer missões anteriores', () => {
    const progresso = { missoesResolvidas: { m1: { estrelas: 3 } } }
    const status = obterStatusMissoes(casoDisqueteDourado, progresso)
    expect(status[0].status).toBe('concluida')
    expect(status[1].status).toBe('liberada')
    expect(status[2].status).toBe('bloqueada')

    expect(tentarAbrirMissao(casoDisqueteDourado, progresso, 'm1').permitido).toBe(true)
    expect(tentarAbrirMissao(casoDisqueteDourado, progresso, 'm2').permitido).toBe(true)
  })

  it('mantém missão futura bloqueada explicando que precisa concluir a anterior', () => {
    const progresso = { missoesResolvidas: {} }
    const tentativa = tentarAbrirMissao(casoDisqueteDourado, progresso, 'm3')
    expect(tentativa.permitido).toBe(false)
    expect(tentativa.motivo).toContain('anterior')
  })

  it('trava missao concluida em modo somente leitura', () => {
    expect(missaoEstaTravada('concluida')).toBe(true)
    expect(missaoEstaTravada('liberada')).toBe(false)
    expect(missaoEstaTravada('bloqueada')).toBe(false)
  })
})
