# PROMPT MESTRE E ESPECIFICAÇÃO TÉCNICA COMPLETA DE RECONSTRUÇÃO
## Aplicação: **Papelaria Mestra - Design Estrutural e Arte de Embalagem**

Este documento contém **toda a estrutura, código-fonte de referência, endpoints de API, modelos de dados, matemática geométrica, componentes de UI e prompt de recriação** necessários para você implantar ou recriar a aplicação na sua conta **Google AI Studio Pro** (ou em qualquer outro ambiente Node.js / Vite + React).

---

## 🎯 PROMPT DE RECRIAÇÃO PARA O AI STUDIO (CONTA PRO)

*Cole o texto abaixo diretamente como mensagem ou instrução inicial no Google AI Studio:*

```text
Crie uma aplicação Web Full-Stack completa, interativa e profissional chamada "Papelaria Mestra - Design Estrutural e Arte de Embalagem", voltada para profissionais e ateliês de papelaria personalizada, design de embalagens e corte em plotters (Silhouette Cameo/Portrait, Cricut, Foison).

A aplicação deve possuir as seguintes características principais:

1. ARQUITETURA TECNOLÓGICA:
   - Backend: Node.js com Express e SDK oficial @google/genai (^2.4.0) rodando na porta 3000.
   - Frontend: React 19 + TypeScript + Vite + Tailwind CSS v4 + Lucide React + Three.js / @types/three + Motion (Framer Motion).
   - Comunicação: API REST interna entre o cliente e o servidor Express para proteger a chave GEMINI_API_KEY.

2. GEOMETRIA PARAMÉTRICA REAL DAS FACAS DE CORTE (silhouetteGeometry.ts):
   - Deve implementar 19 modelos de produtos/embalagens reais com dimensões milimétricas exatas:
     1. Caixa Alça (Maletinha)
     2. Caixa Milk (Caixa de Leite)
     3. Caixa Pirâmide (Cone)
     4. Topo de Bolo 3D / Cenográfico (3 Camadas em Relevo)
     5. Capa Dura Caderno / Planner A5 (com Vira de 1.5cm e Margem Wire-O)
     6. Calendário de Mesa (Tenda A5 com Furos de Espiral)
     7. Tag de Produto com Furo de 1cm
     8. Cartão de Agradecimento Unboxing (A6)
     9. Adesivo de Vedação / Lacre de Caixa Circular
     10. Máscara Técnica de Acabamento (Hot Stamping / Verniz Localizado / Laser)
     11. Convite Digital Interativo (Formato Mobile 9:16 com área de botões)
     12. Caixa Sushi com Alça
     13. Caixa Bala (Candy Box com Sanfona)
     14. Porta Bis Duplo
     15. Caixa Cubo com Alça
     16. Caixa com Fecho Coração
     17. Caixa Canudo
     18. Maleta Redonda
     19. Escalope para Docinho
   - Suporte aos papéis A4, Carta e A3 com encaixe inteligente e rotação automática de maior aproveitamento (bestFit).
   - Suporte às Marcas de Registro Tipo 1 da Silhouette (Braço de 20mm, Quadrado de 5mm, Recuo de 10mm).
   - Exportadores vetoriais reais: SVG e DXF compatíveis com Silhouette Studio e Cricut.
   - Exportador PNG 300 DPI em alta resolução com sangria e isolamento automático de abas de cola em branco.
   - Exportador de Máscara PNG 300 DPI em Preto 100% sobre Branco para acabamentos de Foil e Verniz Localizado.

3. MOTOR DE CAMADAS DE ARTE E EFEITOS (artLayerRenderer.ts):
   - Múltiplas camadas de imagem com z-index, opacidade, rotação, escala e espelhamento H/V.
   - Modos de mesclagem (Blend Modes): Normal, Multiply, Screen, Overlay, Darken, Lighten.
   - Efeito de Esmaecimento de Borda (Feather / Edge Fade): Radial, Vinheta, Linear Topo, Linear Fundo, Linear Esquerda, Linear Direita.

4. ENDPOINTS DA API BACKEND COM GEMINI AI (server.ts):
   - POST /api/analyze-dieline: Análise técnica e visual de facas enviadas por imagem ou selecionadas, gerando relatório estruturado em 5 etapas (Diagnóstico, Conceito & Paleta, Mapa de Painéis, Passo a Passo de Execução, Prompt de Estampa).
   - POST /api/chat-assistant: Assistente especializado em suporte técnico de papéis, laminados, lâmina, força, velocidade e montagem de caixas.
   - POST /api/generate-silhouette-sheet: Geração de estampa seamless e ilustrações para papelaria usando Imagen 3 (imagen-3.0-generate-002) ou fallback vetorial personalizado via Gemini 3.6 Flash.
   - POST /api/generate-3d-avatar: Análise facial de fotos enviadas com Gemini Vision + Geração de Avatar 3D estilo Pixar/Disney com Imagen 3 ou Medalha Compositora 3D.

5. VISUALIZADOR 3D INTERATIVO (Box3DViewerModal.tsx + ThreeBoxCanvas.tsx):
   - Renderização em tempo real usando Three.js com modelo 3D articulado, textura aplicada da arte do usuário, iluminação realista e controles de rotação/órbita.

Construa a aplicação completa com código robusto, sem stubs ou placeholders.
```

