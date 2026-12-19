<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import {
  calcularIndiceInsercao,
  criarItensBlocos,
  embaralharBlocos,
  reconstruirBlocosDeSql,
} from '../logic/blocos-sql.js'

const props = defineProps({
  missaoId: { type: String, default: '' },
  sqlRestaurado: { type: String, default: '' },
  disponiveis: { type: Array, default: () => [] },
  falsos: { type: Array, default: () => [] },
  apoio: { type: String, default: 'lacunas' },
  modelValue: { type: String, default: '' },
  bloqueado: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'revelar-blocos'])

const zonaMontagemRef = ref(null)
const bandejaRef = ref(null)
const itensEmbaralhados = ref([])
const blocosMontados = ref([])
const blocosRevelados = ref(false)
const dragPayload = ref(null)
const indiceDrop = ref(null)

function inicializarMissao() {
  const itens = criarItensBlocos(props.disponiveis, props.falsos)
  itensEmbaralhados.value = embaralharBlocos(itens, {
    ordemProibida: props.disponiveis,
  })
  blocosRevelados.value = false
  dragPayload.value = null
  indiceDrop.value = null

  if (props.sqlRestaurado) {
    blocosMontados.value = reconstruirBlocosDeSql(props.sqlRestaurado, itensEmbaralhados.value)
  } else {
    blocosMontados.value = []
  }
}

watch(
  () => [props.missaoId, props.disponiveis, props.falsos, props.apoio],
  () => inicializarMissao(),
  { immediate: true },
)

watch(
  () => props.sqlRestaurado,
  (novoSql) => {
    if (!novoSql) return
    if (blocosMontados.value.length === 0 && itensEmbaralhados.value.length > 0) {
      blocosMontados.value = reconstruirBlocosDeSql(novoSql, itensEmbaralhados.value)
    }
  },
)

const bandeja = computed(() => {
  const usados = new Set(blocosMontados.value.map((b) => b.uid))
  return itensEmbaralhados.value.filter((item) => !usados.has(item.uid))
})

const mostrarBlocos = computed(() => {
  if (props.apoio === 'digitacao') return blocosRevelados.value
  return true
})

const mostrarEditor = computed(() => props.apoio === 'blocos-e-digitacao' || props.apoio === 'digitacao')

function movimentoReduzidoAtivo() {
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('movimento-reduzido')) {
    return true
  }
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }
  return false
}

