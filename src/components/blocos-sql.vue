<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  disponiveis: { type: Array, default: () => [] },
  falsos: { type: Array, default: () => [] },
  apoio: { type: String, default: 'lacunas' },
  modelValue: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue', 'revelar-blocos'])

const blocosMontados = ref([])
const blocosRevelados = ref(false)
const indiceArrastado = ref(null)

function criarItens() {
  const todos = [...props.disponiveis, ...props.falsos]
  return todos.map((texto, idx) => ({
    uid: `${idx}-${texto}`,
    texto,
    falso: idx >= props.disponiveis.length,
    tipo: classificarBloco(texto),
  }))
}

function classificarBloco(texto) {
  const maiusc = String(texto).toUpperCase().trim()
  if (/^(SELECT|FROM|WHERE|AND|OR|BETWEEN|LIKE|ORDER BY|CREATE TABLE|INSERT INTO|UPDATE|DELETE FROM|SET|VALUES|GROUP BY|HAVING|JOIN|DROP TABLE)/.test(maiusc)) {
    return 'comando'
  }
  if (/^(pessoa|acesso|compra|suspeito|pista)\b/i.test(texto)) {
    return 'tabela'
  }
  if (/[=<>]|'/.test(texto)) {
    return 'condicao'
  }
  return 'coluna'
}

const todosItens = computed(() => criarItens())

const bandeja = computed(() => {
  const usados = new Set(blocosMontados.value.map((b) => b.uid))
  return todosItens.value.filter((item) => !usados.has(item.uid))
})

const mostrarBlocos = computed(() => {
  if (props.apoio === 'digitacao') return blocosRevelados.value
  return true
})

const mostrarEditor = computed(() => props.apoio === 'blocos-e-digitacao' || props.apoio === 'digitacao')

watch(
  () => [props.disponiveis, props.falsos, props.apoio],
  () => {
    blocosMontados.value = []
    blocosRevelados.value = false
  },
)

function sincronizarSql() {
  const sql = blocosMontados.value.map((b) => b.texto).join(' ').trim()
  emit('update:modelValue', sql ? `${sql};` : '')
}

function adicionarBloco(item) {
  blocosMontados.value = [...blocosMontados.value, item]
  sincronizarSql()
}

function removerBloco(indice) {
  blocosMontados.value = blocosMontados.value.filter((_, i) => i !== indice)
  sincronizarSql()
}

function moverBloco(indice, direcao) {
  const destino = indice + direcao
  if (destino < 0 || destino >= blocosMontados.value.length) return
  const copia = [...blocosMontados.value]
  const [item] = copia.splice(indice, 1)
  copia.splice(destino, 0, item)
  blocosMontados.value = copia
  sincronizarSql()
}

function limparBlocos() {
  blocosMontados.value = []
  sincronizarSql()
}

function aoArrastarBandeja(item) {
  indiceArrastado.value = item
}

function aoSoltarMontagem() {
  if (indiceArrastado.value) {
    adicionarBloco(indiceArrastado.value)
    indiceArrastado.value = null
  }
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

    <div v-if="mostrarBlocos" class="blocos-container">
      <div class="etiqueta-apoio">
        <span v-if="apoio === 'lacunas'">Modo guiado: clique, toque, arraste ou pressione Enter nos blocos na ordem certa.</span>
        <span v-else-if="apoio === 'blocos-com-falsos'">Atenção: existem blocos falsos que parecem servir, mas não fazem parte da resposta.</span>
        <span v-else>Use os blocos ou digite livremente abaixo.</span>
      </div>

      <div
        class="zona-montagem"
        role="region"
        aria-label="Comando SQL montado"
        @dragover.prevent
        @drop.prevent="aoSoltarMontagem"
      >
        <p v-if="blocosMontados.length === 0" class="zona-vazia">
          Clique nos blocos disponíveis abaixo para montar seu comando SQL.
        </p>

        <div
          v-for="(item, idx) in blocosMontados"
          :key="item.uid"
          class="bloco-montado"
        >
          <button
            type="button"
            class="bloco"
            :class="`bloco--${item.tipo}`"
            :aria-label="`Remover bloco ${item.texto}`"
            @click="removerBloco(idx)"
          >
            {{ item.texto }} <span aria-hidden="true">×</span>
          </button>
          <div class="controles-ordem">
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
      </div>

      <div class="bandeja-blocos" role="region" aria-label="Blocos disponíveis">
        <button
          v-for="item in bandeja"
          :key="item.uid"
          type="button"
          class="bloco"
          :class="`bloco--${item.tipo}`"
          draggable="true"
          :aria-label="`Adicionar bloco ${item.texto}`"
          @dragstart="aoArrastarBandeja(item)"
          @click="adicionarBloco(item)"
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
