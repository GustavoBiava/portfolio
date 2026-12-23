# FRONTEND-SPEC — Portfólio Gustavo Biava (v5.4)

- **Responsável**: Gabigol (Desenvolvedor Front-End Senior)
- **Versão**: 5.4 (Projetos Center-Stage Spotlight — 3 mobile / 5 desktop)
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
- **`HeroSection.tsx` (v5)**:
  - Altura **`min-h-[100svh]`**, container `max-w-7xl`.
  - **Fundo atmosférico reativo** (Canvas 2D leve + CSS `pointermove` / `touchmove`, zero WebGL extra):
    - Radial glow `#1d5eae` seguindo suavemente o cursor/toque (`--mx`, `--my` via `gsap.quickTo`).
    - **Substituir o grid fino** por **`HeroCodeCascade.tsx`** (Canvas 2D transparente sobre `#09090B`): **fluxo cai na vertical, mas cada elemento é uma linha real de código escrita na horizontal** (não palavras soltas e não 1 caractere por linha; ex.: `const api = await fetch('/stacks');`, `SELECT id FROM projects WHERE active = true;`, `@RestController`, `docker compose up -d`, `git checkout -b develop`, `useEffect(() => {}, []);`) em baixa opacidade (`#1d5eae`/zinc, zero Matrix neon); linhas/colunas próximas ao ponteiro **iluminam em `#1d5eae`**, **desaceleram e desviam suavemente**. Pausado offscreen (`IntersectionObserver`) e fixo/estático quando `prefers-reduced-motion: reduce`.
  - `H1` monumental (`clamp(3.5rem, 8vw, 7.5rem)`) + subtítulo expressivo + wrapper do ASCII maior à direita.
- **`HeroAsciiCanvas.tsx` (v5)**:
  - `<canvas>` **transparente** (`alpha: true`, sem `fillRect` opaco) flutuando diretamente na seção `#inicio` sobre o fundo atmosférico (zero fundo/caixa/borda, zero nome da stack e zero legenda `interactionHint`).
  - **Reação ao mouse nos glifos ASCII**: dentro do próprio `asciiCtx` (zero WebGL extra), rastrear posição do ponteiro em coordenadas do canvas (`pointermove` apenas não-touch/`pointerleave`); glifos dentro de um raio ao redor do cursor **brilham em `#1d5eae`**, sofrem **micro-dispersão / onda** radial e alternam caracteres (`jitter` suave), retornando suavemente ao estado normal ao afastar. Desativado em `prefers-reduced-motion: reduce`.
  - **Mobile / Touch (v5.2)**: palco usa **`touch-pan-y`** (nunca `touch-none`) e **ignora `touchmove`/tilt no toque** (`pointerType === 'touch'`), garantindo scroll vertical nativo 100% livre sem efeito indesejado ao arrastar; apenas **tap** mantém impulso + troca de stack. Desktop/mouse segue com tilt + wave + clique.
  - Manter `aria-label` descritivo e acessível, morph/transição suave de caracteres na troca das 8 stacks, rotação 360°, tilt no mouse, clique/tap avança, `IntersectionObserver` pausa offscreen e fallback PNG transparente.
  - Props futuras preservadas: `palette?: 'model' | 'zinc' | 'accent'`, `renderMode?: 'ascii' | 'mesh'`, `paused?: boolean`.

### 5.2 `LanguageGate.tsx` (`/`) — `DistortionWave` Dark Cinematográfico
- Viewport cheia (`100svh`), fundo `#09090B`.
- Loading inicial com `thinking-orbs` rápido.
- Título principal animado (`AnimatedHeading`).
- 2 cards (`Português` / `English`) com **`border-beam` contínuo** em `#1d5eae` + **parallax sutil de mouse** (`pointermove`, desativado em touch grosso/`prefers-reduced-motion`).
- **Ajuste de ritmo do `DistortionWave` (v4)**:
  - Manter **objeto `Palette` customizado escuro**: `colors`, `ahead` e `behind` em tons escuros `#09090B` / `#132d52` / `#1d5eae` (zero borda branca).
  - Manter `hairlineWhite: 0`, `hairlineOpacity: 0`, `rimStrength: 0.18`.
  - Ritmo cinematográfico suave (~**1.3–1.5s** total): `anticipation: 0.12`, `travel: 0.95`, `linger: 0.12`, `rimFade: 0.35`, `particleLife: 0.7`, `fallbackMs: 1800` (`160ms` em reduced motion).

### 5.3 `Navbar.tsx`
- Pill fixa centralizada, 4 links (`Início`, `Experiência`, `Stacks`, `Projetos`), zero toggle de idioma.
- **`border-beam` discreto** acompanhando o estado ativo.
- **Efeito magnético sutil** nos links/CTAs no hover (pausado em touch grosso/`prefers-reduced-motion`).

