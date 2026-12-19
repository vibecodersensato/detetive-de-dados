<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { carregarProgresso } from './logic/progresso-storage.js'
import { criarClienteSql } from './logic/sql-client.js'
import { casoExemplo } from './casos/caso-exemplo/caso.js'

const estadoMotor = ref('carregando')
const erroMotor = ref(null)
const avisoStorage = ref(null)
const missaoAtual = ref('m1')

const clienteSql = criarClienteSql()

async function iniciarMotor() {
  estadoMotor.value = 'carregando'
  erroMotor.value = null

  const resposta = await clienteSql.carregarMissao(casoExemplo, casoExemplo.capitulos[0].missoes[0])
  if (resposta.ok) {
    estadoMotor.value = 'pronto'
    return
  }

  estadoMotor.value = 'erro'
  erroMotor.value = resposta.mensagem || 'Falha ao iniciar o motor SQL.'
}

onMounted(() => {
  const estadoLocal = carregarProgresso()
  missaoAtual.value = estadoLocal.progresso.missaoAtual
  if (!estadoLocal.disponivel) {
    avisoStorage.value = estadoLocal.aviso
  }
  iniciarMotor()
})

onUnmounted(() => {
  clienteSql.encerrar()
})
</script>

<template>
  <main class="tela-inicial">
    <section class="ficha" aria-labelledby="titulo-jogo">
      <header class="cabecalho">
        <img
          src="/logo.png"
          alt="Emblema do Detetive de Dados"
          class="logo"
        />
        <div>
          <h1 id="titulo-jogo">Detetive de Dados</h1>
          <p class="subtitulo">Ambiente de investigação SQL pronto no navegador</p>
        </div>
      </header>

      <div v-if="avisoStorage" class="aviso" role="alert">
        {{ avisoStorage }}
      </div>

      <div v-if="estadoMotor === 'erro'" class="aviso aviso--erro" role="alert">
        <p>{{ erroMotor }}</p>
        <button type="button" class="botao" @click="iniciarMotor">
          Tentar novamente
        </button>
      </div>

      <p v-else-if="estadoMotor === 'carregando'" class="status-motor" aria-live="polite">
        Carregando motor SQLite local...
      </p>

      <p v-else class="status-motor" aria-live="polite">
        Motor SQL pronto. Missão atual: {{ missaoAtual }}.
      </p>
    </section>
  </main>
</template>
