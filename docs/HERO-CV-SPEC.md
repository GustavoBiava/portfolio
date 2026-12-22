# HERO-CV-SPEC — Botão de Download do Currículo na Hero

**Status:** Aprovado por Gustavo Biava (2026-12-22)
**Branch alvo:** `develop` (base `c105253`)

## Decisões Fechadas (Q1..Q6)

1. **Arquivos PDF (placeholder v1, zero deps novas):**
   - `public/cv/gustavo-biava-cv-pt.pdf`
   - `public/cv/gustavo-biava-cv-en.pdf`
   - Conteúdo mínimo válido em formato PDF (`%PDF-1.4` real, abrível em leitor de PDF, indicando placeholder PT/EN de Gustavo Biava). Gustavo substituirá os arquivos finais depois mantendo os mesmos nomes.
2. **1 arquivo por rota (sem toggle/dropdown na UI):**
   - `/pt` → `href="/cv/gustavo-biava-cv-pt.pdf"`, `download="Gustavo-Biava-CV-PT.pdf"`
   - `/en` → `href="/cv/gustavo-biava-cv-en.pdf"`, `download="Gustavo-Biava-CV-EN.pdf"`
3. **Ação no clique:**
   - Download direto via `<a href={copy.cvHref} download={copy.cvDownloadName}>` (sem `target="_blank"`).
4. **Copy (via `src/data/i18n.ts`):**
   - PT: `Baixar currículo`
   - EN: `Download CV`
   - Campos adicionados em `Dictionary['hero']`: `cvLabel`, `cvHref`, `cvDownloadName`.
5. **Visual & posição (`src/components/HeroSection.tsx`):**
   - Posição: logo abaixo de `copy.role` (`mt-8`), em container `inline-block` envolvido pelo `MagneticButton` existente.
   - Ícone: `Download` (`lucide-react`, `aria-hidden="true"`, tamanho compacto `h-4 w-4`).
   - Estilo: **outline minimalista** (anti-slop) — fundo `#09090B`/translúcido (ex.: `bg-[#09090B]/80`), borda `border-zinc-800` → hover `hover:border-[#1d5eae]` / `hover:text-[#F4F4F5]`, texto `#F4F4F5`, foco visível (`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5eae]`), sem glow neon/gradiente/glassmorphism exagerado.
   - Não competir visualmente com `Gustavo Biava` nem com o 3D ASCII.
6. **Entrada / acessibilidade:**
   - Stagger leve via GSAP na entrada da Hero (`delay: 0.24`, `opacity: 0 -> 1`, `y: 10 -> 0`, `duration: 0.45`, `ease: 'power3.out'`).
   - Em `prefers-reduced-motion: reduce`: botão imediatamente visível/estático (`opacity: 1`, sem animação).
   - `HeroNameTitle.tsx`, `LanguageGate.tsx`, `AnimatedHeading.tsx` e `globals.css` permanecem **intactos**.
   - Zero `overflowX` (`scrollWidth <= innerWidth`) em desktop (`1280px`) e mobile (`375px`).

## Arquivos Permitidos no Commit

- `docs/HERO-CV-SPEC.md`
- `public/cv/gustavo-biava-cv-pt.pdf`
- `public/cv/gustavo-biava-cv-en.pdf`
- `src/data/i18n.ts`
- `src/components/HeroSection.tsx`

## Critérios de Aceite

- `npm.cmd run lint`, `npx.cmd tsc --noEmit`, `npm.cmd run build` → todos exit 0.
- `out/cv/gustavo-biava-cv-pt.pdf` e `out/cv/gustavo-biava-cv-en.pdf` gerados no export estático e retornando HTTP `200` (`application/pdf` ou bytes iniciando com `%PDF-`).
- Em `/pt.html`: botão visível abaixo de `Desenvolvedor Fullstack`, texto `Baixar currículo`, `href="/cv/gustavo-biava-cv-pt.pdf"`, `download="Gustavo-Biava-CV-PT.pdf"`.
- Em `/en.html`: botão visível abaixo de `Fullstack Developer`, texto `Download CV`, `href="/cv/gustavo-biava-cv-en.pdf"`, `download="Gustavo-Biava-CV-EN.pdf"`.
- Zero dependências novas em `package.json`.
- Zero erros console/hidratação/404; `overflowX: 0` em `1280px` e `375px`.
- `prefers-reduced-motion: reduce`: botão imediatamente visível em `opacity: 1`.
