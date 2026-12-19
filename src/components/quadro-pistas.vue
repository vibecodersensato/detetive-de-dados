<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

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

const muralRef = ref(null)
const listaRef = ref(null)
const linhasSvg = ref([])
const larguraSvg = ref(0)
const alturaSvg = ref(0)
let observador = null

const posicoesHorizontais = [
  'pos-esq',
  'pos-dir',
  'pos-centro-esq',
  'pos-dir-media',
  'pos-esq-media',
]

function classePosicao(idx) {
  return posicoesHorizontais[idx % posicoesHorizontais.length]
}

const pistasDescobertas = computed(() => Math.max(0, (props.quadro?.nos?.length || 1) - 1))
const percentualProgresso = computed(() => {
  if (!props.totalMissoes || props.totalMissoes <= 0) return 0
  return Math.min(100, Math.round((pistasDescobertas.value / props.totalMissoes) * 100))
})

function calcularFios() {
  const mural = muralRef.value
  if (!mural) {
    linhasSvg.value = []
    return
  }
  const rectMural = mural.getBoundingClientRect()
  if (rectMural.width === 0 || rectMural.height === 0) {
    linhasSvg.value = []
    return
  }

  larguraSvg.value = Math.round(rectMural.width)
  alturaSvg.value = Math.round(rectMural.height)

  const alfinetes = Array.from(mural.querySelectorAll('.alfinete'))
  if (alfinetes.length < 2) {
    linhasSvg.value = []
    return
  }

  const pontos = alfinetes.map((el) => {
    const r = el.getBoundingClientRect()
    return {
      x: r.left - rectMural.left + r.width / 2,
      y: r.top - rectMural.top + r.height / 2,
    }
  })

  const segmentos = []
  for (let i = 0; i < pontos.length - 1; i += 1) {
    const a = pontos[i]
    const b = pontos[i + 1]
    const meioX = (a.x + b.x) / 2
    const meioY = (a.y + b.y) / 2 + 12
    segmentos.push({
      id: `${i}-${i + 1}`,
      d: `M ${a.x} ${a.y} Q ${meioX} ${meioY} ${b.x} ${b.y}`,
    })
  }
  linhasSvg.value = segmentos
}

watch(
  () => props.quadro?.nos?.length,
  async () => {
    await nextTick()
    calcularFios()
  },
)

onMounted(async () => {
  await nextTick()
  calcularFios()
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', calcularFios)
    if (typeof window.ResizeObserver !== 'undefined' && muralRef.value) {
      observador = new window.ResizeObserver(() => calcularFios())
      observador.observe(muralRef.value)
    }
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', calcularFios)
  }
  if (observador) {
    observador.disconnect()
  }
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

    <div ref="muralRef" class="mural-cortica">
      <svg
        v-if="linhasSvg.length > 0"
        class="mural-fios-svg"
        :width="larguraSvg"
        :height="alturaSvg"
        :viewBox="`0 0 ${larguraSvg} ${alturaSvg}`"
        aria-hidden="true"
      >
        <path
          v-for="linha in linhasSvg"
          :key="`sombra-${linha.id}`"
          :d="linha.d"
          class="fio-vermelho-sombra"
        />
        <path
          v-for="linha in linhasSvg"
          :key="linha.id"
          :d="linha.d"
          class="fio-vermelho"
        />
      </svg>

      <ol ref="listaRef" class="mural-nos mural-nos--caminho">
        <li
          v-for="(no, idx) in quadro.nos"
          :key="no.id"
          class="mural-item"
          :class="[
            classePosicao(idx),
            { 'mural-item--impar': idx % 2 === 1, 'mural-item--par': idx % 2 === 0 },
          ]"
        >
          <article class="ficha-pista ficha-pista--compacta" :class="`ficha-pista--${no.tipo}`">
            <span class="alfinete" aria-hidden="true" />
            <span v-if="no.tipo === 'inicio'" class="ficha-etiqueta">Ponto de partida</span>
            <span v-else-if="no.tipo === 'desfecho'" class="ficha-etiqueta ficha-etiqueta--sucesso">Caso encerrado</span>
            <span v-else class="ficha-etiqueta">Pista {{ idx }}</span>
            <h3>{{ no.titulo }}</h3>
            <p>{{ no.texto }}</p>
          </article>
        </li>
      </ol>

      <div v-if="pistasDescobertas === 0" class="mural-vazio">
        <strong>Mural pronto para começar!</strong>
        <p>Resolva a primeira missão na aba <em>Missões do Caso</em> para pregar sua primeira pista aqui.</p>
      </div>
    </div>
  </section>
</template>
