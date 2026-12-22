# FRONTEND-SPEC — Portfólio Gustavo Biava

- **Responsável**: Gabigol (Desenvolvedor Front-End Senior)
- **Base validada**: `mock-reference/portfolio-prototype.html` e `mock-reference/spring-boot-3d/spring-boot-ascii-preview.html`
- **Data**: 2026-12-21

---

## 1. Stack & Configuração de Build
- **Framework**: Next.js (App Router) + TypeScript strict.
- **Estilização**: Tailwind CSS + CSS custom properties do design system.
- **Animações**: `framer-motion` + componentes pontuais de `libraries.dev` (`border-beam`, `metal-fx`, `distortion-waves`). (`img-fx` removido na v1 após freeze do renderer Chromium no static export — decisão Gustavo Biava 2026-12-22.)
- **3D / ASCII**: `three` + `GLTFLoader` (carregamento dinâmico client-side, zero SSR em WebGL).
- **Static Export (`next.config.*`)**:
  ```ts
  const nextConfig = {
    output: 'export',
    images: { unoptimized: true },
  };
  ```
- **Deploy**: GitHub Actions publicando `out/` no GitHub Pages (raiz, sem `basePath`).

---

## 2. Design System (Anti-Slop Baseline Aprovado)

### 2.1 Tokens de Cor (Dark Mode Exclusivo)
| Token | Hex | Uso |
| --- | --- | --- |
| `--bg` | `#09090B` | Fundo principal (`Hero`, `Stacks`, `Footer`, `/`) |
| `--bg-alt` | `#0D0D10` | Fundo alternado (`Experiência`, `Projetos`) |
| `--surface` | `#111114` | Cards, navbar pill, modais, botões |
| `--surface-hover` | `#18181B` | Hover de superfície e card central ativo |
| `--border` | `#27272A` | Bordas hairline `1px` |
| `--border-strong` | `#3F3F46` | Bordas de destaque / timeline |
| `--accent` | `#1d5eae` | Único acento de marca (ativo, hover, foco, `border-beam`) |
| `--accent-hover` | `#256ec7` | Hover de controles com acento |
| `--text` | `#F4F4F5` | Texto primário |
| `--text-secondary` | `#A1A1AA` | Subtítulos, descrições, links |
| `--text-muted` | `#71717A` | Datas, labels secundárias, footer |

### 2.2 Tipografia & Geometria
- **Fonte única na UI**: `Rethink Sans` via `next/font/google` (pesos `400, 500, 600, 700, 800`).
  - **Proibido** `JetBrains Mono` na UI. Monospace permitido apenas internamente no `ctx.font` do canvas 2D ASCII.
- **Tracking**: `-0.035em` no H1 do Hero, `-0.03em` em títulos de seção (`H2`), `-0.02em` em cargos/modais.
- **Números tabulares**: `font-variant-numeric: tabular-nums` em períodos, datas e ano no footer.
- **Raios travados**: `12px` (cards/modais), `8px` (botões/controles/tags), `9999px` (navbar pill, FAB, timeline dots).
- **Regras anti-slop obrigatórias**:
  - **Zero** gradientes decorativos, glows/halos neon, glassmorphism, status dots pulsantes, badges falsos ou emojis.
  - Efeitos `libraries.dev` aplicados com contenção estrita (apenas acento `#1d5eae` / superfícies sólidas).

---

## 3. Estrutura de Pastas & Dados Centralizados
```text
src/
  app/
    layout.tsx          # Fonte Rethink Sans + metadata base + favicon
    page.tsx            # Rota "/" — seleção de idioma PT / EN
    pt/page.tsx         # Portfólio PT-BR
    en/page.tsx         # Portfólio EN
  components/
    LanguageGate.tsx    # Tela "/" com border-beam + distortion-waves
    Navbar.tsx          # Pill fixa + IntersectionObserver
    ContactFab.tsx      # FAB responsivo + Modal/Popover 4 canais
    HeroSection.tsx     # Layout 2 colunas + HeroAsciiCanvas
    HeroAsciiCanvas.tsx # Engine Three.js + ASCII 2D (com modos futuros preservados)
    ExperienceSection.tsx
    StacksCarousel.tsx
    ProjectsCarousel.tsx
    ProjectDetailModal.tsx
    Footer.tsx
  data/
    i18n.ts             # Copy PT / EN (Hero, títulos, labels, metadata SEO/OG)
    experience.ts       # Experiências PT / EN (Procer)
    stacks.ts           # 8 stacks (slug, name, glbPath, stackImagePath)
    projects.ts         # Placeholders de projetos (título, resumo, descrição, tags, github, demo)
    contact.ts          # E-mail, WhatsApp, LinkedIn, GitHub
public/
  models/               # 8 arquivos .glb (spring-boot.glb, react.glb, ...)
  stacks/               # 8 renders 3D transparentes (.png/.webp 1024x1024)
```

---

## 4. Especificação dos Componentes-Chave

### 4.1 Tela de Seleção de Idioma (`/`)
- Viewport cheia (`100svh`), fundo `#09090B`.
- Linha sutil de carregamento inicial + 2 cards (`Português` / `English`) com `border-beam` em `#1d5eae` no hover.
- Mobile: cards empilhados verticalmente com área de toque confortável (`>= 48px`).
- Ao clicar: transição suave (`distortion-waves` ou fade fluido se `prefers-reduced-motion`) navegando para `/pt` ou `/en`.

