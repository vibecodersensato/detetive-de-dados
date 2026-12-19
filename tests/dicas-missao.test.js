import { describe, expect, it } from 'vitest'
import { criarEstadoDicas } from '../src/logic/dicas-missao.js'

describe('Dicas progressivas por missão', () => {
  it('libera até duas dicas em ordem e marca que a pessoa usou dica', () => {
    const estado = criarEstadoDicas(['Pense no filtro.', 'Use a coluna altura_cm.'])

    expect(estado.usouDica()).toBe(false)
    const d1 = estado.pedirProximaDica()
    expect(d1.ok).toBe(true)
    expect(d1.numero).toBe(1)
    expect(d1.restam).toBe(1)
    expect(estado.usouDica()).toBe(true)

    const d2 = estado.pedirProximaDica()
    expect(d2.ok).toBe(true)
    expect(d2.numero).toBe(2)
    expect(d2.restam).toBe(0)

    const d3 = estado.pedirProximaDica()
    expect(d3.ok).toBe(false)
    expect(estado.dicasAbertas()).toHaveLength(2)
  })

  it('sugere abrir uma dica após 3 erros seguidos e omite a sugestão se ambas já foram abertas', () => {
    const estado = criarEstadoDicas(['Dica 1', 'Dica 2'])

    expect(estado.registrarErro().sugerirDica).toBe(false)
    expect(estado.registrarErro().sugerirDica).toBe(false)
    expect(estado.registrarErro().sugerirDica).toBe(true)

    estado.pedirProximaDica()
    estado.pedirProximaDica()

    expect(estado.registrarErro().sugerirDica).toBe(false)
    expect(estado.registrarErro().sugerirDica).toBe(false)
    expect(estado.registrarErro().sugerirDica).toBe(false)
  })

  it('conta abertura dos blocos de apoio no capítulo 5 como uso de dica', () => {
    const cap4 = criarEstadoDicas(['Dica 1'], { capitulo: 4 })
    expect(cap4.abrirBlocosApoio().contouComoDica).toBe(false)
    expect(cap4.usouDica()).toBe(false)

    const cap5 = criarEstadoDicas(['Dica 1'], { capitulo: 5 })
    expect(cap5.abrirBlocosApoio().contouComoDica).toBe(true)
    expect(cap5.usouDica()).toBe(true)
  })
})
