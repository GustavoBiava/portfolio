# QA-CRITERIA — Plano de Verificação & Aceite (v5.4)

- **Responsável**: Leo Pereira (Quality Assurance Senior)
- **Documentos base**: `docs/PRD.md`, `docs/FRONTEND-SPEC.md`, `docs/3D-BRIEFING.md`
- **Data**: 2026-12-22

---

## 1. Build, Export & Rotas
- [ ] `npm run lint`, `npx tsc --noEmit` e `npm run build` concluem com exit 0 sem erros.
- [ ] Static Export gera `out/` válido para `/`, `/pt` e `/en`.
- [ ] Navegação direta para `/`, `/pt` e `/en` sem 404, erros de hidratação (`#418`) ou erros de console.
- [ ] Zero ocorrências de `img-fx` em `src/` e `package.json`.

---

## 2. Fluxo de Idiomas (`/`, `/pt`, `/en`)
- [ ] `/` exibe loading com `thinking-orbs`, título animado e cards PT/EN com `border-beam` contínuo + **parallax de mouse**; clique dispara `distortion-waves` em **paleta escura customizada** (`hairlineWhite: 0`, `hairlineOpacity: 0`, `rimStrength: 0.18`, **sem contornos brancos estranhos**) em ritmo cinematográfico (**~1.3–1.5s**, `fallbackMs: 1800ms`) até `/pt` ou `/en`.
- [ ] `document.documentElement.lang`: `pt-BR` em `/pt`, `en` em `/en`; copy e `aria-label` coerentes.
- [ ] Navbar e Footer **sem** toggle/link de idioma.

---

## 3. Identidade Visual (Anti-Slop + `libraries.dev`)
- [ ] Dark mode exclusivo: `#09090B` / `#0D0D10`, superfícies `#111114` / `#18181B`, acento `#1d5eae`.
- [ ] Fonte única na UI: `Rethink Sans` (zero `JetBrains Mono`).
- [ ] Zero neon rainbow, glassmorphism cliché, emojis ou status dots pulsantes.
- [ ] Pacotes `libraries.dev` em destaque sem freeze (`border-beam`, `metal-fx`, `distortion-waves`, mais `thinking-orbs`/`liquid-gooey` se estáveis).

---

## 4. Motion (`Lenis` + `GSAP ScrollTrigger` + `Motion`)
- [ ] `Lenis` ativo e sincronizado com `ScrollTrigger` sem jitter ou travamento de scroll.
- [ ] **Títulos principais** (`H1` Hero, título `/`, `H2` das seções) apresentam animação tipográfica (mask/split reveal).
- [ ] **Experiência**: linha vertical da timeline desenha progressivamente no scroll (`scrub`) + reveal escalonado dos cards.
- [ ] **Stacks & Projetos**: parallax/skew sutil reativo à velocidade do scroll (sem quebrar layout ou causar overflow).
- [ ] **Sem `pin` longo** travando a navegação vertical.
- [ ] `prefers-reduced-motion: reduce`: desativa smooth scroll forçado, parallax, rotações automáticas e reveals longos sem esconder conteúdo.

---

## 5. Hero Reativo, Escala Editorial & 3D ASCII Flutuante
- [ ] **Hero (`#inicio` v5.1)**: `min-h-[100svh]`, container `max-w-7xl`, `H1` monumental (`clamp(3.5rem, 8vw, 7.5rem)`), glow radial `#1d5eae` reativo + **`HeroCodeCascade` (Canvas 2D leve, zero WebGL extra)** substituindo o grid fino — **fluxo cai verticalmente com linhas reais de código escritas na horizontal** (zero palavras soltas, zero texto vertical 1 char/linha) em baixa opacidade, iluminando em `#1d5eae` / desacelerando / desviando perto do mouse/touch (pausa offscreen e em `prefers-reduced-motion`). Zero overflow horizontal.
- [ ] **Zero fundo/caixa/borda**, **zero nome da stack** e **zero legenda `interactionHint`** visíveis ao redor do ASCII.
- [ ] `<canvas>` transparente flutuando na seção com `aria-label` acessível.
- [ ] 8 `.glb` carregam sem erro; paleta padrão `Cor GLB`; rotação 360°, mouse tilt, clique p/ avançar e **morph/transição suave de caracteres** na troca automática.
- [ ] **ASCII reativo ao mouse (v5)**: dentro de `asciiCtx` (zero WebGL extra), glifos próximos ao cursor (mouse/não-touch) brilham em `#1d5eae`, sofrem micro-dispersão/onda e `jitter` suave, voltando ao normal ao afastar.
- [ ] **Hero ASCII mobile/touch (v5.2)**: palco com `touch-pan-y` (sem `touch-none`); em touch (`hasTouch: true` / `pointerType === 'touch'`), arrastar verticalmente sobre o ASCII **faz scroll vertical nativo da página sem travar** e **não dispara tilt/wave**; *tap* segue dando impulso/trocando stack. Desktop segue com tilt + wave + clique.
- [ ] `IntersectionObserver` pausa animação offscreen e retoma ao voltar ao Hero.
- [ ] Props futuras (`palette: 'model' | 'zinc' | 'accent'`, `renderMode: 'ascii' | 'mesh'`, `paused`) preservadas em `HeroAsciiCanvas.tsx`.
- [ ] **Escala editorial**: `H2` maiores (`text-4xl sm:text-5xl lg:text-6xl`), container `max-w-7xl` nas seções.