### 5.4 `ExperienceSection.tsx`
- Container `max-w-7xl`, glow de fundo reativo ao mouse, `AnimatedHeading` no título `H2` em escala editorial (`text-4xl sm:text-5xl lg:text-6xl`).
- Linha vertical da timeline animada com `GSAP ScrollTrigger` (`scaleY: 0 → 1`, `transformOrigin: 'top'`, `scrub: true`).
- Reveal escalonado dos cards (Procer) + **borda spotlight `#1d5eae` e tilt 3D sutil (`rotateX`/`rotateY` com spring)** + brilho interno seguindo o cursor.

### 5.5 `StacksCarousel.tsx` (v4 — Drag Contínuo + Proporção Protagonista + 3D A2) & `ProjectsCarousel.tsx`
- **Dados (`src/data/stacks.ts`)**: adicionar campo `level: 'intermediate' | 'advanced'` (e `proficiencyPct`, ex.: `intermediate = 65`, `advanced = 90` ou barra 4 segmentos `2/4`–`3/4`/`4/4` coerente):
  - `advanced`: `java`, `spring-boot`, `javascript`.
  - `intermediate`: `react`, `postgresql`, `nodejs`, `git`, `docker`.
- **`StacksCarousel.tsx` (sem cards, drag físico contínuo, proporção v4)**:
  - Seção enxuta (**`py-16 sm:py-20`**, `mt-8 py-4`), glow de fundo reativo ao mouse, `AnimatedHeading` no título `H2` editorial (`text-4xl sm:text-5xl lg:text-6xl`).
  - **Remover bordas/caixas de card**: esteira horizontal infinita com **offset contínuo em `Motion`/GPU** (`useMotionValue` + `useSpring`), interpolando posição X, `scale` e `opacity` ao vivo durante o arraste — **zero teleporte de slot (`slot-${offset}`)**.
  - **Fade lateral transparente (v5.1)**: remover as 2 `<div>` opacas `bg-gradient-to-r/l from-[#09090B]` que geram retângulo escuro sobre o glow azul; aplicar `mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent)` (e `-webkit-mask-image` equivalente) diretamente no `trackRef`.
  - **Momentum/inércia + snap elástico** ao soltar mouse/touch para o item mais próximo; setas `<` `>` **magnéticas**, clique no vizinho e `ArrowLeft`/`ArrowRight`. Loop contínuo sem fim.
  - **Tamanhos protagonistas**: item central **`h-60 w-60 sm:h-72 sm:w-72`**, vizinhos **`h-32 w-32 sm:h-40 sm:w-40` / `h-40 w-40 sm:h-48 sm:w-48`**; nome e barra proporcionais.
  - **Opção A2 + Rotação Interativa v5 (3D ao vivo no item central)**:
    - `ActiveStackModel3D.tsx` com **1 único contexto WebGL** (`THREE.WebGLRenderer({ alpha: true, antialias: true })`) que carrega e gira suavemente o `.glb` (`public/models/<slug>.glb`) **apenas do item central em foco** com **fade-in suave após assentamento** (evita engasgo durante arraste rápido). Pausa offscreen via `IntersectionObserver`, respeita `prefers-reduced-motion`, cache em memória e fallback PNG transparente se WebGL falhar.
    - **Separação de gesto por área e dispositivo (v5.2)**: no **desktop/mouse** (`pointerType !== 'touch'`), o hitbox do modelo central captura `pointerdown`/`pointermove`/`pointerup` (`stopPropagation`, `cursor-grab`/`cursor-grabbing`, zero borda/caixa/texto extra) para **girar o `.glb`**. No **mobile/touch** (`pointerType === 'touch'`), **não usar `touch-none`** e **bloquear drag/`setPointerCapture`**, mantendo auto-rotação normal e liberando **100%** o scroll vertical da página e o swipe horizontal do carrossel (zero gesto concorrente). Arrastar fora/nos vizinhos, setas `<` `>`, clique lateral e `ArrowLeft`/`ArrowRight` continuam trocando a stack na esteira.
    - **Física de rotação**: eixo **Y livre 360°**, eixo **X limitado em `±40°` (`±0.698 rad`)**, **inércia curta (friction suave)** ao soltar e **retomada automática da rotação suave após `~1.5s`** sem interação (`prefers-reduced-motion: reduce` sem auto-rotação).
    - Itens **vizinhos**: renders PNG 3D transparentes (`/stacks/<slug>-stack.png`), menores/mais opacos com tilt/parallax leve.
  - **Proficiência (Formato a)**:
    - Item central: nome + barra discreta `#1d5eae` + rótulo traduzido (`Intermediário` / `Avançado` em PT; `Intermediate` / `Advanced` em EN).
    - Itens vizinhos: barra mini discreta indicando o nível.
  - Leve parallax/skew reativo à velocidade do `Lenis` (`±2deg` clampado).
