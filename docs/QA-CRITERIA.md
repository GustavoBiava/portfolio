# QA-CRITERIA — Plano de Verificação & Aceite (v3)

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
- [ ] `/` exibe loading com `thinking-orbs`, título animado e cards PT/EN com `border-beam` contínuo; clique dispara `distortion-waves` em **paleta escura customizada** (`hairlineWhite: 0`, `hairlineOpacity: 0`, **sem contornos brancos estranhos**) e navega em **~450–600ms** até `/pt` ou `/en`.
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
- [ ] **Hero (`#inicio`)**: `min-h-[100svh]`, container `max-w-7xl`, `H1` monumental (`clamp(3.5rem, 8vw, 7.5rem)`), glow radial `#1d5eae` + grid fino com máscara radial **reativos ao mouse/touch**.
- [ ] **Zero fundo/caixa/borda**, **zero nome da stack** e **zero legenda `interactionHint`** visíveis ao redor do ASCII.
- [ ] `<canvas>` transparente flutuando na seção com `aria-label` acessível.
- [ ] 8 `.glb` carregam sem erro; paleta padrão `Cor GLB`; rotação 360°, mouse tilt, clique p/ avançar e **morph/transição suave de caracteres** na troca automática.
- [ ] `IntersectionObserver` pausa animação offscreen e retoma ao voltar ao Hero.
- [ ] Props futuras (`palette: 'model' | 'zinc' | 'accent'`, `renderMode: 'ascii' | 'mesh'`, `paused`) preservadas em `HeroAsciiCanvas.tsx`.
- [ ] **Escala editorial**: `H2` maiores (`text-4xl sm:text-5xl lg:text-6xl`), container `max-w-7xl` nas seções.

---

## 6. Seções, Interações & Estabilidade Chromium
- [ ] **Navbar**: fixa, seção ativa destacada, `border-beam` discreto acompanhando estado ativo.
- [ ] **FAB de Contato**: `metal-fx` em destaque (+ `liquid-gooey` ou fallback `Motion` spring); abre 4 canais (E-mail + copiar, WhatsApp, LinkedIn, GitHub); fecha via `Esc`, `X` e backdrop.
- [ ] **Stacks (esteira infinita sem cards + 3D A2 + proficiência)**:
  - Zero bordas/caixas de card; drag mouse, swipe touch, setas `<` `>`, clique lateral e teclado (`ArrowLeft`/`ArrowRight`) em loop contínuo.
  - Item central exibe **modelo `.glb` girando ao vivo** (1 único contexto WebGL reutilizado, pausa offscreen, fallback PNG se WebGL falhar); vizinhos exibem PNG 3D transparentes.
  - Proficiência correta e traduzida (PT/EN): `Java`, `Spring Boot`, `JavaScript` = **`Avançado`** (`Advanced`); `React`, `PostgreSQL`, `NodeJS`, `Git`, `Docker` = **`Intermediário`** (`Intermediate`); barra `#1d5eae` no centro e barra mini nos vizinhos.
- [ ] **Projetos**: 4 desktop / 2 tablet / 1 mobile; cards generosos; `border-beam` protagonista no hover/foco; clique abre `ProjectDetailModal` (Motion spring, banner estático sem `img-fx`); fechamento via **`Esc`**, **`X`** e **backdrop** com **0 freeze, 0 erro console**.
- [ ] **Footer**: 1 linha (`© 2026 Gustavo Biava` + GitHub, LinkedIn, Email).

---

## 7. Responsividade & Acessibilidade
- [ ] Zero overflow horizontal (`scrollWidth <= innerWidth`) nos viewports disponíveis.
- [ ] Navegação por teclado (`Tab`, `Enter`, `Escape`, setas) com `focus-visible` em `#1d5eae`.
- [ ] `alt` e `aria-label` completos.