### 4.2 Hero 3D ASCII (`HeroAsciiCanvas.tsx`)
- **Base técnica**: portar a engine validada de `mock-reference/spring-boot-3d/spring-boot-ascii-preview.html`:
  - `THREE.WebGLRenderer` (antialias, `SRGBColorSpace`, `ACESFilmicToneMapping`, exposure `1.15`, `dpr <= 2`).
  - Iluminação de estúdio otimizada p/ luminância ASCII: Key (`0xffffff`, `2.8`), Fill (`0x93c5fd`, `1.0`), Rim (`0xffffff`, `2.0`), Ambient (`0xffffff`, `0.25`).
  - `WebGLRenderTarget(cols, rows)` → `readRenderTargetPixels` → Canvas 2D com rampa de caracteres por luminância perceptual (`0.2126*R + 0.7152*G + 0.0722*B`).
  - Normalização automática de bounding box de cada `.glb` (`center` em `(0,0,0)`, escala p/ `2.1 / maxDim`).
- **Comportamento v1**:
  - **Paleta padrão**: `palette = 'model'` (**`Cor GLB`**).
  - **Rotação**: contínua 360° (`spinVelocity = 0.65 rad/s`), mouse tilt suave (`targetTiltX/Y`), clique/toque impulsiona rotação ou avança para próxima stack.
  - **Alternância automática**: cicla entre as **8 stacks** a cada **4–5s** com transição suave (pré-carregamento em cache das 8 `.glb` após primeiro render para evitar travamento).
  - **Acessibilidade & Fallback**:
    - `prefers-reduced-motion: reduce`: inicia pausado (sem rotação automática), mantendo modelo visível.
    - Sem suporte WebGL / erro de carregamento: exibe render 3D transparente estático (`public/stacks/<slug>-stack.png`) da stack atual.
- **Preservação obrigatória p/ Feature Futura**:
  - **NÃO remover** da engine `HeroAsciiCanvas.tsx`:
    - Suporte às 3 paletas via prop `palette?: 'model' | 'zinc' | 'accent'` (default `'model'`).
    - Suporte ao modo direto **`Mesh 3D`** via prop `renderMode?: 'ascii' | 'mesh'` (default `'ascii'`), reutilizando `meshCanvas` / `renderer.render(scene, camera)`.
    - Suporte a `paused?: boolean`.
  - Na v1, a UI pública do Hero **não exibe** botões de troca de paleta/mesh, mas a prop/API fica pronta e funcional para ativação futura.

### 4.3 Navbar & FAB de Contato
- **Navbar**: `position: fixed`, pill centralizada, 4 links (`Início`, `Experiência`, `Stacks`, `Projetos`). Zero toggle de idioma.
- **FAB Contato**:
  - Mobile (`< 768px`): alinhado à direita da navbar pill no mesmo container flex (`top-chrome` ou bottom bar), sem sobreposição.
  - Desktop (`>= 768px`): `position: fixed; right: 28px; bottom: 28px; width: 48px; height: 48px`, `metal-fx` discreto.
  - Modal/Popover: 4 canais (`Email` com cópia p/ clipboard, `WhatsApp`, `LinkedIn`, `GitHub`), fechamento por `Esc`, backdrop ou botão `X`.

### 4.4 Experiência (`#experiencia`)
- Timeline vertical com linha `2px` (`--border-strong`), marcador circular (preenchido `--accent` no cargo atual).
- Scroll reveal via Framer Motion (desabilitado sob `prefers-reduced-motion`).
- Todo conteúdo visível direto (cargo, empresa, período, resumo 2–3 linhas), sem accordion/modal.

### 4.5 Carrossel de Stacks (`#stacks`)
- 8 itens exatos na ordem configurável em `src/data/stacks.ts`: `React`, `Java`, `Spring Boot`, `JavaScript`, `PostgreSQL`, `NodeJS`, `Git`, `Docker`.
- Loop infinito, 3 visíveis no desktop (central destaque com borda `#1d5eae`, laterais `opacity: 0.58; scale(0.92)`), 1 visível no mobile.
- Navegação: botões `<` `>`, clique no card lateral, swipe/drag touch, setas do teclado quando focado.
- Renderização do ícone: `<img>` do render 3D transparente (`public/stacks/<slug>-stack.png`) + efeito 3D tilt suave no hover (CSS/Framer Motion).

### 4.6 Carrossel & Modal de Projetos (`#projetos`)
- Grid/carrossel: 4 cards desktop (`>= 960px`), 2 tablet (`>= 640px`), 1 mobile (`< 640px`), setas `<` `>` e swipe.
- Hover do card: `border-beam` discreto em `#1d5eae` + thumbnail `4/3` estática com transição CSS leve.
- Clique no card: abre `ProjectDetailModal` com banner estático + transição CSS leve, título, descrição completa, tags de stack, botão GitHub e botão Demo ao vivo (com foco gerenciado e `Esc` p/ fechar).

### 4.7 Footer & SEO
- 1 linha: `© 2026 Gustavo Biava` + `GitHub`, `LinkedIn`, `Email`. Sem link de idioma.
- `generateMetadata` / `metadata` dedicado em `/`, `/pt` e `/en` com `title`, `description`, `openGraph`, `alternates.languages` e `favicon`.
