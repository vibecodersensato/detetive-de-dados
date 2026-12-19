<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  tabelas: { type: Array, default: () => [] },
})

const abertas = ref(new Set())

const provasDoCaso = computed(() => props.tabelas.filter((t) => t.protegida))
const tabelasCaderno = computed(() => props.tabelas.filter((t) => !t.protegida))

function estaAberta(nome) {
  return abertas.value.has(nome)
}

function alternarTabela(nome) {
  const proximo = new Set(abertas.value)
  if (proximo.has(nome)) {
    proximo.delete(nome)
  } else {
    proximo.add(nome)
  }
  abertas.value = proximo
}

function tipoCurto(tipo) {
  const t = String(tipo || '').toUpperCase()
  if (t.includes('INT')) return 'INT'
  if (t.includes('TEXT') || t.includes('CHAR')) return 'TEXT'
  return t || 'TXT'
}

function ehChave(nome) {
  return nome === 'id' || nome.endsWith('_id')
}
</script>

<template>
  <aside class="painel-tabelas painel-tabelas--gaveta" aria-label="Tabelas disponíveis">
    <h2>Tabelas do caso</h2>

    <section v-if="provasDoCaso.length > 0" class="grupo-tabelas" aria-label="Provas do caso">
      <h3 class="grupo-tabelas__titulo">Provas do caso</h3>
      <div
        v-for="tabela in provasDoCaso"
        :key="tabela.nome"
        class="acordeao-tabela"
        :class="{ 'acordeao-tabela--aberta': estaAberta(tabela.nome) }"
      >
        <button
          type="button"
          class="acordeao-tabela__topo"
          :aria-expanded="estaAberta(tabela.nome)"
          @click="alternarTabela(tabela.nome)"
        >
          <div class="acordeao-tabela__ident">
            <svg class="acordeao-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m9 6 6 6-6 6" />
            </svg>
            <strong class="nome-tabela">{{ tabela.nome }}</strong>
            <span class="meta-colunas">{{ tabela.colunas.length }} col.</span>
          </div>
          <span class="selo selo--protegida">prova protegida</span>
        </button>

        <div class="acordeao-tabela__anim" :aria-hidden="!estaAberta(tabela.nome)">
          <div class="acordeao-tabela__inner">
            <div class="acordeao-tabela__corpo">
              <div class="dicionario-colunas" role="list">
                <div
                  v-for="col in tabela.colunas"
                  :key="col.nome"
                  class="coluna-linha"
                  :class="{ 'coluna-linha--chave': ehChave(col.nome) }"
                  role="listitem"
                >
                  <div class="coluna-linha__cabecalho">
                    <code class="coluna-nome">
                      <span v-if="ehChave(col.nome)" class="icone-chave" :title="col.nome === 'id' ? 'Chave primária' : 'Chave de ligação'" aria-hidden="true">
                        {{ col.nome === 'id' ? '🔑' : '🔗' }}
                      </span>
                      {{ col.nome }}
                    </code>
                    <span class="badge-tipo" :class="`badge-tipo--${tipoCurto(col.tipo).toLowerCase()}`">
                      {{ tipoCurto(col.tipo) }}
                    </span>
                  </div>
                  <p class="coluna-desc">{{ col.descricao }}</p>
                </div>
              </div>

              <div v-if="tabela.amostra.length > 0" class="amostra-bloco">
                <span class="amostra-rotulo">Amostra ({{ tabela.amostra.length }} linhas)</span>
                <div class="amostra-wrapper">
                  <table class="tabela-mini">
                    <thead>
                      <tr>
                        <th v-for="col in tabela.colunas" :key="col.nome">{{ col.nome }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(linha, rIdx) in tabela.amostra" :key="rIdx">
                        <td v-for="(celula, cIdx) in linha" :key="cIdx">{{ celula }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section v-if="tabelasCaderno.length > 0" class="grupo-tabelas" aria-label="Seu caderno">
      <h3 class="grupo-tabelas__titulo">Seu caderno</h3>
      <div
        v-for="tabela in tabelasCaderno"
        :key="tabela.nome"
        class="acordeao-tabela"
        :class="{
          'acordeao-tabela--aberta': estaAberta(tabela.nome),
          'acordeao-tabela--pendente': !tabela.criada,
        }"
      >
        <button
          type="button"
          class="acordeao-tabela__topo"
          :aria-expanded="estaAberta(tabela.nome)"
          @click="alternarTabela(tabela.nome)"
        >
          <div class="acordeao-tabela__ident">
            <svg class="acordeao-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m9 6 6 6-6 6" />
            </svg>
            <strong class="nome-tabela">{{ tabela.nome }}</strong>
            <span v-if="tabela.criada" class="meta-colunas">{{ tabela.colunas.length }} col.</span>
          </div>
          <span v-if="!tabela.criada" class="selo selo--neutro">não criada</span>
          <span v-else class="selo selo--caderno">caderno</span>
        </button>

        <div class="acordeao-tabela__anim" :aria-hidden="!estaAberta(tabela.nome)">
          <div class="acordeao-tabela__inner">
            <div class="acordeao-tabela__corpo">
              <p v-if="!tabela.criada" class="tabela-aviso">
                {{ tabela.aviso }}
              </p>
              <template v-else>
                <div class="dicionario-colunas" role="list">
                  <div
                    v-for="col in tabela.colunas"
                    :key="col.nome"
                    class="coluna-linha"
                    :class="{ 'coluna-linha--chave': ehChave(col.nome) }"
                    role="listitem"
                  >
                    <div class="coluna-linha__cabecalho">
                      <code class="coluna-nome">
                        <span v-if="ehChave(col.nome)" class="icone-chave" aria-hidden="true">
                          {{ col.nome === 'id' ? '🔑' : '🔗' }}
                        </span>
                        {{ col.nome }}
                      </code>
                      <span class="badge-tipo" :class="`badge-tipo--${tipoCurto(col.tipo).toLowerCase()}`">
                        {{ tipoCurto(col.tipo) }}
                      </span>
                    </div>
                    <p class="coluna-desc">{{ col.descricao }}</p>
                  </div>
                </div>
              </template>
            </div>
          </div>
        </div>
      </div>
    </section>
  </aside>
</template>
