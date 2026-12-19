import wasmUrlPadrao from 'sql.js/dist/sql-wasm.wasm?url'

export const TIMEOUT_EXECUCAO_MS = 5000
export const MENSAGEM_TIMEOUT =
  'O comando passou de 5 segundos e foi interrompido para não travar o jogo. A missão foi restaurada e seu progresso está salvo.'
export const MENSAGEM_ERRO_INIT =
  'Não foi possível carregar o motor SQL. Verifique sua conexão e clique em tentar novamente; seu progresso salvo continua intacto.'

function criarWorkerPadrao() {
  return new Worker(new URL('./sql-worker.js', import.meta.url), { type: 'module' })
}

export function criarClienteSql({
  criarWorker = criarWorkerPadrao,
  wasmUrl = wasmUrlPadrao,
  timeoutMs = TIMEOUT_EXECUCAO_MS,
} = {}) {
  let worker = null
  let proximoId = 1
  let pronto = false
  let ultimoContexto = null
  const pendentes = new Map()

  function limparPendentes(respostaErro) {
    for (const [id, entrada] of pendentes.entries()) {
      clearTimeout(entrada.timer)
      pendentes.delete(id)
      entrada.resolve(respostaErro)
    }
  }

  function encerrarWorker() {
    if (worker) {
      worker.terminate()
      worker = null
    }
    pronto = false
  }

  function aoReceberMensagem(evento) {
    const dados = evento.data || {}
    const entrada = pendentes.get(dados.id)
    if (!entrada) return
    clearTimeout(entrada.timer)
    pendentes.delete(dados.id)
    entrada.resolve(dados)
  }

  function aoReceberErro(evento) {
    const detalhe = evento?.message || 'Erro no Web Worker do motor SQL.'
    encerrarWorker()
    limparPendentes({
      ok: false,
      codigo: 'ERRO_INIT',
      mensagem: MENSAGEM_ERRO_INIT,
      detalheOriginal: detalhe,
    })
  }

  function enviar(payload, { timeout = timeoutMs, aoExpirar = null } = {}) {
    return new Promise((resolve) => {
      if (!worker) {
        resolve({
          ok: false,
          codigo: 'ERRO_INIT',
          mensagem: MENSAGEM_ERRO_INIT,
          detalheOriginal: 'Worker indisponível.',
        })
        return
      }

      const id = proximoId
      proximoId += 1

      const timer = setTimeout(() => {
        if (!pendentes.has(id)) return
        pendentes.delete(id)
        if (aoExpirar) {
          aoExpirar(resolve)
          return
        }
        resolve({
          ok: false,
          codigo: 'TIMEOUT',
          mensagem: MENSAGEM_TIMEOUT,
          detalheOriginal: null,
        })
      }, timeout)

      pendentes.set(id, { resolve, timer })
      worker.postMessage({ ...payload, id })
    })
  }

  async function inicializar() {
    if (pronto && worker) {
      return { ok: true }
    }

    encerrarWorker()
    try {
      worker = criarWorker()
      worker.addEventListener('message', aoReceberMensagem)
      worker.addEventListener('error', aoReceberErro)
    } catch (erro) {
      const detalhe = erro instanceof Error ? erro.message : String(erro)
      return {
        ok: false,
        codigo: 'ERRO_INIT',
        mensagem: MENSAGEM_ERRO_INIT,
        detalheOriginal: detalhe,
      }
    }

    const resposta = await enviar(
      { tipo: 'init', wasmUrl },
      {
        timeout: timeoutMs,
        aoExpirar: (resolve) => {
          encerrarWorker()
          resolve({
            ok: false,
            codigo: 'ERRO_INIT',
            mensagem: MENSAGEM_ERRO_INIT,
            detalheOriginal: 'Tempo esgotado ao carregar o motor SQL.',
          })
        },
      },
    )

    if (resposta.ok) {
      pronto = true
    } else {
      encerrarWorker()
    }
    return resposta
  }

  async function carregarMissao(caso, missao) {
    ultimoContexto = { caso, missao }
    if (!pronto) {
      const init = await inicializar()
      if (!init.ok) return init
    }
    return enviar({ tipo: 'carregar-missao', caso, missao })
  }

  async function executar(sql, limiteLinhas = 200) {
    if (!pronto) {
      const init = await inicializar()
      if (!init.ok) return init
      if (ultimoContexto) {
        const carga = await enviar({
          tipo: 'carregar-missao',
          caso: ultimoContexto.caso,
          missao: ultimoContexto.missao,
        })
        if (!carga.ok) return carga
      }
    }

    return enviar(
      { tipo: 'executar', sql, limiteLinhas },
      {
        timeout: timeoutMs,
        aoExpirar: async (resolve) => {
          encerrarWorker()
          limparPendentes({
            ok: false,
            codigo: 'TIMEOUT',
            mensagem: MENSAGEM_TIMEOUT,
            detalheOriginal: null,
          })

          if (ultimoContexto) {
            const reinit = await inicializar()
            if (reinit.ok) {
              await enviar({
                tipo: 'carregar-missao',
                caso: ultimoContexto.caso,
                missao: ultimoContexto.missao,
              })
            }
          }

          resolve({
            ok: false,
            codigo: 'TIMEOUT',
            mensagem: MENSAGEM_TIMEOUT,
            detalheOriginal: null,
            restaurado: true,
          })
        },
      },
    )
  }

  function encerrar() {
    encerrarWorker()
    limparPendentes({
      ok: false,
      codigo: 'ERRO_INIT',
      mensagem: 'Sessão encerrada.',
      detalheOriginal: null,
    })
  }

  return {
    inicializar,
    carregarMissao,
    executar,
    encerrar,
  }
}
