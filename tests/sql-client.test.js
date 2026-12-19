import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  criarClienteSql,
  MENSAGEM_ERRO_INIT,
  MENSAGEM_TIMEOUT,
} from '../src/logic/sql-client.js'
import { casoExemplo } from '../src/casos/caso-exemplo/caso.js'

function criarWorkerFake(comportamento) {
  const ouvintes = new Map()
  let terminado = false

  const worker = {
    addEventListener(tipo, fn) {
      if (!ouvintes.has(tipo)) ouvintes.set(tipo, [])
      ouvintes.get(tipo).push(fn)
    },
    postMessage(dados) {
      if (terminado) return
      const responder = (payload) => {
        for (const fn of ouvintes.get('message') || []) {
          fn({ data: payload })
        }
      }
      const falhar = (mensagem) => {
        for (const fn of ouvintes.get('error') || []) {
          fn({ message: mensagem })
        }
      }
      comportamento(dados, responder, falhar)
    },
    terminate() {
      terminado = true
    },
    get terminado() {
      return terminado
    },
  }

  return worker
}

afterEach(() => {
  vi.useRealTimers()
})

describe('Cliente do Web Worker SQL', () => {
  it('informa erro amigável quando o motor falha ao carregar e permite tentar novamente', async () => {
    let tentativa = 0
    const cliente = criarClienteSql({
      wasmUrl: '/sql-wasm.wasm',
      criarWorker: () =>
        criarWorkerFake((dados, responder, falhar) => {
          if (dados.tipo === 'init') {
            tentativa += 1
            if (tentativa === 1) {
              falhar('Falha ao baixar arquivo wasm')
              return
            }
            responder({ id: dados.id, ok: true, resultado: { pronto: true } })
          }
        }),
    })

    const primeiro = await cliente.inicializar()
    expect(primeiro.ok).toBe(false)
    expect(primeiro.codigo).toBe('ERRO_INIT')
    expect(primeiro.mensagem).toBe(MENSAGEM_ERRO_INIT)

    const segundo = await cliente.inicializar()
    expect(segundo.ok).toBe(true)

    cliente.encerrar()
  })

  it('interrompe comando demorado após o timeout e recria o Worker restaurando a missão', async () => {
    vi.useFakeTimers()
    const workersCriados = []
    const eventosWorker = []

    const cliente = criarClienteSql({
      wasmUrl: '/sql-wasm.wasm',
      timeoutMs: 5000,
      criarWorker: () => {
        const indice = workersCriados.length
        const w = criarWorkerFake((dados, responder) => {
          eventosWorker.push({ indice, tipo: dados.tipo })
          if (dados.tipo === 'init') {
            responder({ id: dados.id, ok: true, resultado: { pronto: true } })
            return
          }
          if (dados.tipo === 'carregar-missao') {
            responder({ id: dados.id, ok: true, resultado: { carregado: true } })
            return
          }
          if (dados.tipo === 'executar' && dados.sql === 'COMANDO_INFINITO') {
            // Simula execução travada sem responder
            return
          }
          responder({
            id: dados.id,
            ok: true,
            resultado: { colunas: ['ok'], linhas: [[1]], totalLinhas: 1, truncado: false, aviso: null },
          })
        })
        workersCriados.push(w)
        return w
      },
    })

    await cliente.carregarMissao(casoExemplo, casoExemplo.capitulos[0].missoes[0])
    const promessaTravada = cliente.executar('COMANDO_INFINITO')

    await vi.advanceTimersByTimeAsync(5000)
    const resposta = await promessaTravada

    expect(resposta.ok).toBe(false)
    expect(resposta.codigo).toBe('TIMEOUT')
    expect(resposta.mensagem).toBe(MENSAGEM_TIMEOUT)
    expect(resposta.restaurado).toBe(true)
    expect(workersCriados).toHaveLength(2)
    expect(workersCriados[0].terminado).toBe(true)
    expect(eventosWorker).toContainEqual({ indice: 1, tipo: 'carregar-missao' })

    const novaConsulta = await cliente.executar('SELECT 1 AS ok;')
    expect(novaConsulta.ok).toBe(true)

    cliente.encerrar()
  })
})
