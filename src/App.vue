<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { casoDisqueteDourado } from './casos/disquete-dourado/caso.js'
import {
  carregarProgresso,
  deveExibirBriefingInicial,
  marcarBriefingVisto,
  obterSolucaoMissao,
  reiniciarProgresso,
  salvarProgresso,
  salvarSolucaoMissao,
} from './logic/progresso-storage.js'
import { criarClienteSql } from './logic/sql-client.js'
import { missaoEstaTravada, obterStatusMissoes, tentarAbrirMissao } from './logic/progressao-missoes.js'
import { avaliarResultadoConsulta } from './logic/avaliador-sql.js'
import { avaliarAcusacao } from './logic/acusacao.js'
import { criarEstadoDicas } from './logic/dicas-missao.js'
import { atualizarEstrelasNoProgresso, calcularEstrelas, calcularTotalEstrelas } from './logic/estrelas.js'
import { detectarTermosNovos } from './logic/glossario-sql.js'
import { bancadaLivreLiberada } from './logic/bancada-livre.js'
import { gerarVisualizacaoSql } from './logic/visualizacao-sql.js'
import { montarQuadroInvestigacao } from './logic/quadro-investigacao.js'
import BlocosSql from './components/blocos-sql.vue'
import PainelTabelas from './components/painel-tabelas.vue'
import TabelaResultado from './components/tabela-resultado.vue'
import BancadaLivre from './components/bancada-livre.vue'
import VisualizacaoComando from './components/visualizacao-comando.vue'
import QuadroPistas from './components/quadro-pistas.vue'
import SplashBriefing from './components/splash-briefing.vue'

const abaAtiva = ref('missoes')
const estadoMotor = ref('carregando')
const erroMotor = ref(null)
const avisoStorage = ref(null)
const progresso = ref({
  schemaVersion: 1,
  casoAtual: casoDisqueteDourado.id,
  missaoAtual: 'm1',
  missoesResolvidas: {},
  solucoesMissoes: {},
  termosVistos: [],
  preferencias: { movimentoReduzido: null, tema: 'auto' },
})

const missaoSelecionadaId = ref('m1')
const sqlAtual = ref('')
const resultadoAtual = ref(null)
const feedbackAtual = ref(null)
const erroAtual = ref(null)
const avisoProgresso = ref(null)
const sqlRestaurado = ref('')
const gavetaTabelasAberta = ref(false)
const gavetaMissoesAberta = ref(false)
const modalReinicioAberto = ref(false)
const splashBriefingAberta = ref(false)
const celebrarMissao = ref(false)
const novaPistaDestaque = ref(false)
const bancadaRecemLiberada = ref(false)
const avisoBancadaLiberada = ref(false)
const tentativasMissao = ref(0)
let timerCelebracao = null
let timerBancada = null

const particulasConfete = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  angulo: `${Math.round((360 / 14) * i)}deg`,
  distancia: `${70 + (i % 3) * 28}px`,
  cor: ['#f59e0b', '#16a34a', '#2563eb', '#dc2626', '#9333ea'][i % 5],
  atraso: `${(i % 4) * 35}ms`,
}))
const sugerirDica = ref(false)
const dicasExibidas = ref([])
const restamDicas = ref(2)

const clienteSql = criarClienteSql()
let estadoDicas = criarEstadoDicas([], { capitulo: 1 })

const todasMissoes = computed(() =>
  casoDisqueteDourado.capitulos.flatMap((cap, capIndex) =>
    cap.missoes.map((missao) => ({
      ...missao,
      capituloId: cap.id,
      capituloNumero: capIndex + 1,
      capituloTitulo: cap.titulo,
      apoio: cap.apoio,
    })),
  ),
)

const statusMissoes = computed(() => obterStatusMissoes(casoDisqueteDourado, progresso.value))
const totalEstrelas = computed(() => calcularTotalEstrelas(progresso.value, 60))
const statusBancada = computed(() => bancadaLivreLiberada(casoDisqueteDourado, progresso.value))
const quadroInvestigacao = computed(() => montarQuadroInvestigacao(casoDisqueteDourado, progresso.value))
const visualizacaoAtual = computed(() => {
  if (!resultadoAtual.value) return null
  return gerarVisualizacaoSql(sqlAtual.value, resultadoAtual.value, casoDisqueteDourado)
})

const totalMissoes = computed(() => todasMissoes.value.length)
const missoesConcluidasCount = computed(() => statusMissoes.value.filter((s) => s.status === 'concluida').length)
const percentualMissoes = computed(() => {
  if (totalMissoes.value <= 0) return 0
  return Math.min(100, Math.round((missoesConcluidasCount.value / totalMissoes.value) * 100))
})