---

## 6. Seções, Interações & Estabilidade Chromium
- [ ] **Navbar**: fixa, seção ativa destacada, `border-beam` discreto acompanhando estado ativo.
- [ ] **FAB de Contato**: `metal-fx` em destaque (+ `liquid-gooey` ou fallback `Motion` spring); abre 4 canais (E-mail + copiar, WhatsApp, LinkedIn, GitHub); fecha via `Esc`, `X` e backdrop.
- [ ] **Stacks (drag físico contínuo + proporção v4 + 3D A2 + proficiência)**:
  - Seção enxuta (`py-16 sm:py-20`, `mt-8 py-4`); tecnologias protagonistas maiores (centro `h-60 w-60 sm:h-72 sm:w-72`; vizinhos `h-32–h-48`).
  - Zero bordas/caixas de card; **zero `<div>` de máscara escura `from-[#09090B]` / retângulo escuro nas laterais** (fade transparente via `mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent)` no `trackRef` deixando o glow do fundo atravessar limpo); **offset contínuo em GPU (`useMotionValue` + `useSpring`)** com interpolação ao vivo de X, `scale` e `opacity`, **momentum/inércia + snap elástico** ao soltar (zero teleporte de slot).
  - Mouse drag, swipe touch, setas `<` `>` magnéticas, clique lateral e teclado (`ArrowLeft`/`ArrowRight`) em loop contínuo.
  - Item central exibe **modelo `.glb` girando ao vivo** (1 único contexto WebGL reutilizado, fade-in suave após assentamento, pausa offscreen, fallback PNG se WebGL falhar) e **rotação interativa apenas no desktop/mouse (v5.2)**: arrastar com mouse **no hitbox central** (`cursor-grab`/`cursor-grabbing`, sem borda/texto extra) gira em **Y livre 360° + X clampado `±40°`**, com **inércia curta ao soltar** e retomada da auto-rotação após **`~1.5s`** ocioso. No **mobile/touch** (`hasTouch: true` / `pointerType === 'touch'`), **zero `touch-none`**, drag/`setPointerCapture` bloqueados no modelo central → **scroll vertical nativo** e **swipe horizontal do carrossel** 100% livres sobre o modelo (auto-rotação normal preservada). Arrastar fora/nos vizinhos continua arrastando a esteira. Vizinhos exibem PNG 3D transparentes.
  - Proficiência correta e traduzida (PT/EN): `Java`, `Spring Boot`, `JavaScript` = **`Avançado`** (`Advanced`); `React`, `PostgreSQL`, `NodeJS`, `Git`, `Docker` = **`Intermediário`** (`Intermediate`); barra `#1d5eae` no centro e barra mini nos vizinhos.
- [ ] **Efeitos reativos ao mouse (v4)**:
  - Zero WebGL extra; desativados em touch grosso/`prefers-reduced-motion: reduce`.
  - Spotlight global sutil `#1d5eae` seguindo cursor no desktop.
  - Borda spotlight + brilho interno + tilt 3D sutil (`rotateX`/`rotateY` com spring) nos cards de `Experiência` e `Projetos`.
  - Botões magnéticos em `Navbar`, setas de `Stacks`/`Projetos` e `ContactFab`.
  - Parallax de mouse nos cards de `/` (`LanguageGate`) + glow de fundo reativo em `HeroSection`, `ExperienceSection`, `StacksCarousel` e `ProjectsCarousel`.
- [ ] **Projetos (v5.4 — center-stage spotlight igual Stacks)**: **5 visíveis no desktop (`-2..+2`) / 3 visíveis no mobile (`-1..+1`, laterais espiando)** com **1 card principal em destaque** no centro (`left-1/2` + `wrapSignedOffset`, `scale`/`opacity`/`zIndex`/`filter` progressivos: desktop `opacity` `1 → 0.42 → 0.18`, mobile `1 → 0.38 → 0`, laterais com menor `brightness`/`saturate` p/ destaque claro do central); **`mask-image` gradiente lateral** transparente no `trackRef` (zero `<div>` opaco); **esteira infinita física igual Stacks (`useMotionValue` + `animate()` spring com `velocity`, sem `useSpring`)** acompanhando ponteiro **`1:1` sem lag**, cancelando inércia no `pointerDown`, com **momentum real + snap elástico** ao soltar alternando o card principal (`total = 7`); setas `<` `>` magnéticas e teclado (`ArrowLeft`/`ArrowRight`); **arrastar (`>= 6px`) NÃO abre modal**; clique curto (`< 6px`) em **card lateral (`|offset| > 0.25`) centraliza** o card e clique curto no **card central abre `ProjectDetailModal`** (Motion spring, banner estático sem `img-fx`); **`BorderBeam` ativo no card central em repouso** (pausado durante drag) + `ReactiveCard`; `touch-pan-y` preservado p/ scroll vertical nativo mobile; fechamento do modal via **`Esc`**, **`X`** e **backdrop** com **0 freeze, 0 erro console**.
- [ ] **Footer**: 1 linha (`© 2026 Gustavo Biava` + GitHub, LinkedIn, Email).

---

## 7. Responsividade & Acessibilidade
- [ ] Zero overflow horizontal (`scrollWidth <= innerWidth`) nos viewports disponíveis.
- [ ] Navegação por teclado (`Tab`, `Enter`, `Escape`, setas) com `focus-visible` em `#1d5eae`.
- [ ] `alt` e `aria-label` completos.
