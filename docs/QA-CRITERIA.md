# QA-CRITERIA — Plano de Verificação & Aceite (v1)

- **Responsável**: Leo Pereira (Quality Assurance Senior)
- **Documentos base**: `docs/PRD.md`, `docs/FRONTEND-SPEC.md`, `docs/3D-BRIEFING.md`
- **Data**: 2026-12-21

---

## 1. Build, Export & Rotas
- [ ] `npm run build` conclui sem erros TypeScript, ESLint ou Next.js.
- [ ] Static Export gera pasta `out/` com páginas estáticas válidas para `/`, `/pt` e `/en` (sem dependência de Node server / API routes).
- [ ] Navegação direta para `/`, `/pt` e `/en` funciona sem 404, erros de hidratação ou erros no console do navegador.
- [ ] Zero links quebrados (âncoras `#inicio`, `#experiencia`, `#stacks`, `#projetos`, links externos com `target="_blank"` e `rel="noreferrer"`).

---

## 2. Fluxo de Idiomas (`/`, `/pt`, `/en`)
- [ ] Rota `/` exibe tela cheia de seleção (`Português` / `English`) com transição suave para `/pt` e `/en`.
- [ ] Todo copy visível em `/pt` está em Português e todo copy em `/en` está em Inglês (incluindo títulos de seção, experiências, botões, modal de contato, modal de projetos e `aria-label`).
- [ ] **Navbar não possui** toggle de idioma.
- [ ] **Footer não possui** link de idioma.
- [ ] Metadados SEO (`<title>`, `description`, OpenGraph) coerentes por rota (`/`, `/pt`, `/en`) e favicon carregando sem 404.

---

## 3. Identidade Visual (Auditoria Anti-Slop)
- [ ] Dark mode exclusivo: fundos `#09090B` / `#0D0D10`, superfícies `#111114` / `#18181B`, acento único `#1d5eae`.
- [ ] Tipografia: apenas `Rethink Sans` carregada e aplicada na UI (verificar DevTools Computed `font-family`; zero `JetBrains Mono` na UI).
- [ ] Números tabulares (`tabular-nums`) em datas/períodos e footer.
- [ ] Raios consistentes (`12px` cards/modais, `8px` controles, `9999px` pill/FAB).
- [ ] **Zero** gradientes artificiais, glows/halos neon exagerados, glassmorphism, status dots pulsantes, badges falsos ou emojis.
- [ ] Contraste de texto `>= 4.5:1` nos textos primários e secundários.

---

## 4. Hero 3D ASCII & Preservação de Feature Futura
- [ ] Todos os **8 modelos `.glb`** (`react`, `java`, `spring-boot`, `javascript`, `postgresql`, `nodejs`, `git`, `docker`) carregam sem erro 404 ou exceção WebGL.
- [ ] Paleta padrão exibida na v1 é **`Cor GLB`** (`palette: 'model'`).
- [ ] Rotação contínua 360° fluida (~60fps em desktop), mouse tilt responde suavemente sem jitter, clique/toque impulsiona rotação / avança stack, troca automática ocorre a cada ~4–5s.
- [ ] UI pública do Hero na v1 está limpa (sem botões de debug de paleta/mesh visíveis).
- [ ] **Validação arquitetural (Feature Futura)**: confirmar em revisão de código/teste de componente que `HeroAsciiCanvas` preservou suporte funcional às paletas `zinc` e `accent` (`#1d5eae`) e ao modo `mesh` (`Mesh 3D`) via props/configuração.
- [ ] `prefers-reduced-motion: reduce`: pausa rotação automática e transições longas sem quebrar a exibição do modelo.
- [ ] Fallback sem WebGL / erro de `.glb`: exibe render 3D estático transparente sem tela branca ou crash.

---

## 5. Seções & Interações
- [ ] **Navbar**: fixa no topo, destaca seção ativa corretamente ao rolar, clique faz scroll suave para a âncora.
- [ ] **FAB de Contato**:
  - Desktop (`1280px+`): fixo no canto inferior direito.
  - Mobile (`375px` / `390px`): posicionado à direita da navbar pill sem sobreposição ou corte.
  - Clique abre modal/popover com 4 canais (E-mail + copiar com feedback, WhatsApp, LinkedIn, GitHub); fecha com `Esc`, clique no backdrop e botão fechar.
- [ ] **Experiência**: exibe os 2 cargos na Procer (`Jun 2025 - Atual` e `Jan 2025 - Jun 2025`) com resumo visível direto na timeline (sem modal/accordion) e scroll reveal suave.
- [ ] **Stacks**: exibe exatamente as 8 techs com renders 3D transparentes do Danilo (sem fundo opaco ou recorte serrilhado), tilt hover suave, loop infinito, setas `<` `>`, clique nas laterais, swipe mobile e teclado.
- [ ] **Projetos**: 4 cards desktop, 2 tablet, 1 mobile; setas e swipe funcionando; clique abre modal de detalhes com descrição, tags, GitHub e Demo; fecha com `Esc` e backdrop.
- [ ] **Footer**: 1 linha (`© 2026 Gustavo Biava` + GitHub, LinkedIn, Email).

---

## 6. Responsividade, Acessibilidade & Performance
- [ ] Zero overflow horizontal (`scrollWidth <= innerWidth`) em `360px`, `390px`, `768px`, `1024px` e `1440px`.
- [ ] Navegação completa por teclado (`Tab`, `Enter`, `Escape`, setas nos carrosséis) com `focus-visible` nítido em `#1d5eae`.
- [ ] Imagens com `alt` descritivo; botões icon-only com `aria-label`.
- [ ] Peso dos 8 `.glb` `<= 300 KB` cada; renders de stack otimizados; Lighthouse Performance / Accessibility / Best Practices / SEO `>= 90` em build estático.

---

## 7. Validação de Assets 3D (Danilo)
- [ ] Conferência de integridade dos 8 `.glb` + 8 `-stack.png` + 8 `.blend`.
- [ ] Nenhum modelo invertido, fora de centro, sem relevo traseiro ou com escala desproporcional no Hero ASCII.