const missaoAtiva = computed(
  () => todasMissoes.value.find((m) => m.id === missaoSelecionadaId.value) || todasMissoes.value[0],
)

const statusMissaoAtiva = computed(() =>
  statusMissoes.value.find((s) => s.id === missaoAtiva.value.id),
)

const missaoConcluida = computed(() => missaoEstaTravada(statusMissaoAtiva.value?.status))

const indiceProximaMissao = computed(() => {
  const idx = todasMissoes.value.findIndex((m) => m.id === missaoAtiva.value.id)
  return idx >= 0 && idx + 1 < todasMissoes.value.length ? todasMissoes.value[idx + 1] : null
})

const termosDaMissao = computed(() => {
  const baseTexto = [
    missaoAtiva.value.solucao,
    ...(missaoAtiva.value.blocos?.disponiveis || []),
  ].join(' ')
  return detectarTermosNovos(baseTexto, progresso.value.termosVistos || [])
})

const temaAtual = computed(() => {
  const t = progresso.value.preferencias?.tema
  return t === 'claro' || t === 'escuro' ? t : 'auto'
})

watch(
  temaAtual,
  (tema) => {
    if (typeof document !== 'undefined') {
      if (tema === 'auto') {
        document.documentElement.removeAttribute('data-tema')
      } else {
        document.documentElement.setAttribute('data-tema', tema)
      }
    }
  },
  { immediate: true },
)

function definirTema(tema) {
  progresso.value = {
    ...progresso.value,
    preferencias: {
      ...progresso.value.preferencias,
      tema,
    },
  }
  persistir()
}

const movimentoReduzidoAtivo = computed(() => {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }
  return false
})

watch(
  movimentoReduzidoAtivo,
  (ativo) => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('movimento-reduzido', ativo)
    }
  },
  { immediate: true },
)

const tabelasParaPainel = computed(() => {
  const tabelasCaso = casoDisqueteDourado.tabelas.map((t) => ({
    nome: t.nome,
    criada: true,
    protegida: t.protegida,
    colunas: t.colunas,
    amostra: t.linhas.slice(0, 3).map((l) => t.colunas.map((c) => l[c.nome])),
    aviso: null,
  }))

  const temSuspeito = missaoAtiva.value.capituloNumero === 3 && missaoAtiva.value.id !== 'm9'
  const tabelasCaderno = [
    {
      nome: 'suspeito',
      criada: temSuspeito,
      protegida: false,
      colunas: [
        { nome: 'nome', tipo: 'TEXT', descricao: 'Nome do suspeito anotado.' },
        { nome: 'status', tipo: 'TEXT', descricao: 'Situação da investigação.' },
      ],
      amostra: [],
      aviso: 'A tabela "suspeito" ainda não foi criada nesta missão. Use CREATE TABLE quando solicitado.',
    },
    {
      nome: 'pista',
      criada: missaoAtiva.value.capituloNumero === 3,
      protegida: false,
      colunas: [
        { nome: 'id', tipo: 'INTEGER', descricao: 'Número da pista.' },
        { nome: 'texto', tipo: 'TEXT', descricao: 'Anotação de apoio do detetive.' },
      ],
      amostra: [],
      aviso: 'A tabela "pista" ainda não foi criada. Ela é usada no Capítulo 3.',
    },
  ]

  return [...tabelasCaso, ...tabelasCaderno]
})

function persistir() {
  salvarProgresso(progresso.value)
}

function registrarTermosComoVistos() {
  const novos = termosDaMissao.value.novos.map((t) => t.termo)
  if (novos.length === 0) return
  const atuais = Array.isArray(progresso.value.termosVistos) ? progresso.value.termosVistos : []
  progresso.value = {
    ...progresso.value,
    termosVistos: [...new Set([...atuais, ...novos])],
  }
  persistir()
}