---

## 📂 ESTRUTURA COMPLETA DE ARQUIVOS DO PROJETO

```
.
├── .env.example
├── .gitignore
├── index.html
├── metadata.json
├── package.json
├── server.ts
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── index.css
    ├── types.ts
    ├── components/
    │   ├── AiAnalysisPanel.tsx
    │   ├── ArtLayersPanel.tsx
    │   ├── Box3DViewerModal.tsx
    │   ├── ChatAssistantModal.tsx
    │   ├── DielineCanvas.tsx
    │   ├── PlotterSettingsGuide.tsx
    │   ├── PrintSheetCanvas.tsx
    │   ├── SilhouetteGeneratorModal.tsx
    │   └── ThreeBoxCanvas.tsx
    ├── data/
    │   ├── dielineTemplates.ts
    │   ├── fonts.ts
    │   └── silhouetteGeometry.ts
    └── utils/
        ├── artLayerRenderer.ts
        └── exporters.ts
```

---

## 🛠️ DEPENDÊNCIAS E CONFIGURAÇÕES DE BUILD

### `package.json`
```json
{
  "name": "papelaria-mestra",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx server.ts",
    "build": "vite build && esbuild server.ts --bundle --platform=node --format=cjs --packages=external --sourcemap --outfile=dist/server.cjs",
    "start": "node dist/server.cjs",
    "preview": "vite preview",
    "clean": "rm -rf dist server.js",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "@google/genai": "^2.4.0",
    "@tailwindcss/vite": "^4.1.14",
    "@types/three": "^0.185.1",
    "@vitejs/plugin-react": "^5.0.4",
    "dotenv": "^17.2.3",
    "express": "^4.21.2",
    "lucide-react": "^0.546.0",
    "motion": "^12.23.24",
    "react": "^19.0.1",
    "react-dom": "^19.0.1",
    "three": "^0.185.1",
    "vite": "^6.2.3"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/node": "^22.14.0",
    "autoprefixer": "^10.4.21",
    "esbuild": "^0.25.0",
    "tailwindcss": "^4.1.14",
    "tsx": "^4.21.0",
    "typescript": "~5.8.2"
  }
}
```

### `vite.config.ts`
```typescript
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  server: {
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  },
});
```

---

## 📐 TIPOS E MODELOS DE DADOS (`src/types.ts`)

```typescript
export type BoxType =
  | 'caixa-alca'
  | 'caixa-milk'
  | 'caixa-piramide'
  | 'caixa-sushi'
  | 'caixa-bala'
  | 'caixa-bis-duplo'
  | 'caixa-cubo'
  | 'caixa-coracao'
  | 'caixa-canudo'
  | 'caixa-maleta-redonda'
  | 'caixa-escalope-docinho'
  | 'topo-de-bolo-3d'
  | 'capa-caderno-a5'
  | 'calendario-mesa'
  | 'tag-produto'
  | 'cartao-agradecimento'
  | 'adesivo-lacre'
  | 'mascara-especial-foil'
  | 'convite-digital-916';

export type PaperSizeId = 'A4' | 'Carta' | 'A3';

export type ItemCategory =
  | 'embalagens-festas'
  | 'encadernacao-papelaria'
  | 'unboxing-marca'
  | 'acabamentos-especiais'
  | 'digital-interativo';

export type BlendMode = 'normal' | 'multiply' | 'screen' | 'overlay' | 'darken' | 'lighten';
export type FadeEdgeType = 'none' | 'radial' | 'vignette' | 'linear-top' | 'linear-bottom' | 'linear-left' | 'linear-right';

export interface ArtLayer {
  id: string;
  name: string;
  url: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  flipH: boolean;
  flipV?: boolean;
  opacity: number;
  blendMode: BlendMode;
  fadeEdge?: FadeEdgeType;
  fadeAmount: number;
  visible: boolean;
  zIndex: number;
}

export interface TextLayer {
  id: string;
  text: string;
  fontFamily: string;
  fontSize: number;
  fill: string;
  rotation: number;
  bold: boolean;
  italic: boolean;
  stroke: boolean;
  strokeWidth: number;
  x: number;
  y: number;
  type: 'text' | 'number';
  isMaskElement?: boolean;
}

export interface DesignState {
  boxType: BoxType;
  paperSize: PaperSizeId;
  bleedMm: number;
  userScale: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  bgColor: string;
  customPatternImageUrl: string | null;
  imgOffsetX: number;
  imgOffsetY: number;
  imgScale: number;
  imgRotation: number;
  imgFlipH: boolean;
  artLayers: ArtLayer[];
  selectedArtLayerId: string | null;
  showRegistrationMarks: boolean;
  showLinesInPreview: boolean;
  includeLinesInPng: boolean;
  textLayers: TextLayer[];
  selectedLayerId: string | null;
  geminiPrompt: string;
  geminiApiKey?: string;
  isMaskMode?: boolean;
}

export interface DielinePanel {
  id: string;
  name: string;
  description: string;
  recommendedContent: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DielineTemplate {
  id: BoxType;
  name: string;
  category: string;
  categoryId: ItemCategory;
  description: string;
  dimensions: string;
  paperRecommendation: string;
  cutLinesCount: number;
  creaseLinesCount: number;
  hasHandle: boolean;
  hasWindow: boolean;
  svgPath: string;
  technicalGuide?: {
    coverTurnMm?: number;
    wireOZoneMm?: number;
    bleedMm?: number;
    safeMarginMm?: number;
    tagHoleMm?: number;
    spineWidthMm?: number;
    layerDepth?: string;
  };
  panels: DielinePanel[];
}

export interface ThemePreset {
  id: string;
  name: string;
  category: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  bgColor: string;
  pattern: 'dots' | 'stripes' | 'foliage' | 'hearts' | 'stars' | 'clean';
  elements: string[];
  defaultChildName: string;
  defaultAge: string;
  promptExample: string;
}

export interface PlotterSetting {
  paperType: string;
  grammage: string;
  silhouetteBlade: number;
  silhouetteForce: number;
  silhouetteSpeed: number;
  silhouettePasses: number;
  cricutBlade: string;
  cricutPressure: string;
  tips: string;
}

export interface DielineAnalysisReport {
  formatName: string;
  components: string[];
  technicalNotes: string;
  theme: string;
  colorPalette: { name: string; hex: string; cmyk: string }[];
  graphicElements: string[];
  panelMapping: {
    frontal: string;
    traseiro: string;
    laterais: string;
    abaSuperior: string;
    abaCola: string;
    fundo: string;
  };
  stepByStepInstructions: string[];
  aiPatternPrompt: string;
}
```

