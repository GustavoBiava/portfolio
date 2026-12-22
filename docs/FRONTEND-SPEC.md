# FRONTEND-SPEC — Portfólio Gustavo Biava (v3)

- **Responsável**: Gabigol (Desenvolvedor Front-End Senior)
- **Versão**: 3.0 (Escala Editorial, Hero Reativo, Stacks Infinita + 3D A2, `DistortionWave` Dark Rápido)
- **Data**: 2026-12-22

---

## 1. Stack & Configuração de Build
- **Framework**: Next.js (App Router) + TypeScript strict.
- **Estilização**: Tailwind CSS + CSS custom properties do design system.
- **Animações (divisão estrita de responsabilidade — zero conflito DOM/RAF)**:
  1. **`lenis`**: smooth scroll global (inércia + velocity). Sincronizado com GSAP via `lenis.on('scroll', ScrollTrigger.update)` e `gsap.ticker.add((time) => lenis.raf(time * 1000))` + `gsap.ticker.lagSmoothing(0)`.
  2. **`gsap` + `ScrollTrigger`**: timelines de entrada, reveal tipográfico (mask/split) nos **títulos principais (`H1`, título `/`, `H2` de seções)**, parallax leve do Hero ASCII, linha vertical da timeline de Experiência com `scrub`, parallax/skew leve em Stacks e Projetos baseado na velocidade do `Lenis`. **Sem `pin` longo** travando rolagem.
  3. **`framer-motion` (`Motion`, já instalado)**: microinterações e UI springs (hover/tap, carrosséis, modais, layout).
- **Pacotes `libraries.dev`**:
  - **Ativos obrigatórios**: `border-beam`, `metal-fx`, `distortion-waves`.
  - **Novos candidatos v2**: `thinking-orbs` (loading inicial em `/`) e `liquid-gooey` (abertura dos 4 canais no FAB de contato).
    - **Regra de segurança**: testar build estático + runtime no Chromium; se pacote não existir no npm ou causar freeze/timeout, fazer fallback limpo em CSS/`Motion` e reportar evidência objetiva.
  - **Proibido**: `img-fx` (removido por freeze do renderer Chromium na v1).
- **3D / ASCII**: `three` + `GLTFLoader` (client-side, zero SSR em WebGL).
- **Static Export (`next.config.*`)**: `output: 'export'`, `images: { unoptimized: true }`.

---

## 2. Design System (Anti-Slop + `libraries.dev` Protagonista)

### 2.1 Tokens de Cor (Dark Mode Exclusivo)
| Token | Hex | Uso |
| --- | --- | --- |
| `--bg` | `#09090B` | Fundo principal (`Hero`, `Stacks`, `Footer`, `/`) |
| `--bg-alt` | `#0D0D10` | Fundo alternado (`Experiência`, `Projetos`) |
| `--surface` | `#111114` | Cards, navbar pill, modais, botões |
| `--surface-hover` | `#18181B` | Hover de superfície e card central ativo |
| `--border` | `#27272A` | Bordas hairline `1px` |
| `--border-strong` | `#3F3F46` | Bordas de destaque / timeline |
| `--accent` | `#1d5eae` | Único acento de marca (ativo, hover, foco, `border-beam`, efeitos `libraries.dev`) |
| `--accent-hover` | `#256ec7` | Hover de controles com acento |
| `--text` | `#F4F4F5` | Texto primário |
| `--text-secondary` | `#A1A1AA` | Subtítulos, descrições, links |
| `--text-muted` | `#71717A` | Datas, labels secundárias, footer |

### 2.2 Tipografia, Geometria & Regras Anti-Slop
- **Fonte única na UI**: `Rethink Sans` via `next/font/google` (`400, 500, 600, 700, 800`). Proibido `JetBrains Mono` na UI (monospace apenas no `ctx.font` do canvas 2D ASCII).
- **Tracking & Escala Editorial (v3)**:
  - Container padrão de seção: **`max-w-7xl`** (em vez de `max-w-6xl`), com padding/gap generosos.
  - Hero `H1`: monumental (`clamp(3.5rem, 8vw, 7.5rem)`), `tracking-[-0.04em]`, `leading-[0.95]`.
  - Seções `H2`: `text-4xl sm:text-5xl lg:text-6xl`, `tracking-[-0.03em]`.
  - Cargos/modais: `tracking-[-0.02em]`.
- **Números tabulares**: `tabular-nums` em datas, períodos e ano do footer.
- **Raios**: `12px` (cards/modais), `8px` (botões/controles/tags), `9999px` (navbar pill, FAB, timeline dots).
- **Anti-slop obrigatório**: **zero** neon rainbow, glassmorphism cliché, badges falsos, status dots pulsantes ou emojis. Efeitos `libraries.dev` protagonizam a interface mantendo sobriedade (`#09090B` + `#1d5eae`).

---