async function carregarMissaoNoMotor(missao) {
  estadoMotor.value = 'carregando'
  erroMotor.value = null
  const solucaoSalva = obterSolucaoMissao(progresso.value, missao.id)
  sqlRestaurado.value = solucaoSalva
  sqlAtual.value = solucaoSalva
  resultadoAtual.value = null
  feedbackAtual.value = null
  erroAtual.value = null
  tentativasMissao.value = 0
  sugerirDica.value = false
  dicasExibidas.value = []

  estadoDicas = criarEstadoDicas(missao.dicas || [], { capitulo: missao.capituloNumero })
  restamDicas.value = estadoDicas.restamDicas()

  const resp = await clienteSql.carregarMissao(casoDisqueteDourado, missao)
  if (resp.ok) {
    estadoMotor.value = 'pronto'
    const statusAtual = obterStatusMissoes(casoDisqueteDourado, progresso.value).find((s) => s.id === missao.id)
    if (missaoEstaTravada(statusAtual?.status) && solucaoSalva) {
      const execSalva = await clienteSql.executar(solucaoSalva)
      if (execSalva.ok) {
        let resultadoSalvo = execSalva.resultado
        if (missao.tipoValidacao === 'estado-tabela') {
          const verif = await clienteSql.executar(missao.consultaVerificacao)
          if (verif.ok) {
            resultadoSalvo = verif.resultado
          }
        }
        resultadoAtual.value = resultadoSalvo
        const estrelasSalvas = statusAtual?.estrelas || 1
        feedbackAtual.value = {
          correta: true,
          mensagem: `Missão concluída com ${estrelasSalvas} estrela(s). O resultado salvo está exibido abaixo.`,
          detalhe: null,
        }
      }
    }
    return
  }
  estadoMotor.value = 'erro'
  erroMotor.value = resp.mensagem || 'Não foi possível carregar o motor SQL.'
}

function selecionarMissao(missaoId) {
  avisoProgresso.value = null
  const tentativa = tentarAbrirMissao(casoDisqueteDourado, progresso.value, missaoId)
  if (!tentativa.permitido) {
    avisoProgresso.value = tentativa.motivo
    return
  }
  if (missaoSelecionadaId.value !== missaoId) {
    registrarTermosComoVistos()
  }
  missaoSelecionadaId.value = missaoId
  abaAtiva.value = 'missoes'
  gavetaTabelasAberta.value = false
  gavetaMissoesAberta.value = false
  progresso.value = { ...progresso.value, missaoAtual: missaoId }
  persistir()
  carregarMissaoNoMotor(missaoAtiva.value)
}

function avancarProximaMissao() {
  if (indiceProximaMissao.value) {
    selecionarMissao(indiceProximaMissao.value.id)
  }
}

function pedirDica() {
  const resp = estadoDicas.pedirProximaDica()
  if (resp.ok) {
    dicasExibidas.value = estadoDicas.dicasAbertas()
    restamDicas.value = resp.restam
    sugerirDica.value = false
  }
}

function aoRevelarBlocosCap5() {
  estadoDicas.abrirBlocosApoio()
}

function dispararCelebracao({ liberouBancada = false } = {}) {
  celebrarMissao.value = false
  novaPistaDestaque.value = false
  if (timerCelebracao) window.clearTimeout(timerCelebracao)

  if (typeof window !== 'undefined') {
    window.requestAnimationFrame(() => {
      celebrarMissao.value = true
      novaPistaDestaque.value = true
    })
    timerCelebracao = window.setTimeout(() => {
      celebrarMissao.value = false
      novaPistaDestaque.value = false
    }, 2600)
  }

  if (liberouBancada) {
    bancadaRecemLiberada.value = true
    avisoBancadaLiberada.value = true
    if (timerBancada) window.clearTimeout(timerBancada)
    if (typeof window !== 'undefined') {
      timerBancada = window.setTimeout(() => {
        bancadaRecemLiberada.value = false
      }, 3200)
    }
  }
}

function irParaBancadaLivre() {
  avisoBancadaLiberada.value = false
  abaAtiva.value = 'bancada'
}

