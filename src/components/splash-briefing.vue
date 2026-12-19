<script setup>
import { nextTick, ref, watch } from 'vue'

const props = defineProps({
  aberto: {
    type: Boolean,
    required: true,
  },
  tituloCaso: {
    type: String,
    default: 'O sumiço do disquete dourado',
  },
  resumoCaso: {
    type: String,
    default:
      'Durante a madrugada, um disquete dourado desapareceu do cofre da exposição. Os registros de pessoas, acessos e compras foram preservados — cabe a você interrogar esses dados com SQL para descobrir quem levou a relíquia.',
  },
  imagemSrc: {
    type: String,
    default: () => `${import.meta.env.BASE_URL}images/splash-detetive-disquete.jpg`,
  },
})

const emit = defineEmits(['fechar'])

const botaoIniciar = ref(null)

watch(
  () => props.aberto,
  async (visivel) => {
    if (visivel) {
      await nextTick()
      botaoIniciar.value?.focus()
    }
  },
)

function fechar() {
  emit('fechar')
}
</script>

<template>
  <Teleport to="body">
    <Transition name="splash-fade">
      <div
        v-if="aberto"
        class="splash-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="splash-titulo"
        @click.self="fechar"
      >
      <article class="splash-dossie">
        <button
          type="button"
          class="splash-fechar"
          aria-label="Fechar briefing"
          title="Fechar (Esc)"
          @click="fechar"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        <div class="splash-topo">
          <div class="splash-hero">
            <img
              :src="imagemSrc"
              alt="Ilustração de um detetive de sobretudo e chapéu fedora examinando um disquete dourado com lupa em uma mesa iluminada, com pasta bordô e mural de cortiça ao fundo"
              class="splash-hero__img"
            />
            <span class="splash-carimbo" aria-hidden="true">Dossiê · Caso 01</span>
          </div>

          <div class="splash-intro">
            <p class="splash-eyebrow">Briefing da investigação</p>
            <h2 id="splash-titulo" class="splash-titulo">{{ tituloCaso }}</h2>
            <p class="splash-historia">
              {{ resumoCaso }}
            </p>
          </div>
        </div>

        <div class="splash-corpo">
          <div class="splash-passos" aria-label="Como desvendar o caso">
            <div class="splash-passo">
              <span class="splash-passo__num" aria-hidden="true">1</span>
              <div>
                <h3>Consulte as provas</h3>
                <p>Abra a gaveta <strong>Tabelas</strong> para conhecer as colunas e amostras de <code>pessoa</code>, <code>acesso</code> e <code>compra</code>.</p>
              </div>
            </div>
            <div class="splash-passo">
              <span class="splash-passo__num" aria-hidden="true">2</span>
              <div>
                <h3>Investigue com SQL</h3>
                <p>Comece montando <strong>blocos coloridos</strong> e avance no seu ritmo até escrever consultas completas e usar o seu caderno.</p>
              </div>
            </div>
            <div class="splash-passo">
              <span class="splash-passo__num" aria-hidden="true">3</span>
              <div>
                <h3>Prove quem é o culpado</h3>
                <p>Ligue as pistas no mural e, no final, execute a consulta que identifica <strong>apenas o verdadeiro responsável</strong>.</p>
              </div>
            </div>
          </div>

          <footer class="splash-rodape">
            <p class="splash-nota">
              5 capítulos · 20 missões · errar nunca apaga o seu progresso. Feche quando estiver pronto.
            </p>
            <button
              ref="botaoIniciar"
              type="button"
              class="botao botao--primario splash-cta"
              @click="fechar"
            >
              Iniciar investigação
            </button>
          </footer>
        </div>
      </article>
    </div>
  </Transition>
  </Teleport>
</template>

<style scoped>
.splash-backdrop {
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(0.65rem, 2.2vw, 1.5rem);
  background: rgba(16, 10, 6, 0.78);
  backdrop-filter: blur(5px);
  pointer-events: auto;
  overflow-y: auto;
}

.splash-dossie {
  position: relative;
  width: min(960px, 100%);
  max-height: calc(100dvh - 1.5rem);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overscroll-behavior: contain;
  background: var(--cor-papel);
  color: var(--cor-texto);
  border: 2px solid var(--cor-borda);
  border-radius: 16px;
  box-shadow: 0 28px 60px rgba(0, 0, 0, 0.45);
}

