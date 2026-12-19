import initSqlJs from 'sql.js'
import { criarSessaoSql } from './sql-core.js'

let sessao = null

self.addEventListener('message', async (evento) => {
  const mensagem = evento.data || {}
  const { id, tipo } = mensagem

  try {
    if (tipo === 'init') {
      const SQL = await initSqlJs({
        locateFile: () => mensagem.wasmUrl,
      })
      sessao = criarSessaoSql(SQL)
      self.postMessage({ id, ok: true, resultado: { pronto: true } })
      return
    }

    if (!sessao) {
      self.postMessage({
        id,
        ok: false,
        codigo: 'ERRO_INIT',
        mensagem: 'O motor SQL ainda não foi inicializado.',
        detalheOriginal: null,
      })
      return
    }

    if (tipo === 'carregar-missao') {
      sessao.carregarMissao(mensagem.caso, mensagem.missao)
      self.postMessage({ id, ok: true, resultado: { carregado: true } })
      return
    }

    if (tipo === 'executar') {
      const resposta = sessao.executar(mensagem.sql, mensagem.limiteLinhas)
      self.postMessage({ id, ...resposta })
      return
    }

    self.postMessage({
      id,
      ok: false,
      codigo: 'ERRO_SQL',
      mensagem: 'Operação desconhecida no motor SQL.',
      detalheOriginal: String(tipo),
    })
  } catch (erro) {
    const detalhe = erro instanceof Error ? erro.message : String(erro)
    self.postMessage({
      id,
      ok: false,
      codigo: tipo === 'init' ? 'ERRO_INIT' : 'ERRO_SQL',
      mensagem:
        tipo === 'init'
          ? 'Não foi possível carregar o motor SQL neste navegador. Tente novamente.'
          : 'Ocorreu um erro inesperado ao executar o comando SQL.',
      detalheOriginal: detalhe,
    })
  }
})
