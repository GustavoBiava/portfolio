# PRD — Portfólio Gustavo Biava

- **Versão**: 5.1 (Consolidado — Stacks `mask-image`, Hero Cascata Linhas Horizontais, Projetos Drag Físico)
- **Data**: 2026-12-22
- **Owner**: Gustavo Biava
- **PM**: Arrascaeta
- **Time de execução**: Gabigol (Front-End), Danilo (Modelagem 3D), Leo Pereira (QA)

---

## 1. Objetivo do Produto
Construir o portfólio pessoal bilíngue (PT/EN) de **Gustavo Biava — Desenvolvedor Fullstack**, combinando identidade visual sóbria (dark mode exclusivo `#09090B` + acento único `#1d5eae`, estética anti-slop), linguagem visual protagonista baseada em **`libraries.dev`**, coreografia de animações de **alto impacto controlado a 60fps** (`Lenis` + `GSAP ScrollTrigger` + `Motion`) e modelos 3D autorais renderizados em **ASCII 3D flutuante sem fundo** no Hero e **renders 3D transparentes** no carrossel de Stacks.

---

## 2. Público-Alvo & Metas
- **Recrutadores / Tech Leads**: leitura imediata e fluida (sem `pin` longo travando rolagem) de cargo, experiência real (Procer), stack principal e projetos com links diretos e contato em 1 clique.
- **Pares técnicos**: demonstração prática de craft de front-end (coreografia GSAP/Lenis sincronizada, componentes `libraries.dev` sem freeze WebGL, ASCII 3D flutuante transparente, acessibilidade, `prefers-reduced-motion`, código estático limpo).

---

## 3. Escopo Funcional (v4)

### 3.1 Rotas & Idiomas
| Rota | Função | Regras |
| --- | --- | --- |
| `/` | Seleção de idioma | Tela cheia minimalista dark (`#09090B`) com `thinking-orbs` no loading inicial, título principal animado (mask/split) e 2 cards (`Português` / `English`) com `border-beam` contínuo (`#1d5eae`) + **parallax de mouse**. Ao escolher, transição suave e cinematográfica (**~1.3–1.5s**, fallback `1800ms`) com `distortion-waves` em **paleta escura customizada** (sem contornos brancos) para `/pt` ou `/en`. |
| `/pt` | Portfólio completo (Português) | Conteúdo principal em `pt-BR`. |
| `/en` | Portfólio completo (Inglês) | Conteúdo completo traduzido em `en`. |

- **Regra de navegação de idioma**: **zero** toggle de idioma na navbar e **zero** link de idioma no footer. Retorno à escolha ocorre acessando `/` diretamente.

### 3.2 Navegação, Motion & Contato Global
- **Efeitos reativos globais ao mouse (zero WebGL extra, pausados em touch grosso/`prefers-reduced-motion`)**:
  - **Spotlight global sutil** em `#1d5eae` seguindo o cursor no desktop + borda spotlight nos cards (`Experiência` e `Projetos`).
  - **Tilt 3D sutil** (`rotateX`/`rotateY` com spring) + brilho interno nos cards de `Projetos` e `Experiência`.
  - **Botões magnéticos** (`Navbar` links/CTAs, setas de `Stacks`/`Projetos` e `ContactFab`).
  - **Parallax de mouse** nos cards de `/` (`LanguageGate`) + glow de fundo reativo nas seções (`Hero`, `Experiência`, `Stacks`, `Projetos`).
- **Smooth scroll global (`Lenis`)**: inércia + velocidade sincronizadas com `GSAP ScrollTrigger` (`lenis.on('scroll', ScrollTrigger.update)`).
- **Navbar pill flutuante fixa**: links `Início`, `Experiência`, `Stacks`, `Projetos` (e equivalentes EN) com indicador de seção ativa por scroll (`IntersectionObserver`) e `border-beam` discreto acompanhando o estado ativo.
- **FAB de Contato**:
  - **Desktop (`>= 768px`)**: fixo no canto inferior direito (`right: 28px; bottom: 28px`).
  - **Mobile (`< 768px`)**: fixo à direita da barra pill (sem colidir com ela).
  - **Visual & Ação**: `metal-fx` em destaque + `liquid-gooey` (se estável/fluido no Chromium; caso contrário fallback spring em `Motion`). Abre modal/popover com 4 canais — **E-mail** (com botão copiar + feedback visual), **WhatsApp**, **LinkedIn** e **GitHub**. Dados centralizados em `src/data/` (placeholders prontos para troca).