.splash-fechar {
  position: absolute;
  top: clamp(0.55rem, 1.4vw, 0.8rem);
  right: clamp(0.55rem, 1.4vw, 0.85rem);
  z-index: 3;
  width: 34px;
  height: 34px;
  border-radius: 999px;
  border: 1.5px solid var(--cor-borda);
  background: var(--cor-papel-alt);
  color: var(--cor-texto);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease, transform 140ms ease;
}

.splash-fechar svg {
  width: 17px;
  height: 17px;
}

.splash-fechar:hover {
  background: var(--cor-destaque);
  border-color: var(--cor-destaque);
  color: #fff8f2;
  transform: scale(1.06);
}

.splash-fechar:focus-visible {
  outline: 3px solid var(--cor-destaque);
  outline-offset: 2px;
}

.splash-topo {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 1.25rem;
  align-items: center;
  padding: 1.15rem 1.25rem 0.9rem;
}

.splash-hero {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 12px;
  overflow: hidden;
  border: 2px solid var(--cor-borda);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.22);
  background: #241911;
}

.splash-hero__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  display: block;
}

.splash-carimbo {
  position: absolute;
  top: 0.65rem;
  left: 0.7rem;
  padding: 0.2rem 0.56rem;
  border: 2px solid #f5c97a;
  border-radius: 4px;
  background: rgba(147, 0, 11, 0.92);
  color: #fff8f2;
  font-family: 'Special Elite', serif;
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  transform: rotate(-2deg);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
}

.splash-intro {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  padding-right: 1.9rem;
}

.splash-eyebrow {
  margin: 0;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--cor-destaque);
}

.splash-titulo {
  margin: 0;
  font-family: 'Special Elite', serif;
  font-size: clamp(1.38rem, 2.5vw, 1.9rem);
  line-height: 1.18;
  color: var(--cor-texto);
}

.splash-historia {
  margin: 0.15rem 0 0;
  padding: 0.78rem 0.95rem;
  background: var(--cor-papel-alt);
  border-left: 4px solid var(--cor-destaque);
  border-radius: 0 10px 10px 0;
  font-size: clamp(0.92rem, 1.45vw, 0.98rem);
  line-height: 1.5;
  color: var(--cor-texto);
}

