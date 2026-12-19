<script setup>
import { computed } from 'vue'

const props = defineProps({
  quadro: {
    type: Object,
    default: () => ({ nos: [], ligacoes: [] }),
  },
  totalMissoes: {
    type: Number,
    default: 20,
  },
})

const pistasDescobertas = computed(() => Math.max(0, (props.quadro?.nos?.length || 1) - 1))
const percentualProgresso = computed(() => {
  if (!props.totalMissoes || props.totalMissoes <= 0) return 0
  return Math.min(100, Math.round((pistasDescobertas.value / props.totalMissoes) * 100))
})
</script>

<template>
  <section class="quadro-pistas" aria-labelledby="titulo-quadro">
    <header class="quadro-topo">
      <div class="quadro-topo__cabecalho">
        <div>
          <h2 id="titulo-quadro">Quadro de investigação</h2>
          <p class="subtitulo">
            Cada missão resolvida prende uma nova pista no mural e traça o fio vermelho até o culpado.
          </p>
        </div>
        <div class="quadro-progresso" aria-label="Progresso de pistas">
          <div class="quadro-progresso__texto">
            <strong>{{ pistasDescobertas }}</strong> de {{ totalMissoes }} pistas
          </div>
          <div class="barra-progresso" role="progressbar" :aria-valuenow="percentualProgresso" aria-valuemin="0" aria-valuemax="100">
            <span class="barra-progresso__preenchimento" :style="{ width: `${percentualProgresso}%` }" />
          </div>
        </div>
      </div>
    </header>

    <div class="mural-cortica">
      <ol class="mural-nos">
        <li
          v-for="(no, idx) in quadro.nos"
          :key="no.id"
          class="mural-item"
          :class="{ 'mural-item--impar': idx % 2 === 1, 'mural-item--par': idx % 2 === 0 }"
        >
          <article class="ficha-pista" :class="`ficha-pista--${no.tipo}`">
            <span class="alfinete" aria-hidden="true" />
            <span v-if="no.tipo === 'inicio'" class="ficha-etiqueta">Ponto de partida</span>
            <span v-else-if="no.tipo === 'desfecho'" class="ficha-etiqueta ficha-etiqueta--sucesso">Caso encerrado</span>
            <span v-else class="ficha-etiqueta">Pista {{ idx }}</span>
            <h3>{{ no.titulo }}</h3>
            <p>{{ no.texto }}</p>
          </article>
          <div
            v-if="idx < quadro.nos.length - 1"
            class="fio-ligacao"
            aria-hidden="true"
          >
            <span class="fio-ligacao__linha" />
            <span class="fio-ligacao__no">evidência ligada</span>
          </div>
        </li>
      </ol>

      <div v-if="pistasDescobertas === 0" class="mural-vazio">
        <strong>Mural pronto para começar!</strong>
        <p>Resolva a primeira missão na aba <em>Missões do Caso</em> para pregar sua primeira pista aqui.</p>
      </div>
    </div>
  </section>
</template>