### 3.3 Seções da Página (`/pt` e `/en`)
1. **Hero (`#inicio`)**
   - Full viewport (`min-h-[100svh]`), container amplo (`max-w-7xl`).
   - **Fundo atmosférico reativo (v5.1)**: radial glow `#1d5eae` + **linhas de código em cascata (Canvas 2D leve, zero WebGL extra)** substituindo o grid fino — **fluxo cai na vertical, com linhas de código completas escritas na horizontal** (não palavras soltas nem 1 char por linha; ex.: `const api = await fetch('/stacks');`, `SELECT id FROM projects WHERE active = true;`, `@RestController`, `docker compose up -d`, `git checkout -b develop`) em baixa opacidade (`#1d5eae`/zinc); linhas/grupos próximos ao cursor/touch iluminam em `#1d5eae`, desaceleram e desviam suavemente (pausa offscreen e em `prefers-reduced-motion: reduce`).
   - Coluna texto: saudação (`Olá mundo! Eu sou`), título monumental (`Gustavo Biava`, `clamp(3.5rem, 8vw, 7.5rem)`), subtítulo (`Desenvolvedor Fullstack`) com **reveal tipográfico por linha (mask/split)** via GSAP.
   - Coluna visual: **3D ASCII flutuante** (`canvas` transparente **sem fundo, sem borda/caixa, sem nome da stack e sem legenda `interactionHint`**) com `aria-label` acessível e parallax leve ao rolar.
   - **Paleta padrão**: **`Cor GLB`** (cores amostradas diretamente dos materiais PBR de cada `.glb`).
   - **Comportamento**: rotação contínua 360°, mouse tilt suave, clique/toque avança stack, troca automática a cada ~4–5s com **transição suave/morph de caracteres**. **Reação ao mouse no ASCII (v5)**: dentro do próprio canvas 2D, glifos próximos ao cursor **brilham em `#1d5eae`**, sofrem **micro-dispersão / onda** e alternam caracteres (`jitter` suave), retornando ao normal ao afastar. Respeito a `prefers-reduced-motion` (pausa rotação automática e reação contínua). Fallback estático (render PNG transparente) se WebGL indisponível.
2. **Experiência (`#experiencia`)**
   - Título principal animado em escala editorial (`H2` `text-4xl sm:text-5xl lg:text-6xl`, mask/split reveal).
   - Timeline vertical direta (**sem** modal ou accordion): **linha vertical desenhando em tempo real com o scroll** (`ScrollTrigger` `scrub`) + reveal escalonado dos cards.
   - Itens iniciais reais:
     - **Assistente de Soluções** — *Procer Agrointeligência de Pós-Colheita* (`Jun 2025 - Atual`)
     - **Estagiário de TI** — *Procer Agrointeligência de Pós-Colheita* (`Jan 2025 - Jun 2025`)
3. **Stacks (`#stacks`)**
   - Seção enxuta (`py-16 sm:py-20`, `mt-8 py-4`) com modelos 3D bem maiores e protagonistas (centro `h-60 w-60 sm:h-72 sm:w-72`; vizinhos `h-32/h-40 sm:h-40/h-48`) + glow de fundo reativo ao mouse.
   - Título principal animado em escala editorial (`H2` `text-4xl sm:text-5xl lg:text-6xl`, mask/split reveal) + leve parallax/skew baseado na velocidade do `Lenis`.
   - Exatamente **8 tecnologias reais** com **proficiência confirmada**:
     - **Avançado** (`Advanced` em EN): `Java`, `Spring Boot`, `JavaScript`.
     - **Intermediário** (`Intermediate` em EN): `React`, `PostgreSQL`, `NodeJS`, `Git`, `Docker`.
   - **Esteira infinita com drag físico contínuo (sem cards/bordas/caixas)**: itens flutuando direto no `#09090B`; offset contínuo em GPU (`useMotionValue` + `useSpring`) com interpolação ao vivo de posição X, `scale` e `opacity` durante o arraste, **inércia/momentum ao soltar + snap elástico** para o item mais próximo (zero teleporte de slot). **Fade lateral transparente via `mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent)` no `trackRef`** — zero `<div>` opaca `from-[#09090B]` bloqueando o glow do fundo (zero retângulo escuro). Suporte a drag com mouse, swipe touch, setas `<` `>` magnéticas, clique nos vizinhos e teclado (`ArrowLeft`/`ArrowRight`). Loop contínuo sem fim.
   - **Visual dos ícones (Opção A2 aprovada)**:
     - Item **central em foco**: modelo **`.glb` real girando ao vivo** (1 único contexto WebGL reutilizado em Three.js, alternando o `.glb` ativo com fade-in suave após assentamento, pausado offscreen via `IntersectionObserver`, fallback PNG transparente se WebGL falhar) + **rotação interativa mouse/touch (v5)**: arrastar **em cima do modelo 3D central** gira o `.glb` em **Y livre 360° + X limitado (`±40°`)**, com **inércia curta ao soltar** e retomada suave da auto-rotação após **`~1.5s`** ocioso (zero borda/caixa/texto extra; apenas `cursor-grab`/`cursor-grabbing` + `touch-none` no hitbox central; arrastar fora/vizinhos, setas `<` `>`, clique lateral e `ArrowLeft`/`ArrowRight` trocam a stack) + nome + barra de proficiência `#1d5eae` + rótulo traduzido.
     - Itens **vizinhos**: renders PNG 3D transparentes menores/mais opacos com barra mini de proficiência e parallax/tilt sutil.
