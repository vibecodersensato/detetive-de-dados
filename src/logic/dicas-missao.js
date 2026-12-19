export const LIMITE_DICAS_MISSAO = 2
export const ERROS_PARA_SUGERIR_DICA = 3

export function criarEstadoDicas(dicas = [], { capitulo = 1 } = {}) {
  const listaDicas = Array.isArray(dicas) ? dicas.slice(0, LIMITE_DICAS_MISSAO) : []
  let indiceDicasAbertas = 0
  let errosSeguidos = 0
  let blocosApoioAbertos = false
  let usouAlgumaDica = false

  function restamDicas() {
    return Math.max(0, listaDicas.length - indiceDicasAbertas)
  }

  function pedirProximaDica() {
    if (indiceDicasAbertas >= listaDicas.length) {
      return {
        ok: false,
        dica: null,
        numero: indiceDicasAbertas,
        restam: 0,
      }
    }

    const dica = listaDicas[indiceDicasAbertas]
    indiceDicasAbertas += 1
    usouAlgumaDica = true
    errosSeguidos = 0

    return {
      ok: true,
      dica,
      numero: indiceDicasAbertas,
      restam: restamDicas(),
    }
  }

  function abrirBlocosApoio() {
    blocosApoioAbertos = true
    if (capitulo >= 5) {
      usouAlgumaDica = true
    }
    return {
      blocosApoioAbertos,
      contouComoDica: capitulo >= 5,
    }
  }

  function registrarErro() {
    errosSeguidos += 1
    return {
      errosSeguidos,
      sugerirDica: errosSeguidos >= ERROS_PARA_SUGERIR_DICA && restamDicas() > 0,
    }
  }

  function registrarAcerto() {
    errosSeguidos = 0
  }

  return {
    pedirProximaDica,
    abrirBlocosApoio,
    registrarErro,
    registrarAcerto,
    usouDica: () => usouAlgumaDica,
    sugerirDica: () => errosSeguidos >= ERROS_PARA_SUGERIR_DICA && restamDicas() > 0,
    dicasAbertas: () => listaDicas.slice(0, indiceDicasAbertas),
    restamDicas,
  }
}