async function animarDeslocamento(rectOrigem, item, atributoDestino) {
  if (!rectOrigem || movimentoReduzidoAtivo() || typeof document === 'undefined') {
    return
  }
  await nextTick()
  const candidatos = document.querySelectorAll(`[${atributoDestino}]`)
  const destino = Array.from(candidatos).find((el) => el.getAttribute(atributoDestino) === item.uid)
  if (!destino || typeof destino.getBoundingClientRect !== 'function') {
    return
  }
  const rectDestino = destino.getBoundingClientRect()
  const dx = rectDestino.left - rectOrigem.left
  const dy = rectDestino.top - rectOrigem.top
  if (Math.abs(dx) < 2 && Math.abs(dy) < 2) {
    return
  }

  const clone = document.createElement('div')
  clone.className = `bloco bloco--${item.tipo} bloco-voo`
  clone.textContent = item.texto
  clone.setAttribute('aria-hidden', 'true')
  clone.style.left = `${rectOrigem.left}px`
  clone.style.top = `${rectOrigem.top}px`
  clone.style.width = `${rectOrigem.width}px`
  clone.style.height = `${rectOrigem.height}px`

  document.body.appendChild(clone)
  const visibilidadeAnterior = destino.style.visibility
  destino.style.visibility = 'hidden'

  const limpar = () => {
    destino.style.visibility = visibilidadeAnterior
    clone.remove()
  }

  if (typeof clone.animate === 'function') {
    const animacao = clone.animate(
      [
        { transform: 'translate(0px, 0px)' },
        { transform: `translate(${dx}px, ${dy}px)` },
      ],
      {
        duration: 240,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    )
    animacao.onfinish = limpar
    animacao.oncancel = limpar
  } else {
    limpar()
  }
}

function sincronizarSql() {
  const sql = blocosMontados.value.map((b) => b.texto).join(' ').trim()
  emit('update:modelValue', sql ? `${sql};` : '')
}

function adicionarBloco(item, event = null, indice = null) {
  if (props.bloqueado) return
  const rectOrigem = event?.currentTarget?.getBoundingClientRect?.() || null
  const copia = [...blocosMontados.value]
  if (indice === null || indice < 0 || indice > copia.length) {
    copia.push(item)
  } else {
    copia.splice(indice, 0, item)
  }
  blocosMontados.value = copia
  sincronizarSql()
  if (rectOrigem) {
    animarDeslocamento(rectOrigem, item, 'data-bloco-montado-uid')
  }
}

function removerBloco(indice, event = null) {
  if (props.bloqueado) return
  const item = blocosMontados.value[indice]
  if (!item) return
  const rectOrigem = event?.currentTarget?.getBoundingClientRect?.() || null
  blocosMontados.value = blocosMontados.value.filter((_, i) => i !== indice)
  sincronizarSql()
  if (rectOrigem) {
    animarDeslocamento(rectOrigem, item, 'data-bloco-bandeja-uid')
  }
}

function moverBloco(indice, direcao) {
  if (props.bloqueado) return
  const destino = indice + direcao
  if (destino < 0 || destino >= blocosMontados.value.length) return
  const copia = [...blocosMontados.value]
  const [item] = copia.splice(indice, 1)
  copia.splice(destino, 0, item)
  blocosMontados.value = copia
  sincronizarSql()
}

function limparBlocos() {
  if (props.bloqueado) return
  blocosMontados.value = []
  indiceDrop.value = null
  dragPayload.value = null
  sincronizarSql()
}

function aoArrastarBandeja(item, event) {
  if (props.bloqueado) return
  dragPayload.value = { origem: 'bandeja', item, indiceOrigem: -1 }
  if (event?.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', item.uid)
  }
}

function aoArrastarMontado(item, indiceOrigem, event) {
  if (props.bloqueado) return
  dragPayload.value = { origem: 'montado', item, indiceOrigem }
  if (event?.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', item.uid)
  }
}

function aoArrastarSobreMontagem(event) {
  if (props.bloqueado || !dragPayload.value || !zonaMontagemRef.value) return
  const elementos = Array.from(zonaMontagemRef.value.querySelectorAll('.bloco-montado'))
  const retangulos = elementos.map((el) => el.getBoundingClientRect())
  indiceDrop.value = calcularIndiceInsercao(retangulos, event.clientX, event.clientY)
}

function aoSairDaMontagem(event) {
  if (!zonaMontagemRef.value) return
  const relacionado = event?.relatedTarget
  if (!relacionado || !zonaMontagemRef.value.contains(relacionado)) {
    indiceDrop.value = null
  }
}

function aoSoltarMontagem() {
  if (props.bloqueado) {
    dragPayload.value = null
    indiceDrop.value = null
    return
  }
  const payload = dragPayload.value
  if (!payload) {
    indiceDrop.value = null
    return
  }

  const destinoBruto = indiceDrop.value !== null ? indiceDrop.value : blocosMontados.value.length

  if (payload.origem === 'bandeja') {
    adicionarBloco(payload.item, null, destinoBruto)
  } else if (payload.origem === 'montado') {
    const { indiceOrigem, item } = payload
    const destinoFinal = destinoBruto > indiceOrigem ? destinoBruto - 1 : destinoBruto
    if (destinoFinal !== indiceOrigem && indiceOrigem >= 0 && indiceOrigem < blocosMontados.value.length) {
      const copia = [...blocosMontados.value]
      copia.splice(indiceOrigem, 1)
      copia.splice(destinoFinal, 0, item)
      blocosMontados.value = copia
      sincronizarSql()
    }
  }

  dragPayload.value = null
  indiceDrop.value = null
}

function aoFinalizarArraste() {
  dragPayload.value = null
  indiceDrop.value = null
}

function revelarBlocosApoio() {
  blocosRevelados.value = true
  emit('revelar-blocos')
}
</script>

<template>
  <section class="area-montagem" aria-label="Montagem do comando SQL">
    <div v-if="apoio === 'digitacao' && !blocosRevelados" class="barra-apoio-cap5">
      <p>Neste capítulo você começa digitando o comando por conta própria.</p>
      <button type="button" class="botao botao--secundario" @click="revelarBlocosApoio">
        Revelar blocos de apoio (conta como dica)
      </button>
    </div>

    <div v-if="bloqueado" class="aviso-travada" role="status">
      Missão concluída — somente leitura. Recomece o jogo se quiser refazê-la.
    </div>

    <div v-if="mostrarBlocos" class="blocos-container" :class="{ 'blocos-container--bloqueado': bloqueado }">
      <div v-if="!bloqueado" class="etiqueta-apoio">
        <span v-if="apoio === 'lacunas'">Modo guiado: clique, toque, arraste ou pressione Enter nos blocos na ordem certa.</span>
        <span v-else-if="apoio === 'blocos-com-falsos'">Atenção: existem blocos falsos que parecem servir, mas não fazem parte da resposta.</span>
        <span v-else>Use os blocos ou digite livremente abaixo.</span>
      </div>

      <div class="legenda-blocos" aria-label="Legenda de cores dos blocos SQL">
        <span class="legenda-item"><span class="legenda-cor bloco--comando" aria-hidden="true" />Comando</span>
        <span class="legenda-item"><span class="legenda-cor bloco--tabela" aria-hidden="true" />Tabela</span>
        <span class="legenda-item"><span class="legenda-cor bloco--coluna" aria-hidden="true" />Coluna</span>
        <span class="legenda-item"><span class="legenda-cor bloco--condicao" aria-hidden="true" />Condição / valor</span>
      </div>

      <div
        ref="zonaMontagemRef"
        class="zona-montagem"
        :class="{ 'zona-montagem--arrastando': dragPayload !== null }"
        role="region"
        aria-label="Comando SQL montado"
        @dragover.prevent="aoArrastarSobreMontagem"
        @dragleave="aoSairDaMontagem"
        @drop.prevent="aoSoltarMontagem"
      >
        <p v-if="blocosMontados.length === 0 && indiceDrop === null" class="zona-vazia">
          Clique nos blocos disponíveis abaixo para montar seu comando SQL.
        </p>

        <template v-for="(item, idx) in blocosMontados" :key="item.uid">
          <span
            v-if="indiceDrop === idx"
            class="cursor-insercao"
            aria-hidden="true"
          />
          <div class="bloco-montado">
            <button
              type="button"
              class="bloco"
              :class="`bloco--${item.tipo}`"
              :draggable="!bloqueado"
              :disabled="bloqueado"
              :data-bloco-montado-uid="item.uid"
              :aria-label="bloqueado ? `Bloco ${item.texto} (somente leitura)` : `Remover bloco ${item.texto}`"
              @dragstart="aoArrastarMontado(item, idx, $event)"
              @dragend="aoFinalizarArraste"
              @click="removerBloco(idx, $event)"
            >
              {{ item.texto }} <span v-if="!bloqueado" aria-hidden="true">×</span>
            </button>
            <div v-if="!bloqueado" class="controles-ordem">
              <button
                type="button"
                class="botao-mini"
                :disabled="idx === 0"
                :aria-label="`Mover ${item.texto} para a esquerda`"
                @click="moverBloco(idx, -1)"
              >
                ←
              </button>
              <button
                type="button"
                class="botao-mini"
                :disabled="idx === blocosMontados.length - 1"
                :aria-label="`Mover ${item.texto} para a direita`"
                @click="moverBloco(idx, 1)"
              >
                →
              </button>
            </div>
          </div>
        </template>

        <span
          v-if="indiceDrop === blocosMontados.length"
          class="cursor-insercao"
          aria-hidden="true"
        />
      </div>

      <div v-if="!bloqueado" ref="bandejaRef" class="bandeja-blocos" role="region" aria-label="Blocos disponíveis">
        <button
          v-for="item in bandeja"
          :key="item.uid"
          type="button"
          class="bloco"
          :class="`bloco--${item.tipo}`"
          draggable="true"
          :data-bloco-bandeja-uid="item.uid"
          :aria-label="`Adicionar bloco ${item.texto}`"
          @dragstart="aoArrastarBandeja(item, $event)"
          @dragend="aoFinalizarArraste"
          @click="adicionarBloco(item, $event)"
        >
          {{ item.texto }}
        </button>
        <button
          v-if="blocosMontados.length > 0"
          type="button"
          class="botao-mini botao-limpar"
          @click="limparBlocos"
        >
          Limpar blocos
        </button>
      </div>
    </div>

    <div v-if="mostrarEditor" class="editor-sql-bloco">
      <label for="editor-sql">Digite seu comando SQL:</label>
      <textarea
        id="editor-sql"
        rows="4"
        class="editor-sql"
        :value="modelValue"
        :disabled="bloqueado"
        :readonly="bloqueado"
        placeholder="Ex.: SELECT nome FROM pessoa;"
        @input="emit('update:modelValue', $event.target.value)"
      />
    </div>

    <div v-else class="previa-sql" aria-live="polite">
      <span class="previa-label">Comando montado:</span>
      <code>{{ modelValue || '(vazio)' }}</code>
    </div>
  </section>
</template>