4. **Projetos (`#projetos`)**
   - Título principal animado em escala editorial (`H2` `text-4xl sm:text-5xl lg:text-6xl`, mask/split reveal) + leve parallax/skew baseado na velocidade do `Lenis`.
   - **Carrossel com trilha contínua física (v5.1)** em container `max-w-7xl`: 4 cards visíveis desktop, 2 tablet, 1 mobile, cards mais generosos. Mesmo comportamento físico de Stacks: card acompanha o ponteiro em tempo real (`useMotionValue` + `useSpring` em GPU), **inércia/momentum ao soltar + snap elástico** para o item mais próximo, setas `<` `>` magnéticas e teclado (`ArrowLeft`/`ArrowRight`).
   - Card: thumbnail (`4/3`, estática c/ transição CSS leve no hover) + **`border-beam` protagonista** no hover/foco + barra inferior com título e seta.
   - **Clique no card abre modal de detalhes somente se deslocamento do drag `< 6px`**, com transição **Motion spring**: banner estático (sem `img-fx`), descrição completa, tags de stack, link GitHub e link Demo ao vivo.
   - Dados iniciais em placeholders centralizados em `src/data/`.
5. **Footer mínimo**
   - 1 linha: `© 2026 Gustavo Biava` + links `GitHub`, `LinkedIn`, `Email`. Sem link de idioma.

---

## 4. Arquitetura & Deploy
- **Stack**: Next.js (App Router), TypeScript, Tailwind CSS, Three.js, **`Lenis`**, **`GSAP` + `ScrollTrigger`**, **`framer-motion` (`Motion`)**, pacotes **`libraries.dev`** (`border-beam`, `metal-fx`, `distortion-waves`; avaliar `thinking-orbs` e `liquid-gooey` sem freeze).
- **Pacote removido/excluído**: **`img-fx`** permanece **fora** (congelava o renderer do Chromium mesmo em instância única na v1).
- **Static Export**: `output: 'export'`, `images: { unoptimized: true }`.
- **Deploy**: GitHub Pages na raiz (sem `basePath`), automatizado via GitHub Actions.
- **SEO**: metadados e OpenGraph bilíngues (PT/EN) + favicon minimalista.

---

## 5. Features Futuras (Backlog Preservado na Arquitetura)
- **Seletor de paletas ASCII e visualização Mesh 3D no Hero**:
  - Manter implementados em `HeroAsciiCanvas.tsx` (via props internas, **ocultos da UI pública**):
    1. Paletas alternativas: `Zinc` (`zinc`) e `Accent` (`accent`), além da padrão `Cor GLB` (`model`).
    2. Modo direto **`Mesh 3D`** (`renderMode: 'ascii' | 'mesh'`).

---

## 6. Fora de Escopo (v2)
- Light mode / toggle de tema.
- Backend, CMS ou banco de dados.
- Toggle de idioma na navbar ou link de idioma no footer.
- Controles públicos de paleta/mesh 3D na UI do Hero.
- Uso de `img-fx`.
- `pin` longo travando a rolagem das seções.

---

## 7. Referências Aprovadas
- Layout base: `mock-reference/base-layout-portfolio.jpg`
- Protótipo HTML v1: `mock-reference/portfolio-prototype.html`
- Protótipo 3D ASCII aprovado: `mock-reference/spring-boot-3d/spring-boot-ascii-preview.html`
- Referências de motion v2: `https://demos.gsap.com/`, `https://lenis.dev/`, `https://motion.dev/`
