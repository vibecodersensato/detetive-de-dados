<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  resultado: { type: Object, default: null },
  feedback: { type: Object, default: null },
  erro: { type: Object, default: null },
  sqlExecutado: { type: String, default: '' },
  estrelas: { type: Number, default: 0 },
  tempoMs: { type: Number, default: null },
})

const copiado = ref(false)
let timerCopiado = null

const totalLinhas = computed(() => props.resultado?.linhas?.length || 0)
const textoContagem = computed(() => {
  if (totalLinhas.value === 1) return '1 linha encontrada'
  return `${totalLinhas.value} linhas encontradas`
})

const estrelasLista = computed(() => {
  const n = Math.max(0, Math.min(3, Number(props.estrelas) || 0))
  return [1, 2, 3].map((i) => ({ id: i, cheia: i <= n }))
})

async function copiarSql() {
  const texto = String(props.sqlExecutado || '').trim()
  if (!texto || typeof window === 'undefined' || !window.navigator?.clipboard) return
  try {
    await window.navigator.clipboard.writeText(texto)
    copiado.value = true
    if (timerCopiado) window.clearTimeout(timerCopiado)
    timerCopiado = window.setTimeout(() => {
      copiado.value = false
    }, 1800)
  } catch {
    copiado.value = false
  }
}
</script>

<template>
  <section class="painel-resultado" aria-label="Resultado da execução SQL" aria-live="polite">
    <div v-if="erro" class="aviso aviso--erro" role="alert">
      <strong v-if="erro.titulo">{{ erro.titulo }}</strong>
      <p>{{ erro.mensagem }}</p>
      <p v-if="erro.trechoProvavel" class="erro-trecho">
        Trecho provável: <code>{{ erro.trechoProvavel }}</code>
      </p>
      <details v-if="erro.detalheOriginal" class="erro-original">
        <summary>Ver mensagem original do motor SQL</summary>
        <code>{{ erro.detalheOriginal }}</code>
      </details>
    </div>

    <div
      v-if="feedback"
      class="aviso"
      :class="feedback.correta ? 'aviso--sucesso' : 'aviso--alerta'"
      role="status"
    >
      <div class="feedback-topo">
        <strong>{{ feedback.correta ? 'Missão concluída!' : 'Quase lá' }}</strong>
        <div
          v-if="feedback.correta && estrelas > 0"
          class="estrelas-banner"
          :aria-label="`${estrelas} de 3 estrelas conquistadas`"
        >
          <span
            v-for="item in estrelasLista"
            :key="item.id"
            class="estrela-item"
            :class="{ 'estrela-item--cheia': item.cheia }"
            :style="{ animationDelay: `${(item.id - 1) * 90}ms` }"
            aria-hidden="true"
          >
            ★
          </span>
        </div>
      </div>
      <p>{{ feedback.mensagem }}</p>
      <div v-if="feedback.detalhe?.extras?.length" class="diff-bloco">
        <span>Exemplos a mais:</span>
        <code>{{ feedback.detalhe.extras.map((l) => l.join(', ')).join(' | ') }}</code>
      </div>
      <div v-if="feedback.detalhe?.faltando?.length" class="diff-bloco">
        <span>Exemplos faltando:</span>
        <code>{{ feedback.detalhe.faltando.map((l) => l.join(', ')).join(' | ') }}</code>
      </div>
    </div>

    <div v-if="resultado && resultado.colunas?.length" class="resultado-tabela-wrap">
      <div class="resultado-barra">
        <div class="resultado-barra__info">
          <span class="resultado-contador">{{ textoContagem }}</span>
          <span v-if="tempoMs !== null" class="resultado-tempo">{{ tempoMs }} ms</span>
        </div>
        <button
          v-if="sqlExecutado && sqlExecutado.trim()"
          type="button"
          class="botao-mini botao-copiar"
          @click="copiarSql"
        >
          {{ copiado ? 'Copiado! ✓' : 'Copiar SQL' }}
        </button>
      </div>
      <p v-if="resultado.aviso" class="aviso-limite">{{ resultado.aviso }}</p>
      <table class="tabela-resultado">
        <thead>
          <tr>
            <th v-for="col in resultado.colunas" :key="col">{{ col }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(linha, rIdx) in resultado.linhas" :key="rIdx">
            <td v-for="(celula, cIdx) in linha" :key="cIdx">{{ celula }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