## 3. Mapa `libraries.dev` por Superfície (Orçamento Seguro de GPU/WebGL)
| Superfície | Pacote / Animação | Comportamento |
| --- | --- | --- |
| `/` (`LanguageGate`) | `thinking-orbs` + `border-beam` + `distortion-waves` + GSAP text reveal | `thinking-orbs` no loading inicial; `border-beam` contínuo nos cards PT/EN; título animado; `distortion-waves` na transição p/ `/pt` ou `/en`. |
| Navbar pill | `border-beam` | `border-beam` discreto acompanhando o estado ativo da navegação. |
| Hero (`#inicio`) | GSAP mask/split + `HeroAsciiCanvas` transparente + parallax | Reveal tipográfico por linha no H1/subtítulo; ASCII 3D flutuante sem fundo/caixa/legendas, parallax leve no scroll. |
| Experiência (`#experiencia`) | GSAP `ScrollTrigger` (`scrub`) + text reveal | Título `H2` animado (mask/split); linha vertical da timeline desenhando no scroll; reveal escalonado dos cards. |
| Stacks (`#stacks`) | GSAP text reveal + `Lenis` velocity skew/parallax + `Motion` spring | Título `H2` animado; parallax/skew sutil pela velocidade do scroll; tilt hover spring nos cards 3D. |
| Projetos (`#projetos`) | `border-beam` protagonista + GSAP text reveal + `Lenis` skew + `Motion` modal spring | Título `H2` animado; `border-beam` em destaque no hover/foco dos cards (sem `img-fx`); modal com transição `Motion` spring. |
| FAB de Contato | `metal-fx` + `liquid-gooey` (fallback `Motion` spring) | `metal-fx` em destaque no botão; abertura fluida dos 4 canais. |

- **Regra crítica de performance**: pausar `HeroAsciiCanvas` via `IntersectionObserver` quando fora da viewport; nunca empilhar múltiplas instâncias WebGL pesadas simultâneas que congelem o Chromium.

---

## 4. Arquitetura de Motion (`SmoothScrollProvider.tsx` + utilitários)
- Criar `src/components/SmoothScrollProvider.tsx` (`'use client'`):
  - Inicializa `Lenis` apenas quando `prefers-reduced-motion: no-preference`.
  - Registra `ScrollTrigger` (`gsap.registerPlugin(ScrollTrigger)`).
  - Sincroniza `lenis.on('scroll', ScrollTrigger.update)` e `gsap.ticker`.
  - Expõe contexto leve (ou callback de velocity) para parallax/skew em `Stacks` e `Projetos`.
  - Cleanup completo no unmount (`lenis.destroy()`, `gsap.ticker.remove(...)`, `ScrollTrigger.getAll().forEach(t => t.kill())`).
- Criar componente/hook reutilizável de reveal tipográfico (ex.: `src/components/AnimatedHeading.tsx`):
  - Wrap por linha/palavra com `overflow: hidden` + GSAP `fromTo` (`yPercent: 100 → 0`, `opacity: 0 → 1`, ease `power4.out`).
  - Respeita `prefers-reduced-motion: reduce` (exibe texto imediato, sem animação bloqueante).
  - Suporta `as="h1" | "h2" | "p"` e `triggerOnMount` (para Hero e `/`) ou `ScrollTrigger` (para seções).

---

## 5. Especificação Atualizada de Componentes-Chave

### 5.1 Hero 3D ASCII Flutuante (`HeroAsciiCanvas.tsx`) & `HeroSection.tsx`
- **`HeroSection.tsx` (v3)**:
  - Altura **`min-h-[100svh]`**, container `max-w-7xl`.
  - **Fundo atmosférico reativo** (CSS + `pointermove` / `touchmove`, zero WebGL extra):
    - Radial glow `#1d5eae` seguindo suavemente o cursor/toque (ex.: CSS vars `--mx`, `--my` com lerp leve / `gsap.quickTo`).
    - Grid/dot-pattern fino com `mask-image: radial-gradient(...)` que acompanha/reage ao ponteiro sobre `#09090B`.
    - Respeita `prefers-reduced-motion: reduce` (glow fixo atrás do ASCII, sem tracking contínuo).
  - `H1` monumental (`clamp(3.5rem, 8vw, 7.5rem)`) + subtítulo expressivo + wrapper do ASCII maior à direita.
- **`HeroAsciiCanvas.tsx`**:
  - `<canvas>` **transparente** (`alpha: true`, sem `fillRect` opaco) flutuando diretamente na seção `#inicio` sobre o fundo atmosférico (zero fundo/caixa/borda, zero nome da stack e zero legenda `interactionHint`).
  - Manter `aria-label` descritivo e acessível, morph/transição suave de caracteres na troca das 8 stacks, rotação 360°, tilt no mouse, clique/toque avança, `IntersectionObserver` pausa offscreen e fallback PNG transparente.
  - Props futuras preservadas: `palette?: 'model' | 'zinc' | 'accent'`, `renderMode?: 'ascii' | 'mesh'`, `paused?: boolean`.