async function executarSql() {
  if (estadoMotor.value !== 'pronto' || missaoConcluida.value) return
  erroAtual.value = null
  feedbackAtual.value = null
  resultadoAtual.value = null

  const resp = await clienteSql.executar(sqlAtual.value)
  if (!resp.ok) {
    const infoErro = estadoDicas.registrarErro()
    tentativasMissao.value += 1
    sugerirDica.value = infoErro.sugerirDica
    erroAtual.value = {
      titulo: resp.titulo || 'Não foi possível executar o comando',
      mensagem: resp.mensagem,
      trechoProvavel: resp.trechoProvavel,
      detalheOriginal: resp.detalheOriginal,
    }
    return
  }

  let resultadoParaAvaliar = resp.resultado
  if (missaoAtiva.value.tipoValidacao === 'estado-tabela') {
    const verificacao = await clienteSql.executar(missaoAtiva.value.consultaVerificacao)
    if (!verificacao.ok) {
      const infoErro = estadoDicas.registrarErro()
      tentativasMissao.value += 1
      sugerirDica.value = infoErro.sugerirDica
      erroAtual.value = {
        titulo: verificacao.titulo || 'Tabela do caderno ainda não corresponde ao esperado',
        mensagem: verificacao.mensagem,
        trechoProvavel: verificacao.trechoProvavel,
        detalheOriginal: verificacao.detalheOriginal,
      }
      return
    }
    resultadoParaAvaliar = verificacao.resultado
  }

  resultadoAtual.value = resultadoParaAvaliar
  tentativasMissao.value += 1

  const avaliacao =
    missaoAtiva.value.tipoValidacao === 'acusacao'
      ? avaliarAcusacao(resultadoParaAvaliar, missaoAtiva.value.esperado, {
          culpado: missaoAtiva.value.culpadoEsperado,
          dicasInocentes: missaoAtiva.value.dicasInocentes,
        })
      : avaliarResultadoConsulta(resultadoParaAvaliar, missaoAtiva.value.esperado)

  if (avaliacao.correta) {
    const bancadaAntes = statusBancada.value.liberada
    estadoDicas.registrarAcerto()
    sugerirDica.value = false
    const estrelasGanhas = calcularEstrelas({
      tentativas: tentativasMissao.value,
      usouDica: estadoDicas.usouDica(),
    })
    progresso.value = atualizarEstrelasNoProgresso(progresso.value, missaoAtiva.value.id, estrelasGanhas)
    progresso.value = salvarSolucaoMissao(progresso.value, missaoAtiva.value.id, sqlAtual.value)
    sqlRestaurado.value = sqlAtual.value.trim()
    registrarTermosComoVistos()
    persistir()
    const liberouBancada = !bancadaAntes && bancadaLivreLiberada(casoDisqueteDourado, progresso.value).liberada
    dispararCelebracao({ liberouBancada })
    feedbackAtual.value = {
      correta: true,
      mensagem: `${avaliacao.mensagem} Você conquistou ${estrelasGanhas} estrela(s) nesta tentativa!`,
      detalhe: avaliacao,
    }
    return
  }

  const infoErro = estadoDicas.registrarErro()
  sugerirDica.value = infoErro.sugerirDica
  feedbackAtual.value = {
    correta: false,
    mensagem: avaliacao.mensagem,
    detalhe: avaliacao,
  }
}

function aoPressionarTecla(event) {
  if (event.key === 'Escape') {
    if (splashBriefingAberta.value) {
      fecharBriefing()
      return
    }
    if (modalReinicioAberto.value) {
      modalReinicioAberto.value = false
      return
    }
    if (gavetaTabelasAberta.value) gavetaTabelasAberta.value = false
    if (gavetaMissoesAberta.value) gavetaMissoesAberta.value = false
    return
  }
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && abaAtiva.value === 'missoes') {
    if (!missaoConcluida.value && estadoMotor.value === 'pronto') {
      event.preventDefault()
      executarSql()
    }
  }
}

function abrirBriefing() {
  splashBriefingAberta.value = true
}

function fecharBriefing() {
  splashBriefingAberta.value = false
  if (!progresso.value.briefingVisto) {
    progresso.value = marcarBriefingVisto(progresso.value)
    persistir()
  }
}

function abrirModalReinicio() {
  modalReinicioAberto.value = true
}

function executarReinicio() {
  modalReinicioAberto.value = false
  progresso.value = { ...reiniciarProgresso(), termosVistos: [] }
  missaoSelecionadaId.value = 'm1'
  abaAtiva.value = 'missoes'
  splashBriefingAberta.value = deveExibirBriefingInicial(progresso.value)
  carregarMissaoNoMotor(missaoAtiva.value)
}

onMounted(() => {
  const estadoLocal = carregarProgresso()
  if (!estadoLocal.disponivel) {
    avisoStorage.value = estadoLocal.aviso
  }
  progresso.value = {
    ...estadoLocal.progresso,
    solucoesMissoes:
      estadoLocal.progresso.solucoesMissoes && typeof estadoLocal.progresso.solucoesMissoes === 'object'
        ? estadoLocal.progresso.solucoesMissoes
        : {},
    termosVistos: Array.isArray(estadoLocal.progresso.termosVistos) ? estadoLocal.progresso.termosVistos : [],
  }
  missaoSelecionadaId.value = progresso.value.missaoAtual || 'm1'
  splashBriefingAberta.value = deveExibirBriefingInicial(progresso.value)
  carregarMissaoNoMotor(missaoAtiva.value)
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', aoPressionarTecla)
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', aoPressionarTecla)
    if (timerCelebracao) window.clearTimeout(timerCelebracao)
    if (timerBancada) window.clearTimeout(timerBancada)
  }
  clienteSql.encerrar()
})
</script>

