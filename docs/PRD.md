# PRD — Portfólio Gustavo Biava

- **Versão**: 1.0 (Consolidado)
- **Data**: 2026-12-21
- **Owner**: Gustavo Biava
- **PM**: Arrascaeta
- **Time de execução**: Gabigol (Front-End), Danilo (Modelagem 3D), Leo Pereira (QA)

---

## 1. Objetivo do Produto
Construir o portfólio pessoal bilíngue (PT/EN) de **Gustavo Biava — Desenvolvedor Fullstack**, combinando identidade visual sóbria (dark mode exclusivo, estética anti-slop), alta performance estática no GitHub Pages e diferencial interativo com modelos 3D autorais renderizados em **ASCII 3D em tempo real** no Hero e **renders 3D transparentes** no carrossel de Stacks.

---

## 2. Público-Alvo & Metas
- **Recrutadores / Tech Leads**: leitura imediata de cargo, experiência real (Procer), stack principal e projetos com links diretos (GitHub/Demo) e contato em 1 clique.
- **Pares técnicos**: demonstração prática de cuidado técnico (60fps, WebGL/ASCII leve, acessibilidade, `prefers-reduced-motion`, código estático limpo).

---

## 3. Escopo Funcional (v1)

### 3.1 Rotas & Idiomas
| Rota | Função | Regras |
| --- | --- | --- |
| `/` | Seleção de idioma | Tela cheia minimalista dark (`#09090B`) com linha de carregamento inicial e 2 cards (`Português` / `English`) com `border-beam` discreto (`#1d5eae`) no hover. Ao escolher, transição animada (`distortion-waves` / fade fluido) para `/pt` ou `/en`. |
| `/pt` | Portfólio completo (Português) | Conteúdo principal em `pt-BR`. |
| `/en` | Portfólio completo (Inglês) | Conteúdo completo traduzido em `en`. |

- **Regra de navegação de idioma**: **zero** toggle de idioma na navbar e **zero** link de idioma no footer (decisão Q5). Retorno à escolha ocorre acessando `/` diretamente.

### 3.2 Navegação & Contato Global
- **Navbar pill flutuante fixa**: links `Início`, `Experiência`, `Stacks`, `Projetos` (e equivalentes EN) com indicador de seção ativa por scroll (`IntersectionObserver`).
- **FAB de Contato**:
  - **Desktop (`>= 768px`)**: fixo no canto inferior direito (`right: 28px; bottom: 28px`).
  - **Mobile (`< 768px`)**: fixo à direita da barra pill (sem colidir com ela).
  - **Ação**: abre modal/popover com 4 canais — **E-mail** (com botão copiar + feedback visual), **WhatsApp**, **LinkedIn** e **GitHub**. Dados centralizados em `src/data/` (placeholders prontos para troca).

### 3.3 Seções da Página (`/pt` e `/en`)
1. **Hero (`#inicio`)**
   - Coluna texto: saudação (`Olá mundo! Eu sou`), título (`Gustavo Biava`), subtítulo (`Desenvolvedor Fullstack`).
   - Coluna visual: **3D ASCII interativo** (Three.js + `WebGLRenderTarget` → Canvas 2D a 60fps) exibindo os modelos `.glb` das **8 stacks**.
   - **Paleta padrão v1**: **`Cor GLB`** (cores amostradas diretamente dos materiais PBR de cada `.glb`).
   - **Comportamento**: rotação contínua 360°, mouse tilt suave, clique/toque impulsiona rotação / avança tecnologia, troca automática a cada ~4–5s com transição fluida. Respeito a `prefers-reduced-motion` (pausa rotação automática). Fallback estático (render PNG/WebP transparente) se WebGL indisponível ou baixa performance.