- **`ProjectsCarousel.tsx` (v5.4 — center-stage infinito igual Stacks)**:
  - Container `max-w-7xl` com **`mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent)`** (e `-webkit-mask-image` equivalente) no `trackRef` para bordas infinitas suaves (revertendo clip reto v5.3); glow de fundo reativo ao mouse, `AnimatedHeading` no título `H2` editorial (`text-4xl sm:text-5xl lg:text-6xl`), `skewY` clampado via `Lenis`.
  - **Alinhamento central com destaque (`wrapSignedOffset` + `left-1/2`)**: **1 card principal em destaque** no centro (`offset = 0`, `scale = 1`, `opacity = 1`, `zIndex` máximo); **5 visíveis no desktop** (`-2..+2`) e **3 visíveis no mobile** (`-1..+1`, laterais espiando); `scale`, `opacity`, `zIndex` e `filter` (`brightness`/`saturate`) decrescem progressivamente a partir do centro (`0` → `±1` → `±2`: desktop `opacity` `1 → 0.42 → 0.18`; mobile `1 → 0.38 → 0`; `brightness` `1 → 0.72 → 0.55`, `saturate` `1 → 0.65 → 0.45`) para manter o projeto principal claramente protagonista e os cards atrás mais discretos, mantendo proporção do card (`aspect-[4/3]` + título/seta).
  - **Drag físico contínuo igual Stacks**: `trackPos = useMotionValue(0)` + `animate(trackPos, target, spring + velocity)` direto em GPU (sem `useSpring`) — acompanhamento **`1:1` sem lag**, cancela inércia no `pointerDown`, **momentum real + snap elástico** ao soltar, loop infinito contínuo (`total = 7`) alternando o card principal ao arrastar; setas `<` `>` **magnéticas** e teclado (`ArrowLeft`/`ArrowRight`).
  - **Gesto click vs drag**: arrastar (`>= 6px`) **não** dispara clique nem abre modal; clique curto (`< 6px`) em **card lateral (`|offset| > 0.25`) centraliza** o card (`stepBy(Math.round(offset))`), e clique curto no **card central (`offset === 0`) abre `ProjectDetailModal`**.
  - **`BorderBeam` protagonista no card central em repouso** (pausado durante drag) + `ReactiveCard` (borda spotlight + tilt 3D spring + brilho interno, zero `img-fx`). `touch-pan-y` preservado no `trackRef` p/ scroll vertical nativo no mobile.
- **`ProjectDetailModal.tsx`**: transição **Motion spring** (`AnimatePresence`), banner estático (sem `img-fx`), fechamento via `Esc`, `X` e backdrop.

### 5.6 `ContactFab.tsx`
- `metal-fx` em destaque no botão (desktop canto inferior direito; mobile ao lado da navbar pill sem sobreposição) + **efeito magnético sutil**.
- `liquid-gooey` na abertura dos 4 canais se fluido no Chromium (ou fallback `Motion` spring limpo).

### 5.7 Efeitos Reativos Globais ao Mouse (v4)
- **Princípio**: zero WebGL extra; usar CSS custom properties / `Motion` spring / `gsap.quickTo` em compositor GPU (`transform`, `opacity`); **desativar automaticamente** em `pointer: coarse` (touch) e `prefers-reduced-motion: reduce`.
- **Componentes/hooks utilitários sugeridos**:
  - **Spotlight global (`CursorSpotlight.tsx` ou camada no layout)**: glow radial sutil `#1d5eae` (baixa opacidade) seguindo cursor no desktop (`pointer-events-none`, `fixed inset-0 z-0`).
  - **Card interativo (`ReactiveCard.tsx` / hook)**: borda spotlight radial `#1d5eae`, brilho interno e tilt 3D sutil (`rotateX`/`rotateY` com spring, máx. `±6deg`). Aplicado em `ExperienceSection` e `ProjectsCarousel`.
  - **Botão magnético (`MagneticButton.tsx` / wrapper)**: deslocamento suave em direção ao cursor no hover (máx. `±6–8px`). Aplicado em `Navbar`, setas de `Stacks`/`Projetos` e `ContactFab`.
  - **Parallax de mouse** nos cards de `/` (`LanguageGate`) + **glow de fundo reativo** em `HeroSection`, `ExperienceSection`, `StacksCarousel` e `ProjectsCarousel`.

### 5.7 Footer & SEO
- 1 linha: `© 2026 Gustavo Biava` + `GitHub`, `LinkedIn`, `Email`. Sem link de idioma.
- Metadados e OpenGraph bilíngues em `/`, `/pt` e `/en`.