### 5.2 `LanguageGate.tsx` (`/`) — `DistortionWave` Dark Rápido
- Viewport cheia (`100svh`), fundo `#09090B`.
- Loading inicial com `thinking-orbs` rápido.
- Título principal animado (`AnimatedHeading`).
- 2 cards (`Português` / `English`) com **`border-beam` contínuo** em `#1d5eae`.
- **Correção obrigatória do `DistortionWave` (v3)**:
  - Remover `palette="#1d5eae"` (que gera `singlePalette` com `ahead` claro/branco).
  - Passar **objeto `Palette` customizado escuro**: `colors`, `ahead` e `behind` em tons escuros `#09090B` / `#132d52` / `#1d5eae` (zero borda branca).
  - Passar **`waveStyle`**: `hairlineWhite: 0`, `hairlineOpacity: 0`, `rimStrength` reduzido (ex.: `0.15`–`0.25`) e tempos curtos (`anticipation`, `travel`, `launchGap`, `linger`, `rimFade`) visando **~450–550ms** total; `fallbackTimer` reduzido para **`600ms`** (`160ms` em reduced motion).

### 5.3 `Navbar.tsx`
- Pill fixa centralizada, 4 links (`Início`, `Experiência`, `Stacks`, `Projetos`), zero toggle de idioma.
- **`border-beam` discreto** acompanhando o estado ativo.

### 5.4 `ExperienceSection.tsx`
- Container `max-w-7xl`, `AnimatedHeading` no título `H2` em escala editorial (`text-4xl sm:text-5xl lg:text-6xl`).
- Linha vertical da timeline animada com `GSAP ScrollTrigger` (`scaleY: 0 → 1`, `transformOrigin: 'top'`, `scrub: true`).
- Reveal escalonado dos cards (Procer).

### 5.5 `StacksCarousel.tsx` (v3 — Esteira Infinita sem Cards + Modelo 3D Girando A2) & `ProjectsCarousel.tsx`
- **Dados (`src/data/stacks.ts`)**: adicionar campo `level: 'intermediate' | 'advanced'` (e `proficiencyPct`, ex.: `intermediate = 65`, `advanced = 90` ou barra 4 segmentos `2/4`–`3/4`/`4/4` coerente):
  - `advanced`: `java`, `spring-boot`, `javascript`.
  - `intermediate`: `react`, `postgresql`, `nodejs`, `git`, `docker`.
- **`StacksCarousel.tsx` (sem cards)**:
  - `AnimatedHeading` no título `H2` editorial (`text-4xl sm:text-5xl lg:text-6xl`).
  - **Remover bordas/caixas de card**: esteira horizontal infinita draggable (mouse drag + touch swipe + setas `<` `>` + clique no item vizinho + `ArrowLeft`/`ArrowRight`), looping contínuo suave.
  - **Opção A2 (3D ao vivo no item central)**:
    - Criar/integrar componente `ActiveStackModel3D.tsx` com **1 único contexto WebGL** (`THREE.WebGLRenderer({ alpha: true, antialias: true })`) que carrega e gira suavemente o `.glb` (`public/models/<slug>.glb`) **apenas do item central em foco** (pausa quando offscreen via `IntersectionObserver`, respeita `prefers-reduced-motion`, cache de modelos carregados e fallback PNG transparente se WebGL falhar).
    - Itens **vizinhos**: renders PNG 3D transparentes (`/stacks/<slug>-stack.png`), menores/mais opacos com tilt/parallax leve.
  - **Proficiência (Formato a)**:
    - Item central: nome + barra discreta `#1d5eae` + rótulo traduzido (`Intermediário` / `Avançado` em PT; `Intermediate` / `Advanced` em EN).
    - Itens vizinhos: barra mini discreta indicando o nível.
  - Leve parallax/skew reativo à velocidade do `Lenis` (`±2deg` clampado).
- **`ProjectsCarousel.tsx`**:
  - Container `max-w-7xl`, `AnimatedHeading` no título `H2` editorial (`text-4xl sm:text-5xl lg:text-6xl`), cards mais generosos, `skewY` clampado via `Lenis`, **`border-beam` protagonista** no hover/foco (zero `img-fx`).
- **`ProjectDetailModal.tsx`**: transição **Motion spring** (`AnimatePresence`), banner estático (sem `img-fx`), fechamento via `Esc`, `X` e backdrop.

### 5.6 `ContactFab.tsx`
- `metal-fx` em destaque no botão (desktop canto inferior direito; mobile ao lado da navbar pill sem sobreposição).
- `liquid-gooey` na abertura dos 4 canais se fluido no Chromium (ou fallback `Motion` spring limpo).

### 5.7 Footer & SEO
- 1 linha: `© 2026 Gustavo Biava` + `GitHub`, `LinkedIn`, `Email`. Sem link de idioma.
- Metadados e OpenGraph bilíngues em `/`, `/pt` e `/en`.