.splash-corpo {
  padding: 0 1.25rem 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.splash-passos {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.7rem;
}

.splash-passo {
  display: flex;
  gap: 0.6rem;
  align-items: flex-start;
  padding: 0.7rem 0.8rem;
  border: 1.5px solid var(--cor-borda);
  border-radius: 12px;
  background: var(--cor-papel-alt);
}

.splash-passo__num {
  flex: 0 0 26px;
  width: 26px;
  height: 26px;
  border-radius: 999px;
  background: var(--cor-destaque);
  color: #fff8f2;
  font-family: 'Special Elite', serif;
  font-size: 0.9rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-top: 0.06rem;
}

.splash-passo h3 {
  margin: 0 0 0.18rem;
  font-size: 0.93rem;
  color: var(--cor-texto);
}

.splash-passo p {
  margin: 0;
  font-size: 0.84rem;
  line-height: 1.38;
  color: var(--cor-texto-suave);
}

.splash-passo code {
  font-family: 'Spline Sans Mono', monospace;
  font-size: 0.79rem;
  background: var(--cor-papel);
  padding: 0.03rem 0.26rem;
  border-radius: 4px;
  border: 1px solid var(--cor-borda);
  color: var(--cor-texto);
}

.splash-rodape {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  padding-top: 0.65rem;
  border-top: 1.5px dashed var(--cor-borda);
}

.splash-nota {
  margin: 0;
  font-size: 0.86rem;
  color: var(--cor-texto-suave);
  flex: 1 1 240px;
}

.splash-cta {
  padding: 0.62rem 1.35rem;
  font-size: 0.98rem;
  font-weight: 700;
  letter-spacing: 0.01em;
}

.splash-fade-enter-active,
.splash-fade-leave-active {
  transition: opacity 220ms ease;
}

.splash-fade-enter-active .splash-dossie,
.splash-fade-leave-active .splash-dossie {
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease;
}

.splash-fade-enter-from,
.splash-fade-leave-to {
  opacity: 0;
}

.splash-fade-enter-from .splash-dossie,
.splash-fade-leave-to .splash-dossie {
  opacity: 0;
  transform: translateY(14px) scale(0.98);
}

/* Telas maiores: sem barra de rolagem vertical */
@media (min-width: 820px) and (min-height: 540px) {
  .splash-dossie {
    overflow: visible;
  }
}

/* Tablets em retrato e celulares */
@media (max-width: 819px) {
  .splash-backdrop {
    align-items: center;
    padding: 0.5rem;
  }

  .splash-dossie {
    width: min(600px, 100%);
    max-height: calc(100dvh - 1rem);
    border-radius: 14px;
  }

  .splash-fechar {
    top: 0.5rem;
    right: 0.5rem;
    width: 32px;
    height: 32px;
    background: rgba(24, 16, 10, 0.74);
    border-color: rgba(255, 248, 242, 0.68);
    color: #fff8f2;
  }

  .splash-fechar svg {
    width: 16px;
    height: 16px;
  }

  .splash-carimbo {
    top: 0.5rem;
    left: 0.5rem;
    padding: 0.16rem 0.48rem;
    font-size: 0.65rem;
  }

  .splash-topo {
    grid-template-columns: 1fr;
    gap: 0.65rem;
    padding: 0;
  }

  .splash-hero {
    border-radius: 12px 12px 0 0;
    border: 0;
    border-bottom: 3px solid var(--cor-destaque);
    box-shadow: none;
  }

  .splash-intro {
    padding: 0 0.9rem;
    gap: 0.32rem;
  }

  .splash-eyebrow {
    font-size: 0.7rem;
  }

  .splash-titulo {
    font-size: clamp(1.18rem, 4.8vw, 1.48rem);
    line-height: 1.15;
  }

  .splash-historia {
    margin-top: 0.12rem;
    padding: 0.56rem 0.74rem;
    font-size: 0.88rem;
    line-height: 1.42;
  }

  .splash-corpo {
    padding: 0.55rem 0.9rem 0;
    gap: 0.55rem;
  }

  .splash-passos {
    grid-template-columns: 1fr;
    gap: 0.42rem;
  }

  .splash-passo {
    padding: 0.5rem 0.65rem;
    gap: 0.5rem;
    border-radius: 10px;
  }

  .splash-passo__num {
    flex: 0 0 22px;
    width: 22px;
    height: 22px;
    font-size: 0.78rem;
    margin-top: 0.05rem;
  }

  .splash-passo h3 {
    margin: 0 0 0.1rem;
    font-size: 0.86rem;
  }

  .splash-passo p {
    font-size: 0.79rem;
    line-height: 1.32;
  }

  .splash-passo code {
    font-size: 0.74rem;
    padding: 0.02rem 0.22rem;
  }

  .splash-rodape {
    position: sticky;
    bottom: 0;
    margin: 0.1rem -0.9rem 0;
    padding: 0.6rem 0.9rem 0.78rem;
    background: var(--cor-papel);
    border-top: 1.5px dashed var(--cor-borda);
    flex-direction: column;
    align-items: stretch;
    gap: 0.45rem;
  }

  .splash-nota {
    text-align: center;
    font-size: 0.76rem;
    line-height: 1.28;
    flex: none;
  }

  .splash-cta {
    width: 100%;
    padding: 0.6rem 1rem;
    font-size: 0.94rem;
  }
}

/* Celulares bem estreitos ou curtos */
@media (max-width: 400px) {
  .splash-backdrop {
    padding: 0.38rem;
  }

  .splash-dossie {
    max-height: calc(100dvh - 0.76rem);
  }

  .splash-intro {
    padding: 0 0.72rem;
  }

  .splash-corpo {
    padding: 0.48rem 0.72rem 0;
  }

  .splash-rodape {
    margin: 0.1rem -0.72rem 0;
    padding: 0.52rem 0.72rem 0.68rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .splash-fade-enter-active,
  .splash-fade-leave-active,
  .splash-fade-enter-active .splash-dossie,
  .splash-fade-leave-active .splash-dossie,
  .splash-fechar {
    transition: none;
  }
}

:global(.movimento-reduzido) .splash-fade-enter-active,
:global(.movimento-reduzido) .splash-fade-leave-active,
:global(.movimento-reduzido) .splash-fade-enter-active .splash-dossie,
:global(.movimento-reduzido) .splash-fade-leave-active .splash-dossie,
:global(.movimento-reduzido) .splash-fechar {
  transition: none;
}
</style>