<template>
  <div class="app-shell" :inert="splashBriefingAberta || undefined">
    <header class="topo">
      <div class="marca">
        <img src="/logo.png" alt="Emblema do Detetive de Dados" class="logo" />
        <div class="marca__texto">
          <h1>Detetive de Dados</h1>
          <p class="subtitulo">
            <span class="subtitulo__tag">Caso 01</span>
            <span>{{ casoDisqueteDourado.titulo }}</span>
          </p>
        </div>
      </div>

      <div class="topo-acoes">
        <span class="placar-estrelas" :aria-label="`Total de estrelas: ${totalEstrelas.total} de ${totalEstrelas.maximo}`">
          <span class="placar-estrelas__icone" aria-hidden="true">★</span>
          <span>{{ totalEstrelas.total }}</span>
          <span class="placar-estrelas__max">/ {{ totalEstrelas.maximo }}</span>
        </span>

        <div class="topo-controles">
          <div class="seletor-tema" role="group" aria-label="Tema visual">
          <button
            type="button"
            class="seletor-tema__btn"
            :class="{ 'seletor-tema__btn--ativo': temaAtual === 'auto' }"
            :aria-pressed="temaAtual === 'auto'"
            title="Tema automático (segue o sistema)"
            aria-label="Tema automático"
            @click="definirTema('auto')"
          >
            Auto
          </button>
          <button
            type="button"
            class="seletor-tema__btn"
            :class="{ 'seletor-tema__btn--ativo': temaAtual === 'claro' }"
            :aria-pressed="temaAtual === 'claro'"
            title="Tema claro"
            aria-label="Tema claro"
            @click="definirTema('claro')"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
          </button>
          <button
            type="button"
            class="seletor-tema__btn"
            :class="{ 'seletor-tema__btn--ativo': temaAtual === 'escuro' }"
            :aria-pressed="temaAtual === 'escuro'"
            title="Tema escuro"
            aria-label="Tema escuro"
            @click="definirTema('escuro')"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          </button>
        </div>

        <button
          type="button"
          class="botao botao--secundario botao-icone-topo"
          aria-label="Abrir briefing do caso"
          title="Briefing do caso"
          @click="abrirBriefing"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            <line x1="9" y1="7" x2="16" y2="7" />
            <line x1="9" y1="11" x2="14" y2="11" />
          </svg>
        </button>

        <button
          type="button"
          class="botao botao--secundario botao-icone-topo"
          aria-label="Recomeçar o jogo do zero"
          title="Recomeçar o jogo"
          @click="abrirModalReinicio"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5" />
          </svg>
        </button>
        </div>
      </div>
    </header>

    <div v-if="avisoStorage" class="aviso" role="alert">{{ avisoStorage }}</div>

    <nav class="abas" aria-label="Áreas do jogo">
      <button
        type="button"
        class="aba"
        :class="{ 'aba--ativa': abaAtiva === 'missoes' }"
        :aria-label="`Missões (${missoesConcluidasCount} de ${totalMissoes})`"
        title="Missões"
        @click="abaAtiva = 'missoes'"
      >
        <svg class="aba__icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <circle cx="11" cy="13" r="2.5" />
          <path d="m13 15 2 2" />
        </svg>
        <span class="aba__rotulo">Missões</span>
        <span class="aba__badge">{{ missoesConcluidasCount }}/{{ totalMissoes }}</span>
      </button>
      <button
        type="button"
        class="aba"
        :class="{ 'aba--ativa': abaAtiva === 'quadro', 'aba--pulso-pista': novaPistaDestaque }"
        :aria-label="`Pistas (${quadroInvestigacao.nos.length - 1})`"
        title="Pistas"
        @click="abaAtiva = 'quadro'; novaPistaDestaque = false"
      >
        <svg class="aba__icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="8.5" cy="9.5" r="1.5" />
          <circle cx="15.5" cy="14.5" r="1.5" />
          <path d="m9.8 10.6 4.4 2.8" stroke-dasharray="2 2" />
        </svg>
        <span class="aba__rotulo">Pistas</span>
        <span class="aba__badge">{{ quadroInvestigacao.nos.length - 1 }}</span>
        <span v-if="novaPistaDestaque" class="selo-nova-pista" aria-hidden="true">+1 pista!</span>
      </button>
      <button
        type="button"
        class="aba"
        :class="{ 'aba--ativa': abaAtiva === 'bancada', 'aba--bancada-liberada': bancadaRecemLiberada }"
        :disabled="!statusBancada.liberada"
        :aria-label="statusBancada.liberada ? 'Bancada livre' : 'Bancada livre (bloqueada)'"
        :title="statusBancada.liberada ? 'Bancada' : 'Bancada (bloqueada)'"
        @click="abaAtiva = 'bancada'; avisoBancadaLiberada = false"
      >
        <svg class="aba__icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M9 3h6M10 3v6l-4.5 7.5A2 2 0 0 0 7.2 19.5h9.6a2 2 0 0 0 1.7-3L14 9V3" />
          <path d="M8.5 14h7" />
        </svg>
        <span class="aba__rotulo">Bancada</span>
        <span
          v-if="!statusBancada.liberada"
          class="aba__cadeado"
          title="Bloqueada — conclua o Capítulo 1 para liberar"
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
        </span>
        <span v-else-if="bancadaRecemLiberada" class="selo-nova-pista selo-nova-pista--ouro" aria-hidden="true">Liberada!</span>
      </button>
    </nav>

    <p v-if="!statusBancada.liberada && abaAtiva === 'missoes'" class="nota-bancada">
      {{ statusBancada.motivo }}
    </p>

    <QuadroPistas
      v-if="abaAtiva === 'quadro'"
      :quadro="quadroInvestigacao"
      :total-missoes="totalMissoes"
    />

    <BancadaLivre v-else-if="abaAtiva === 'bancada' && statusBancada.liberada" :caso="casoDisqueteDourado" />

    <main v-else class="layout-jogo layout-jogo--foco">
      <section class="coluna-principal">
        <div class="ficha">
          <header class="missao-topo">
            <div class="missao-topo__meta">
              <span class="selo selo--capitulo">
                Capítulo {{ missaoAtiva.capituloNumero }} · {{ missaoAtiva.capituloTitulo }}
              </span>
              <div class="missao-progresso">
                <span class="missao-progresso__label">{{ missoesConcluidasCount }} / {{ totalMissoes }} concluídas</span>
                <div class="barra-progresso barra-progresso--compacta" role="progressbar" :aria-valuenow="percentualMissoes" aria-valuemin="0" aria-valuemax="100">
                  <span class="barra-progresso__preenchimento" :style="{ width: `${percentualMissoes}%` }" />
                </div>
              </div>
            </div>
            <h2>Missão {{ missaoAtiva.id.toUpperCase() }}</h2>
            <div v-if="missaoAtiva.reflexao" class="pensamento-detetive">
              <div class="pensamento-detetive__topo">
                <svg class="pensamento-detetive__icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                <span>Diário do detetive</span>
              </div>
              <p class="pensamento-detetive__texto">“{{ missaoAtiva.reflexao }}”</p>
              <p class="pensamento-detetive__acao">
                <strong>Objetivo:</strong> {{ missaoAtiva.enunciado }}
              </p>
            </div>
            <p v-else class="enunciado">{{ missaoAtiva.enunciado }}</p>
          </header>

          <div v-if="termosDaMissao.novos.length > 0" class="cartoes-termos" aria-label="Palavras SQL novas">
            <p class="cartoes-termos__titulo">Palavras novas desta missão:</p>
            <div class="cartoes-termos__lista">
              <div v-for="item in termosDaMissao.novos" :key="item.termo" class="termo-card">
                <strong>{{ item.termo }}</strong>: {{ item.resumo }}
              </div>
            </div>
          </div>

          <div v-if="estadoMotor === 'erro'" class="aviso aviso--erro" role="alert">
            <p>{{ erroMotor }}</p>
            <button type="button" class="botao" @click="carregarMissaoNoMotor(missaoAtiva)">
              Tentar novamente
            </button>
          </div>

          <template v-else>
            <BlocosSql
              v-model="sqlAtual"
              :missao-id="missaoAtiva.id"
              :sql-restaurado="sqlRestaurado"
              :bloqueado="missaoConcluida"
              :disponiveis="missaoAtiva.blocos?.disponiveis || []"
              :falsos="missaoAtiva.blocos?.falsos || []"
              :apoio="missaoAtiva.apoio"
              @revelar-blocos="aoRevelarBlocosCap5"
            />

            <div class="acoes-missao">
              <button
                v-if="!missaoConcluida"
                type="button"
                class="botao"
                :disabled="estadoMotor !== 'pronto'"
                title="Atalho: Ctrl+Enter (ou Cmd+Enter)"
                @click="executarSql"
              >
                {{ missaoAtiva.tipoValidacao === 'acusacao' ? 'Confirmar acusação' : 'Executar SQL' }}
                <span class="atalho-botao" aria-hidden="true">Ctrl+↵</span>
              </button>

              <button
                v-if="!missaoConcluida"
                type="button"
                class="botao botao--secundario"
                :disabled="restamDicas === 0"
                @click="pedirDica"
              >
                Pedir dica ({{ restamDicas }} restante{{ restamDicas === 1 ? '' : 's' }})
              </button>

              <Transition name="proxima-pop">
                <button
                  v-if="(feedbackAtual?.correta || missaoConcluida) && indiceProximaMissao"
                  type="button"
                  class="botao botao--proxima"
                  @click="avancarProximaMissao"
                >
                  <span>Próxima Missão</span>
                  <span class="botao--proxima__badge">{{ indiceProximaMissao.id.toUpperCase() }}</span>
                  <svg class="botao--proxima__seta" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </button>
              </Transition>
            </div>

            <div v-if="sugerirDica" class="aviso aviso--alerta" role="status">
              Você tentou 3 vezes seguidas — que tal abrir uma dica para ajudar a destravar?
            </div>

            <div v-if="dicasExibidas.length > 0" class="dicas-lista" aria-label="Dicas abertas">
              <article
                v-for="(dica, i) in dicasExibidas"
                :key="i"
                class="dica-card"
                :class="i === 0 ? 'dica-card--conceito' : 'dica-card--direta'"
              >
                <span class="dica-card__etiqueta">
                  Dica {{ i + 1 }} · {{ i === 0 ? 'Conceito' : 'Pista direta' }}
                </span>
                <p class="dica-item">{{ dica }}</p>
              </article>
            </div>

            <TabelaResultado
              :resultado="resultadoAtual"
              :feedback="feedbackAtual"
              :erro="erroAtual"
              :sql-executado="sqlAtual"
              :estrelas="statusMissaoAtiva?.estrelas || 0"
            />

            <VisualizacaoComando :visualizacao="visualizacaoAtual" />
          </template>
        </div>
      </section>
    </main>

    <div
      v-if="gavetaMissoesAberta || gavetaTabelasAberta"
      class="gaveta-backdrop"
      @click="gavetaMissoesAberta = false; gavetaTabelasAberta = false"
    />

    <aside
      class="gaveta-conjunto gaveta-conjunto--esquerda"
      :class="{ 'gaveta-conjunto--aberta': gavetaMissoesAberta }"
      :aria-hidden="false"
      aria-label="Capítulos e missões"
    >
        <div class="gaveta-painel gaveta-painel--esquerda" :inert="!gavetaMissoesAberta ? '' : undefined">
          <div class="gaveta-tabelas__topo">
            <h2>Missões</h2>
            <button
              type="button"
              class="botao botao--secundario botao--compacto"
              aria-label="Fechar lista de missões"
              @click="gavetaMissoesAberta = false"
            >
              Fechar ×
            </button>
          </div>
          <section
            v-for="capitulo in casoDisqueteDourado.capitulos"
            :key="capitulo.id"
            class="grupo-capitulo"
          >
            <h3 class="titulo-capitulo-gaveta">{{ capitulo.titulo }}</h3>
            <div class="lista-missoes">
              <button
                v-for="missao in capitulo.missoes"
                :key="missao.id"
                type="button"
                class="item-missao"
                :class="[
                  `item-missao--${statusMissoes.find((s) => s.id === missao.id)?.status}`,
                  { 'item-missao--selecionada': missaoSelecionadaId === missao.id },
                ]"
                @click="selecionarMissao(missao.id)"
              >
                <span>{{ missao.id.toUpperCase() }}</span>
                <span v-if="statusMissoes.find((s) => s.id === missao.id)?.status === 'concluida'">
                  {{ '★'.repeat(statusMissoes.find((s) => s.id === missao.id)?.estrelas || 0) }}
                </span>
                <span v-else-if="statusMissoes.find((s) => s.id === missao.id)?.status === 'bloqueada'">🔒</span>
              </button>
            </div>
          </section>
          <p v-if="avisoProgresso" class="aviso aviso--alerta" role="status">{{ avisoProgresso }}</p>
        </div>

        <button
          type="button"
          class="gaveta-aba gaveta-aba--esquerda"
          :aria-expanded="gavetaMissoesAberta"
          :aria-label="gavetaMissoesAberta ? 'Recolher gaveta de missões' : 'Abrir gaveta de missões'"
          @click="gavetaMissoesAberta = !gavetaMissoesAberta; if (gavetaMissoesAberta) gavetaTabelasAberta = false"
        >
          <svg class="gaveta-aba__icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <circle cx="11" cy="13" r="2.8" />
            <path d="m13.2 15.2 2.3 2.3" />
          </svg>
          <span class="gaveta-aba__texto">Missões</span>
        </button>
      </aside>

      <aside
        class="gaveta-conjunto gaveta-conjunto--direita"
        :class="{ 'gaveta-conjunto--aberta': gavetaTabelasAberta }"
        aria-label="Tabelas do caso"
      >
        <button
          type="button"
          class="gaveta-aba gaveta-aba--direita"
          :aria-expanded="gavetaTabelasAberta"
          :aria-label="gavetaTabelasAberta ? 'Recolher gaveta de tabelas' : 'Abrir gaveta de tabelas'"
          @click="gavetaTabelasAberta = !gavetaTabelasAberta; if (gavetaTabelasAberta) gavetaMissoesAberta = false"
        >
          <svg class="gaveta-aba__icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="M3 10h18M9 10v10" />
          </svg>
          <span class="gaveta-aba__texto">Tabelas</span>
        </button>

        <div class="gaveta-painel gaveta-painel--direita" :inert="!gavetaTabelasAberta ? '' : undefined">
          <div class="gaveta-tabelas__topo">
            <h2>Tabelas do caso</h2>
            <button
              type="button"
              class="botao botao--secundario botao--compacto"
              aria-label="Fechar tabelas do caso"
              @click="gavetaTabelasAberta = false"
            >
              Fechar ×
            </button>
          </div>
          <PainelTabelas :tabelas="tabelasParaPainel" />
        </div>
      </aside>
    <div v-if="celebrarMissao" class="celebracao-overlay" aria-hidden="true">
      <div class="celebracao-centro">
        <span
          v-for="p in particulasConfete"
          :key="p.id"
          class="confete-particula"
          :style="{
            '--angulo': p.angulo,
            '--distancia': p.distancia,
            '--cor-particula': p.cor,
            animationDelay: p.atraso,
          }"
        />
      </div>
    </div>

    <Transition name="toast-desbloqueio">
      <div
        v-if="modalReinicioAberto"
        class="modal-overlay"
        @click.self="modalReinicioAberto = false"
      >
        <div
          class="modal-confirmacao"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-reinicio"
        >
          <h2 id="titulo-modal-reinicio">Recomeçar do zero?</h2>
          <p>
            Você realmente deseja perder todo o progresso do jogo (missões concluídas, estrelas e soluções salvas) e recomeçar tudo da Missão 1?
          </p>
          <div class="modal-confirmacao__acoes">
            <button type="button" class="botao botao--secundario" @click="modalReinicioAberto = false">
              Cancelar
            </button>
            <button type="button" class="botao botao--perigo" @click="executarReinicio">
              Sim, apagar tudo e recomeçar
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <Transition name="toast-desbloqueio">
      <div
        v-if="avisoBancadaLiberada"
        class="toast-desbloqueio"
        role="status"
        aria-live="polite"
      >
        <div class="toast-desbloqueio__conteudo">
          <strong>Bancada Livre desbloqueada!</strong>
          <p>Você concluiu o Capítulo 1 e agora pode experimentar comandos SQL à vontade em cópias seguras das tabelas.</p>
        </div>
        <div class="toast-desbloqueio__acoes">
          <button type="button" class="botao botao--proxima botao--compacto" @click="irParaBancadaLivre">
            Explorar Bancada
          </button>
          <button type="button" class="botao botao--secundario botao--compacto" @click="avisoBancadaLiberada = false">
            Fechar
          </button>
        </div>
      </div>
    </Transition>

    <footer class="rodape-app">
      <p>
        Criado por <strong>Gustavo Guanabara</strong> · desenvolvido com <strong>Urdume</strong>
      </p>
    </footer>
  </div>
  <SplashBriefing
    :aberto="splashBriefingAberta"
    :titulo-caso="casoDisqueteDourado.titulo"
    :resumo-caso="casoDisqueteDourado.descricao"
    @fechar="fecharBriefing"
  />
</template>