---

## 🖥️ BACKEND EXPRESS E GEMINI INTEGRATION (`server.ts`)

O backend lida com os 4 endpoints principais usando a SDK `@google/genai`:

1. **`POST /api/analyze-dieline`**: Usa o modelo `gemini-3.6-flash` com `responseSchema` JSON obrigatório para analisar imagens de facas ou solicitações de temas e retornar o relatório técnico em 5 etapas.
2. **`POST /api/chat-assistant`**: Chat interativo do "Papelaria Mestra AI" focado em suporte técnico para Silhouette/Cricut, papéis e gramaturas.
3. **`POST /api/generate-silhouette-sheet`**: Gera estampas seamless chamando primeiramente Imagen 3 (`imagen-3.0-generate-002`), depois estampa vetorial SVG com `gemini-3.6-flash`, ou um fallback procedural limpo.
4. **`POST /api/generate-3d-avatar`**: Analisa características faciais da foto enviada via Gemini Vision e gera um Avatar 3D (Pixar Style) centralizado com Imagen 3 ou cria uma medalha 3D compositora.

---

## 🖌️ MOTOR DE RENDERIZAÇÃO DE CAMADAS (`src/utils/artLayerRenderer.ts`)

O motor de renderização de arte desenha cada camada em um canvas offscreen, aplicando:
1. Espelhamento e rotação.
2. Esmaecimento de Borda (Feather) via `globalCompositeOperation = 'destination-in'` usando gradientes radiais ou lineares.
3. Blend Modes gráficos (`multiply`, `screen`, `overlay`, `darken`, `lighten`) e transparência configurável para sobrepor estampas perfeitamente.

---

## 🖨️ EXPORTADORES DE ALTA RESOLUÇÃO (`src/utils/exporters.ts`)

- **PNG 300 DPI**: Renderiza em escala real (pixels = mm * 300 / 25.4), desenha o fundo branco, insere as Marcas de Registro Tipo 1 da Silhouette, aplica o clipping com `cutShapesToSvgPath(geo.cut)` no modo `evenodd`, pinta a cor de fundo, renderiza as camadas de arte, recorta as abas de cola em branco `#FFFFFF`, aplica as camadas de texto/número com contorno e opcionalmente adiciona o traçado vermelho/azul da faca.
- **DXF**: Gera arquivos no formato DXF R12 com layers separadas `CORTE` (vermelho) e `VINCO` (azul) para abrir direto no Silhouette Studio ou Cricut.
- **SVG**: Exporta vetor limpo com suporte a texto, arte e marcas de registro.
- **Máscara PNG 300 DPI**: Exporta os elementos de texto selecionados como preto puro (#000000) sobre fundo branco puro (#FFFFFF) para matrizes de foil e verniz.

---

## 📦 COMO EXECUTAR NO GOOGLE AI STUDIO / CLOUD RUN

1. Defina a variável de ambiente `GEMINI_API_KEY` na aba Secrets / Configurações.
2. Execute o comando de desenvolvimento: `npm run dev`.
3. Para publicar, execute a compilação: `npm run build`.

---
*Papelaria Mestra - Documentação técnica gerada para migração e reuso na Conta Pro.*