2. **Experiência (`#experiencia`)**
   - Timeline vertical direta com scroll reveal (**sem** modal ou accordion).
   - Itens iniciais reais:
     - **Assistente de Soluções** — *Procer Agrointeligência de Pós-Colheita* (`Jun 2025 - Atual`)
     - **Estagiário de TI** — *Procer Agrointeligência de Pós-Colheita* (`Jan 2025 - Jun 2025`)
   - Cada item exibe cargo, empresa, período (`tabular-nums`) e resumo curto (2–3 linhas).
3. **Stacks (`#stacks`)**
   - Exatamente **8 tecnologias reais**: `React`, `Java`, `Spring Boot`, `JavaScript`, `PostgreSQL`, `NodeJS`, `Git`, `Docker`.
   - Carrossel em loop infinito: 3 cards visíveis no desktop (central em destaque, laterais reduzidas), 1 card central no mobile. Navegação por setas `<` `>`, clique nos cards laterais, swipe/drag no mobile e teclado.
   - Visual dos ícones: **renders 3D transparentes** (`1024×1024`, gerados no Blender pelo Danilo a partir dos mesmos `.glb`) + tilt hover suave em CSS/Framer Motion a 60fps. Exibição limpa: imagem 3D + nome da stack.
4. **Projetos (`#projetos`)**
   - Carrossel responsivo: 4 cards desktop, 2 tablet, 1 mobile, com setas `<` `>` e swipe.
   - Card: thumbnail (`4/3`, estática c/ transição CSS leve no hover) + barra inferior com título e seta.
   - Clique no card abre **modal de detalhes**: descrição completa, tags de stack, link GitHub e link Demo ao vivo.
   - Dados iniciais em placeholders centralizados em `src/data/`.
5. **Footer mínimo**
   - 1 linha: `© 2026 Gustavo Biava` + links `GitHub`, `LinkedIn`, `Email`. Sem link de idioma.

---

## 4. Arquitetura & Deploy
- **Stack**: Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, Three.js, pacotes pontuais de `libraries.dev`.
- **Static Export**: `output: 'export'`, `images: { unoptimized: true }`.
- **Deploy**: GitHub Pages na raiz (`<usuario>.github.io` ou domínio próprio, sem `basePath`), automatizado via GitHub Actions.
- **SEO**: metadados e OpenGraph bilíngues (PT/EN) + favicon minimalista.

---

## 5. Features Futuras (Backlog Preservado na Arquitetura)
- **Seletor de paletas ASCII e visualização Mesh 3D no Hero** *(solicitação explícita do Gustavo)*:
  - Manter implementados na engine/componente 3D do Hero (via props/configuração interna, **ocultos da UI pública na v1**):
    1. Paletas alternativas de renderização ASCII: `Zinc` (`#F4F4F5` / `#A1A1AA` / `#52525B`) e `Accent` (`#1d5eae` / `#3b82f6` / `#F4F4F5`), além da padrão `Cor GLB` (`model`).
    2. Modo de visualização direta **`Mesh 3D`** (`showMesh: boolean`) renderizando o `.glb` original no WebGLRenderer para alternância/comparação futura.
  - Nenhum código desses modos deve ser descartado na migração do protótipo `spring-boot-ascii-preview.html` para Next.js.

---

## 6. Fora de Escopo (v1)
- Light mode / toggle de tema.
- Backend, CMS ou banco de dados (todo conteúdo é estático em `src/data/`).
- Toggle de idioma na navbar ou link de idioma no footer.
- Controles públicos de paleta/mesh 3D na UI do Hero (reservados para feature futura).

---

## 7. Referências Aprovadas
- Layout base: `mock-reference/base-layout-portfolio.jpg`
- Protótipo HTML aprovado: `mock-reference/portfolio-prototype.html`
- Protótipo 3D ASCII aprovado: `mock-reference/spring-boot-3d/spring-boot-ascii-preview.html`
- Asset 3D referência (1/8): `mock-reference/spring-boot-3d/spring-boot.glb` e `spring-boot-stack.png`
