# 3D-BRIEFING — Assets 3D das 8 Stacks (Blender → glTF/GLB + Renders)

- **Responsável**: Danilo (Modelador 3D Senior)
- **Referência aprovada (1/8)**: `mock-reference/spring-boot-3d/spring-boot.glb` + `spring-boot-stack.png`
- **Data**: 2026-12-21

---

## 1. Objetivo
Modelar e exportar no Blender os ativos 3D das **8 tecnologias reais** do portfólio para dois usos simultâneos:
1. **Hero 3D ASCII (e futuro modo Mesh 3D)**: arquivos `.glb` low-poly rotacionando 360° em Three.js com paleta padrão **`Cor GLB`** (e preservação para visualização direta do mesh PBR no futuro).
2. **Carrossel de Stacks**: renders estáticos em alta resolução com fundo transparente (`.png` RGBA, opcional `.webp`) a partir dos mesmos modelos.

---

## 2. Lista das 8 Tecnologias & Status

| # | Tecnologia | Slug | Status | Cores Oficiais de Referência (PBR `Cor GLB`) | Forma / Silhueta 3D |
| --- | --- | --- | --- | --- | --- |
| 1 | **Spring Boot** | `spring-boot` | **Concluído (Ref)** | Base `#6DB33F` + Power `#F4F4F5` | Hexágono arredondado + ícone power em relevo frente/verso |
| 2 | **React** | `react` | Pendente | `#61DAFB` (ciano oficial) | Núcleo esférico + 3 órbitas elípticas 3D entrelaçadas em volumes reais (tubos com espessura legível em 360°) |
| 3 | **Java** | `java` | Pendente | Xícara `#5382A1` (azul) + vapor `#F89820` (laranja) | Xícara estilizada 3D + 2 ondas de vapor em relevo/volume acima |
| 4 | **JavaScript** | `javascript` | Pendente | Base `#F7DF1E` (amarelo) + letras `#18181B` (escuro) | Bloco quadrado com cantos arredondados + letras `JS` em relevo frente/verso |
| 5 | **PostgreSQL** | `postgresql` | Pendente | `#336791` (azul Postgres) + detalhes `#F4F4F5` | Cabeça do elefante Slonik estilizada em 3D/relevo com orelhas e tromba bem definidas na silhueta |
| 6 | **NodeJS** | `nodejs` | Pendente | Base `#5FA04E` (verde) + detalhe `#F4F4F5` ou `#18181B` | Hexágono oficial NodeJS com relevo/recorte geométrico característico frente/verso |
| 7 | **Git** | `git` | Pendente | Base `#F05032` (laranja-vermelho) + grafo `#F4F4F5` | Losango arredondado (45°) + branch/nós do ícone Git em relevo frente/verso |
| 8 | **Docker** | `docker` | Pendente | Baleia `#2496ED` (azul Docker) + contêineres `#1D7EC7` / `#F4F4F5` | Baleia 3D estilizada com blocos de contêineres empilhados no dorso (silhueta icônica limpa) |

---

## 3. Especificação Técnica dos `.glb` (Padrão `spring-boot.glb`)

### 3.1 Geometria & Escala
- **Triângulos**: alvo `1.500 – 6.000 tris` por modelo (teto máximo: `10.000 tris`).
- **Malha limpa**: `0` arestas/vértices non-manifold, normais consistentes apontando para fora, bevel suave nas bordas para capturar luz especular (key/rim light) e gerar ótimo contraste de luminância no ASCII.
- **Pivô & Orientação**:
  - Origem/pivô centralizado em `(0, 0, 0)`.
  - Frente voltada para `+Z` no espaço glTF (Y-up).
  - Transforms aplicados (`Apply Scale & Rotation`: scale `1,1,1`).
- **Dimensões normalizadas**: maior dimensão do bounding box próxima de `~2.0` unidades (ex: Spring Boot `2.01 × 1.80 × 0.55`).
- **Leitura 360°**: peças em placa/emblema (`JavaScript`, `NodeJS`, `Git`, `Spring Boot`) **devem ter relevo nos dois lados** (frente `+Z` e verso `-Z`) para não ficarem "chapadas" durante o giro contínuo de 360° no Hero ASCII.

### 3.2 Materiais PBR (Crítico para `Cor GLB` e futuro `Mesh 3D`)
- Usar `Principled BSDF` compatível com glTF 2.0 (baseColor, metallic ~`0.05–0.15`, roughness ~`0.22–0.35`, clearcoat opcional discreto `0.10–0.18`).
- Cores sólidas bem saturadas e fiéis à marca, com alto contraste de valor (luminância) entre base e elemento em relevo — garante legibilidade tanto em `Cor GLB` quanto nas paletas `Zinc` / `#1d5eae` e no futuro modo `Mesh 3D`.
- Sem texturas pesadas externas (materiais procedurais/cor sólida por mesh mantêm o `.glb` levíssimo).

### 3.3 Peso & Exportação
- **Formato**: Binary glTF (`.glb`), Y-up, sem luzes/câmeras embarcadas.
- **Tamanho alvo**: `< 150 KB` por `.glb` (teto máximo `300 KB`).
- **Hierarquia limpa**: nó raiz `<TechName>_Root` + sub-meshes nomeadas semanticamente (ex: `Git_DiamondBase`, `Git_BranchIcon`).

---

## 4. Especificação dos Renders de Stack (`.png` / `.webp`)
- **Resolução**: `1024 × 1024 px`.
- **Fundo**: RGBA 100% transparente (sem backdrop/chão).
- **Câmera & Enquadramento**: ângulo **3/4 consistente** em todas as 8 techs (mesmo enquadramento, iluminação de estúdio e margem de respiro de `mock-reference/spring-boot-3d/spring-boot-stack.png` — objeto ocupando ~75–80% do quadro).
- **Antialiasing / Qualidade**: sem serrilhado nas bordas transparentes, cores vivas sobre fundo escuro `#09090B` / `#111114`.

---

## 5. Entregáveis & Estrutura de Pastas
Para cada uma das 7 tecnologias restantes, entregar em `C:\Users\saman\Desktop\code\portfolio\assets\3d\<slug>\` (e consolidar cópia do `spring-boot` no mesmo padrão ou manter referência):
- `<slug>.glb` (validado via re-import no Blender: contagem de tris, `0` non-manifold, dimensões, pivô `(0,0,0)`)
- `<slug>-stack.png` (`1024×1024` RGBA transparente, 3/4)
- `<slug>.blend` (arquivo fonte)

---

## 6. Critérios de Aceite da Entrega 3D
1. Todas as 8 techs entregues com `.glb`, `-stack.png` e `.blend`.
2. Re-import do `.glb` confirmado com `<= 10k tris`, `0` non-manifold, pivô `(0,0,0)`, escala aplicada e peso `<= 300 KB`.
3. Consistência visual entre os 8 renders `-stack.png` (mesmo ângulo 3/4, escala aparente uniforme, bordas transparentes limpas sobre `#111114`).
4. Silhueta imediatamente reconhecível em rotação 360° no renderer ASCII (`Cor GLB`) e esteticamente polida em visualização direta `Mesh 3D`.
