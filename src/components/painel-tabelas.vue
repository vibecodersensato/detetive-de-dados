<script setup>
defineProps({
  tabelas: { type: Array, default: () => [] },
})
</script>

<template>
  <aside class="painel-tabelas" aria-label="Tabelas disponíveis">
    <h2>Tabelas do caso</h2>
    <article
      v-for="tabela in tabelas"
      :key="tabela.nome"
      class="cartao-tabela"
      :class="{ 'cartao-tabela--pendente': !tabela.criada }"
    >
      <header class="cartao-tabela__topo">
        <strong>{{ tabela.nome }}</strong>
        <span v-if="!tabela.criada" class="selo selo--neutro">não criada</span>
        <span v-else-if="tabela.protegida" class="selo selo--protegida">prova protegida</span>
        <span v-else class="selo selo--caderno">caderno</span>
      </header>

      <p v-if="!tabela.criada" class="tabela-aviso">
        {{ tabela.aviso }}
      </p>

      <template v-else>
        <ul class="lista-colunas">
          <li v-for="col in tabela.colunas" :key="col.nome">
            <code>{{ col.nome }}</code>
            <span class="tipo-coluna">({{ col.tipo }})</span> — {{ col.descricao }}
          </li>
        </ul>

        <div v-if="tabela.amostra.length > 0" class="amostra-wrapper">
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
      </template>
    </article>
  </aside>
</template>
