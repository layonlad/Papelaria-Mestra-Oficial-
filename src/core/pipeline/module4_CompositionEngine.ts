import {
  AssetItem,
  ComposedItem,
  CreativeDirectorBrief,
  SmartZone,
  StationeryTemplate,
} from './types';
import { globalSmartAssetLibrary } from './module2_AssetLibrary';

export const STATIONERY_TEMPLATES: StationeryTemplate[] = [
  // 1. CAIXAS
  {
    id: 'tmpl-cx-milk',
    name: 'Caixa Milk',
    category: 'Caixas',
    description: 'Caixa clássica estilo caixinha de leite com bocal dobrável e fita',
    dimensionsMm: '65 x 65 x 140 mm',
    recommendedPaper: 'Offset 180g ou Fotográfico Matte 230g',
    cutLineColor: '#EF4444',
    creaseLineColor: '#3B82F6',
    defaultPhrase: 'Obrigado pela presença!',
    hasCutLine: true,
    hasCreaseLine: true,
    zones: [
      { id: 'z-bg', type: 'background', x: 0, y: 0, width: 100, height: 100, zIndex: 1 },
      { id: 'z-frame', type: 'frame', x: 15, y: 25, width: 70, height: 50, zIndex: 2 },
      { id: 'z-char', type: 'character', x: 25, y: 30, width: 50, height: 40, zIndex: 3, scale: 1 },
      { id: 'z-name', type: 'name', x: 10, y: 72, width: 80, height: 12, zIndex: 4, fontSize: 24, color: '#1E1B4B' },
      { id: 'z-age', type: 'age', x: 10, y: 84, width: 80, height: 10, zIndex: 4, fontSize: 16, color: '#4338CA' },
      { id: 'z-decor1', type: 'decor', x: 5, y: 5, width: 25, height: 25, zIndex: 5 },
      { id: 'z-decor2', type: 'decor', x: 70, y: 5, width: 25, height: 25, zIndex: 5 },
    ],
  },
  {
    id: 'tmpl-cx-piramide',
    name: 'Caixa Pirâmide (Cone)',
    category: 'Caixas',
    description: 'Caixa afunilada de 4 lados para guloseimas e centro de mesa',
    dimensionsMm: '70 x 70 x 170 mm',
    recommendedPaper: 'Offset 180g ou Lamicote 250g',
    cutLineColor: '#EF4444',
    creaseLineColor: '#3B82F6',
    defaultPhrase: 'Você é especial!',
    hasCutLine: true,
    hasCreaseLine: true,
    zones: [
      { id: 'z-bg', type: 'background', x: 0, y: 0, width: 100, height: 100, zIndex: 1 },
      { id: 'z-frame', type: 'frame', x: 20, y: 35, width: 60, height: 45, zIndex: 2 },
      { id: 'z-char', type: 'character', x: 28, y: 38, width: 44, height: 38, zIndex: 3, scale: 1 },
      { id: 'z-name', type: 'name', x: 10, y: 78, width: 80, height: 10, zIndex: 4, fontSize: 22, color: '#1E1B4B' },
      { id: 'z-age', type: 'age', x: 10, y: 88, width: 80, height: 8, zIndex: 4, fontSize: 14, color: '#4338CA' },
    ],
  },
  {
    id: 'tmpl-cx-sushi',
    name: 'Caixa Sushi',
    category: 'Caixas',
    description: 'Caixa moderna piramidal invertida com aba superior decorada',
    dimensionsMm: '65 x 65 x 85 mm',
    recommendedPaper: 'Fotográfico Matte 230g',
    cutLineColor: '#EF4444',
    creaseLineColor: '#3B82F6',
    defaultPhrase: 'Com muito carinho',
    hasCutLine: true,
    hasCreaseLine: true,
    zones: [
      { id: 'z-bg', type: 'background', x: 0, y: 0, width: 100, height: 100, zIndex: 1 },
      { id: 'z-char', type: 'character', x: 25, y: 20, width: 50, height: 45, zIndex: 3, scale: 1 },
      { id: 'z-name', type: 'name', x: 10, y: 68, width: 80, height: 12, zIndex: 4, fontSize: 20, color: '#1E1B4B' },
      { id: 'z-age', type: 'age', x: 10, y: 80, width: 80, height: 10, zIndex: 4, fontSize: 14, color: '#4338CA' },
    ],
  },
  {
    id: 'tmpl-cx-maleta',
    name: 'Caixa Maleta',
    category: 'Caixas',
    description: 'Caixa com alça embutida, ideal para lembrancinhas rechonchudas',
    dimensionsMm: '120 x 80 x 130 mm',
    recommendedPaper: 'Papel-Cartão 240g ou Offset 180g',
    cutLineColor: '#EF4444',
    creaseLineColor: '#3B82F6',
    defaultPhrase: 'Memórias Especiais',
    hasCutLine: true,
    hasCreaseLine: true,
    zones: [
      { id: 'z-bg', type: 'background', x: 0, y: 0, width: 100, height: 100, zIndex: 1 },
      { id: 'z-frame', type: 'frame', x: 20, y: 30, width: 60, height: 45, zIndex: 2 },
      { id: 'z-char', type: 'character', x: 28, y: 32, width: 44, height: 40, zIndex: 3 },
      { id: 'z-name', type: 'name', x: 10, y: 75, width: 80, height: 10, zIndex: 4, fontSize: 22 },
      { id: 'z-age', type: 'age', x: 10, y: 85, width: 80, height: 8, zIndex: 4, fontSize: 14 },
    ],
  },
  {
    id: 'tmpl-cx-bala',
    name: 'Caixa Bala',
    category: 'Caixas',
    description: 'Caixa sextavada horizontal com amarrações nas extremidades',
    dimensionsMm: '150 x 50 x 50 mm',
    recommendedPaper: 'Offset 180g',
    cutLineColor: '#EF4444',
    creaseLineColor: '#3B82F6',
    defaultPhrase: 'Festa Mágica!',
    hasCutLine: true,
    hasCreaseLine: true,
    zones: [
      { id: 'z-bg', type: 'background', x: 0, y: 0, width: 100, height: 100, zIndex: 1 },
      { id: 'z-char', type: 'character', x: 35, y: 20, width: 30, height: 50, zIndex: 3 },
      { id: 'z-name', type: 'name', x: 20, y: 72, width: 60, height: 12, zIndex: 4, fontSize: 18 },
      { id: 'z-age', type: 'age', x: 20, y: 84, width: 60, height: 10, zIndex: 4, fontSize: 12 },
    ],
  },
  {
    id: 'tmpl-cx-cone',
    name: 'Caixa Cone',
    category: 'Caixas',
    description: 'Cone triangular alto para guloseimas e pipoca gourmet',
    dimensionsMm: '70 x 70 x 160 mm',
    recommendedPaper: 'Offset 180g',
    cutLineColor: '#EF4444',
    creaseLineColor: '#3B82F6',
    defaultPhrase: 'Sorria!',
    hasCutLine: true,
    hasCreaseLine: true,
    zones: [
      { id: 'z-bg', type: 'background', x: 0, y: 0, width: 100, height: 100, zIndex: 1 },
      { id: 'z-char', type: 'character', x: 30, y: 35, width: 40, height: 40, zIndex: 3 },
      { id: 'z-name', type: 'name', x: 10, y: 78, width: 80, height: 10, zIndex: 4, fontSize: 20 },
    ],
  },
  {
    id: 'tmpl-cx-cubo',
    name: 'Caixa Cubo',
    category: 'Caixas',
    description: 'Caixa cúbica versátil para doces finos ou pequenos brinquedos',
    dimensionsMm: '65 x 65 x 65 mm',
    recommendedPaper: 'Offset 180g',
    cutLineColor: '#EF4444',
    creaseLineColor: '#3B82F6',
    defaultPhrase: 'Doce Lembrança',
    hasCutLine: true,
    hasCreaseLine: true,
    zones: [
      { id: 'z-bg', type: 'background', x: 0, y: 0, width: 100, height: 100, zIndex: 1 },
      { id: 'z-char', type: 'character', x: 25, y: 20, width: 50, height: 50, zIndex: 3 },
      { id: 'z-name', type: 'name', x: 10, y: 72, width: 80, height: 12, zIndex: 4, fontSize: 20 },
    ],
  },

  // 2. TOPOS
  {
    id: 'tmpl-tp-bolo',
    name: 'Topo de Bolo 3D Em Camadas',
    category: 'Topos',
    description: 'Conjunto completo de topo com nome, idade, personagens em relevo e hastes',
    dimensionsMm: '180 x 220 mm',
    recommendedPaper: 'Offset 180g e Lamicote 250g',
    cutLineColor: '#EF4444',
    creaseLineColor: '#3B82F6',
    defaultPhrase: 'Parabéns!',
    hasCutLine: true,
    hasCreaseLine: false,
    zones: [
      { id: 'z-bg', type: 'background', x: 0, y: 0, width: 100, height: 100, zIndex: 1 },
      { id: 'z-frame', type: 'frame', x: 10, y: 15, width: 80, height: 60, zIndex: 2 },
      { id: 'z-char', type: 'character', x: 30, y: 20, width: 40, height: 45, zIndex: 3 },
      { id: 'z-name', type: 'name', x: 5, y: 68, width: 90, height: 15, zIndex: 4, fontSize: 32 },
      { id: 'z-age', type: 'age', x: 5, y: 84, width: 90, height: 10, zIndex: 4, fontSize: 22 },
    ],
  },
  {
    id: 'tmpl-tp-doces',
    name: 'Toppers para Doces (Kit 20un)',
    category: 'Topos',
    description: 'Mini tags recortadas no formato dos personagens para palitos de docinhos',
    dimensionsMm: '38 x 38 mm cada',
    recommendedPaper: 'Offset 180g',
    cutLineColor: '#EF4444',
    creaseLineColor: '#3B82F6',
    defaultPhrase: 'Viva!',
    hasCutLine: true,
    hasCreaseLine: false,
    zones: [
      { id: 'z-bg', type: 'background', x: 0, y: 0, width: 100, height: 100, zIndex: 1 },
      { id: 'z-char', type: 'character', x: 15, y: 15, width: 70, height: 70, zIndex: 3 },
    ],
  },

  // 3. ADESIVOS
  {
    id: 'tmpl-ad-redondo',
    name: 'Adesivo Redondo (5x5cm)',
    category: 'Adesivos',
    description: 'Adesivo circular para pirulitos, latinhas e fechamento de sacolas',
    dimensionsMm: '50 x 50 mm',
    recommendedPaper: 'Papel Adesivo Glossy 135g',
    cutLineColor: '#EF4444',
    creaseLineColor: '#3B82F6',
    defaultPhrase: 'Com carinho',
    hasCutLine: true,
    hasCreaseLine: false,
    zones: [
      { id: 'z-bg', type: 'background', x: 0, y: 0, width: 100, height: 100, zIndex: 1 },
      { id: 'z-char', type: 'character', x: 25, y: 15, width: 50, height: 50, zIndex: 3 },
      { id: 'z-name', type: 'name', x: 10, y: 68, width: 80, height: 12, zIndex: 4, fontSize: 18 },
      { id: 'z-age', type: 'age', x: 10, y: 80, width: 80, height: 10, zIndex: 4, fontSize: 12 },
    ],
  },
  {
    id: 'tmpl-ad-quadrado',
    name: 'Adesivo Quadrado (5x5cm)',
    category: 'Adesivos',
    description: 'Etiqueta quadrada multiuso para caixinhas e presentes',
    dimensionsMm: '50 x 50 mm',
    recommendedPaper: 'Papel Adesivo Glossy 135g',
    cutLineColor: '#EF4444',
    creaseLineColor: '#3B82F6',
    defaultPhrase: 'Aniversário Especial',
    hasCutLine: true,
    hasCreaseLine: false,
    zones: [
      { id: 'z-bg', type: 'background', x: 0, y: 0, width: 100, height: 100, zIndex: 1 },
      { id: 'z-char', type: 'character', x: 25, y: 15, width: 50, height: 50, zIndex: 3 },
      { id: 'z-name', type: 'name', x: 10, y: 68, width: 80, height: 12, zIndex: 4, fontSize: 18 },
      { id: 'z-age', type: 'age', x: 10, y: 80, width: 80, height: 10, zIndex: 4, fontSize: 12 },
    ],
  },

  // 4. PAPELARIA
  {
    id: 'tmpl-pp-convite-fisico',
    name: 'Convite Impresso com Envelope',
    category: 'Papelaria',
    description: 'Convite dobrável de luxo com detalhes em relevo e aba decorada',
    dimensionsMm: '100 x 150 mm',
    recommendedPaper: 'Offset 240g ou Papel Telado 220g',
    cutLineColor: '#EF4444',
    creaseLineColor: '#3B82F6',
    defaultPhrase: 'Você é nosso convidado especial!',
    hasCutLine: true,
    hasCreaseLine: true,
    zones: [
      { id: 'z-bg', type: 'background', x: 0, y: 0, width: 100, height: 100, zIndex: 1 },
      { id: 'z-frame', type: 'frame', x: 10, y: 10, width: 80, height: 80, zIndex: 2 },
      { id: 'z-char', type: 'character', x: 30, y: 18, width: 40, height: 35, zIndex: 3 },
      { id: 'z-name', type: 'name', x: 10, y: 55, width: 80, height: 12, zIndex: 4, fontSize: 26 },
      { id: 'z-age', type: 'age', x: 10, y: 68, width: 80, height: 8, zIndex: 4, fontSize: 16 },
      { id: 'z-text', type: 'text', x: 10, y: 78, width: 80, height: 15, zIndex: 4, fontSize: 13 },
    ],
  },
  {
    id: 'tmpl-pp-convite-digital',
    name: 'Convite Digital (Proporção 9:16)',
    category: 'Papelaria',
    description: 'Arte digital em altíssima resolução otimizada para WhatsApp e Instagram Stories',
    dimensionsMm: '1080 x 1920 px',
    recommendedPaper: 'Arquivo Digital (PNG 1080x1920px)',
    cutLineColor: '#000000',
    creaseLineColor: '#000000',
    defaultPhrase: 'Venha comemorar conosco!',
    hasCutLine: false,
    hasCreaseLine: false,
    zones: [
      { id: 'z-bg', type: 'background', x: 0, y: 0, width: 100, height: 100, zIndex: 1 },
      { id: 'z-frame', type: 'frame', x: 8, y: 8, width: 84, height: 84, zIndex: 2 },
      { id: 'z-char', type: 'character', x: 25, y: 15, width: 50, height: 35, zIndex: 3 },
      { id: 'z-name', type: 'name', x: 5, y: 52, width: 90, height: 12, zIndex: 4, fontSize: 30 },
      { id: 'z-age', type: 'age', x: 5, y: 65, width: 90, height: 8, zIndex: 4, fontSize: 20 },
      { id: 'z-text', type: 'text', x: 10, y: 75, width: 80, height: 15, zIndex: 4, fontSize: 16 },
    ],
  },
  {
    id: 'tmpl-pp-tag-agradecimento',
    name: 'Tag de Agradecimento com Furo',
    category: 'Papelaria',
    description: 'Tag recortada com furo de 4mm para amarrar em sacolinhas e caixas',
    dimensionsMm: '45 x 65 mm',
    recommendedPaper: 'Offset 240g',
    cutLineColor: '#EF4444',
    creaseLineColor: '#3B82F6',
    defaultPhrase: 'Sua presença deixou nossa festa mais doce!',
    hasCutLine: true,
    hasCreaseLine: false,
    zones: [
      { id: 'z-bg', type: 'background', x: 0, y: 0, width: 100, height: 100, zIndex: 1 },
      { id: 'z-char', type: 'character', x: 30, y: 20, width: 40, height: 40, zIndex: 3 },
      { id: 'z-name', type: 'name', x: 10, y: 62, width: 80, height: 10, zIndex: 4, fontSize: 18 },
      { id: 'z-text', type: 'text', x: 10, y: 74, width: 80, height: 18, zIndex: 4, fontSize: 11 },
    ],
  },
  {
    id: 'tmpl-pp-bandeirola',
    name: 'Bandeirola de Nome (Letra a Letra)',
    category: 'Papelaria',
    description: 'Bandeirinhas em formato de flâmula recortadas com as letras do nome',
    dimensionsMm: '140 x 190 mm cada',
    recommendedPaper: 'Offset 180g ou Lamicote 250g',
    cutLineColor: '#EF4444',
    creaseLineColor: '#3B82F6',
    defaultPhrase: 'PARABÉNS',
    hasCutLine: true,
    hasCreaseLine: false,
    zones: [
      { id: 'z-bg', type: 'background', x: 0, y: 0, width: 100, height: 100, zIndex: 1 },
      { id: 'z-frame', type: 'frame', x: 15, y: 20, width: 70, height: 60, zIndex: 2 },
      { id: 'z-name', type: 'name', x: 10, y: 35, width: 80, height: 35, zIndex: 4, fontSize: 48 },
    ],
  },

  // 5. ENCADERNAÇÃO
  {
    id: 'tmpl-ec-caderno',
    name: 'Caderno de Anotações (Capa Dura)',
    category: 'Encadernacao',
    description: 'Arte para Capa, Contracapa e Lombada com margem de vira (15mm) e zona Wire-o',
    dimensionsMm: 'A5 (155 x 215 mm Capa)',
    recommendedPaper: 'Papel Adesivo Glossy + Papelão Cinza 1.9mm',
    cutLineColor: '#EF4444',
    creaseLineColor: '#10B981',
    defaultPhrase: 'Minhas Memórias',
    hasCutLine: true,
    hasCreaseLine: true,
    zones: [
      { id: 'z-bg', type: 'background', x: 0, y: 0, width: 100, height: 100, zIndex: 1 },
      { id: 'z-frame', type: 'frame', x: 15, y: 20, width: 70, height: 65, zIndex: 2 },
      { id: 'z-char', type: 'character', x: 30, y: 28, width: 40, height: 38, zIndex: 3 },
      { id: 'z-name', type: 'name', x: 10, y: 68, width: 80, height: 12, zIndex: 4, fontSize: 26 },
      { id: 'z-age', type: 'age', x: 10, y: 82, width: 80, height: 8, zIndex: 4, fontSize: 18 },
    ],
  },
  {
    id: 'tmpl-ec-agenda',
    name: 'Agenda / Livro de Recados',
    category: 'Encadernacao',
    description: 'Livro de recados dos convidados para guardar mensagens e fotos',
    dimensionsMm: 'A5 (155 x 215 mm)',
    recommendedPaper: 'Papel Adesivo Glossy + Offset 120g Miolo',
    cutLineColor: '#EF4444',
    creaseLineColor: '#10B981',
    defaultPhrase: 'Mensagens dos Convidados',
    hasCutLine: true,
    hasCreaseLine: true,
    zones: [
      { id: 'z-bg', type: 'background', x: 0, y: 0, width: 100, height: 100, zIndex: 1 },
      { id: 'z-frame', type: 'frame', x: 15, y: 20, width: 70, height: 65, zIndex: 2 },
      { id: 'z-char', type: 'character', x: 30, y: 28, width: 40, height: 38, zIndex: 3 },
      { id: 'z-name', type: 'name', x: 10, y: 68, width: 80, height: 12, zIndex: 4, fontSize: 26 },
      { id: 'z-text', type: 'text', x: 10, y: 82, width: 80, height: 10, zIndex: 4, fontSize: 14 },
    ],
  },
];

/**
 * Options for Template Engine mapping
 */
export interface TemplateEngineOptions {
  includeEncadernacao?: boolean;
  selectedTemplateIds?: string[];
  overrideName?: string;
}

/**
 * Motor de Templates / Template Engine
 * Recebe o JSON output do Diretor Criativo, seleciona o template adequado
 * e mapeia os campos 'background', 'character', 'name' e 'ornaments' nos placeholders (zones),
 * garantindo que as dimensões da faca de corte original (dimensionsMm, corte/vinco) permaneçam inalteradas.
 */
export class TemplateEngine {
  public static mapCreativeDirectorOutputToTemplates(
    brief: CreativeDirectorBrief,
    assetsMap: Record<string, AssetItem> = {},
    options: TemplateEngineOptions = {}
  ): ComposedItem[] {
    const { includeEncadernacao = true, selectedTemplateIds, overrideName } = options;

    // 1. Extração dos campos chave do JSON do Diretor Criativo
    const nameText =
      overrideName ||
      brief.name ||
      brief.frasesPersonalizadas?.[0] ||
      'Aniversariante';

    const bgValue = brief.background;
    const charValue = brief.character;
    const ornamentsList = brief.ornaments || brief.elementos || [];

    // 2. Seleção dos templates apropriados
    let candidateTemplates = STATIONERY_TEMPLATES;
    if (selectedTemplateIds && selectedTemplateIds.length > 0) {
      candidateTemplates = candidateTemplates.filter((t) => selectedTemplateIds.includes(t.id));
    } else if (!includeEncadernacao) {
      candidateTemplates = candidateTemplates.filter((t) => t.category !== 'Encadernacao');
    }

    // 3. Mapeamento nos placeholders mantendo dimensões originais intactas
    return candidateTemplates.map((tmpl) => {
      const mappedZones: SmartZone[] = tmpl.zones.map((z, idx) => {
        const zoneCopy: SmartZone = { ...z };

        if (z.type === 'background') {
          // Placeholder 'background'
          if (bgValue && (bgValue.startsWith('http') || bgValue.startsWith('data:'))) {
            zoneCopy.assetUrl = bgValue;
          } else {
            const bgAsset = Object.values(assetsMap).find((a) => a.category === 'Fundos');
            if (bgAsset) zoneCopy.assetId = bgAsset.id;
          }
        } else if (z.type === 'character') {
          // Placeholder 'character'
          if (charValue && (charValue.startsWith('http') || charValue.startsWith('data:'))) {
            zoneCopy.assetUrl = charValue;
          } else {
            const charAsset = Object.values(assetsMap).find((a) => a.category === 'Personagens');
            if (charAsset) zoneCopy.assetId = charAsset.id;
          }
        } else if (z.type === 'name') {
          // Placeholder 'name'
          zoneCopy.customText = nameText;
          zoneCopy.fontFamily = brief.fontes?.[0] || 'Playfair Display';
          zoneCopy.color = brief.paleta?.[brief.paleta.length - 1] || '#1E1B4B';
        } else if (z.type === 'decor') {
          // Placeholder 'ornaments'
          const ornamentItem = ornamentsList[idx % ornamentsList.length];
          if (ornamentItem && (ornamentItem.startsWith('http') || ornamentItem.startsWith('data:'))) {
            zoneCopy.assetUrl = ornamentItem;
          } else {
            const decorAsset = Object.values(assetsMap).find((a) => a.category === 'Flores' || a.category === 'ElementosDecorativos');
            if (decorAsset) zoneCopy.assetId = decorAsset.id;
          }
        } else if (z.type === 'frame') {
          const frameAsset = Object.values(assetsMap).find((a) => a.category === 'Molduras');
          if (frameAsset) zoneCopy.assetId = frameAsset.id;
        } else if (z.type === 'age') {
          zoneCopy.customText = brief.phrases?.welcome || '1 Aninho';
          zoneCopy.fontFamily = brief.fontes?.[1] || 'Plus Jakarta Sans';
          zoneCopy.color = brief.paleta?.[2] || '#38BDF8';
        } else if (z.type === 'text') {
          zoneCopy.customText = brief.phrases?.thanks || tmpl.defaultPhrase;
          zoneCopy.fontFamily = brief.fontes?.[1] || 'Plus Jakarta Sans';
          zoneCopy.color = brief.paleta?.[brief.paleta.length - 1] || '#1E1B4B';
        }

        return zoneCopy;
      });

      // Renderização do preview mantendo o dieline (linhas de corte e vinco) intacto
      const previewSvgUrl = renderComposedItemSvg(tmpl, brief, mappedZones, assetsMap);

      return {
        id: `item-${tmpl.id}-${Date.now()}`,
        templateId: tmpl.id,
        name: tmpl.name,
        category: tmpl.category,
        description: tmpl.description,
        recommendedPaper: tmpl.recommendedPaper,
        // Dieline geometry dimensions & stroke colors STRICTLY UNCHANGED
        dimensionsMm: tmpl.dimensionsMm,
        cutLineColor: tmpl.cutLineColor,
        creaseLineColor: tmpl.creaseLineColor,
        customPhrase: tmpl.defaultPhrase,
        previewSvgUrl,
        zones: mappedZones,
        paletteUsed: brief.paleta,
        fontsUsed: brief.fontes,
      };
    });
  }
}

/**
 * Render smart zones into clean SVG string
 */
export function renderComposedItemSvg(
  template: StationeryTemplate,
  brief: CreativeDirectorBrief,
  zones: SmartZone[],
  assetsMap: Record<string, AssetItem>
): string {
  const primaryColor = brief.paleta[0] || '#F7B6D2';
  const secondaryColor = brief.paleta[1] || '#A78BFA';
  const accentColor = brief.paleta[2] || '#38BDF8';
  const darkTextColor = brief.paleta[brief.paleta.length - 1] || '#1E1B4B';

  const fontTitle = brief.fontes[0] || 'Playfair Display';
  const fontBody = brief.fontes[1] || 'Plus Jakarta Sans';

  const width = 400;
  const height = 400;

  let bgSvgContent = `<rect width="400" height="400" fill="#FFFDF8"/>`;
  let zoneElements: string[] = [];

  // Sort zones by zIndex
  const sortedZones = [...zones].sort((a, b) => (a.zIndex || 1) - (b.zIndex || 1));

  for (const z of sortedZones) {
    const leftPx = (z.x / 100) * width;
    const topPx = (z.y / 100) * height;
    const wPx = (z.width / 100) * width;
    const hPx = (z.height / 100) * height;

    if (z.type === 'background') {
      const bgAsset = z.assetId ? assetsMap[z.assetId] : null;
      const bgImgUrl = z.assetUrl || bgAsset?.imageUrl;
      if (bgImgUrl) {
        bgSvgContent = `<image href="${bgImgUrl}" x="0" y="0" width="400" height="400" preserveAspectRatio="xMidYMid slice"/>`;
      } else {
        bgSvgContent = `<rect width="400" height="400" fill="${primaryColor}" opacity="0.15"/>
        <circle cx="200" cy="200" r="180" fill="${secondaryColor}" opacity="0.1"/>`;
      }
    } else if (z.type === 'character') {
      const charAsset = z.assetId ? assetsMap[z.assetId] : null;
      const charImgUrl = z.assetUrl || charAsset?.imageUrl;
      if (charImgUrl) {
        zoneElements.push(
          `<image href="${charImgUrl}" x="${leftPx}" y="${topPx}" width="${wPx}" height="${hPx}" preserveAspectRatio="xMidYMid meet"/>`
        );
      } else {
        zoneElements.push(
          `<g transform="translate(${leftPx}, ${topPx})">
            <ellipse cx="${wPx / 2}" cy="${hPx / 2}" rx="${wPx / 2.2}" ry="${hPx / 2.2}" fill="${secondaryColor}" opacity="0.8"/>
            <text x="${wPx / 2}" y="${hPx / 2 + 6}" font-family="${fontBody}, sans-serif" font-size="16" font-weight="bold" fill="#FFFFFF" text-anchor="middle">${brief.tema}</text>
          </g>`
        );
      }
    } else if (z.type === 'frame') {
      const frameAsset = z.assetId ? assetsMap[z.assetId] : null;
      const frameImgUrl = z.assetUrl || frameAsset?.imageUrl;
      if (frameImgUrl) {
        zoneElements.push(
          `<image href="${frameImgUrl}" x="${leftPx}" y="${topPx}" width="${wPx}" height="${hPx}" preserveAspectRatio="xMidYMid meet"/>`
        );
      } else {
        zoneElements.push(
          `<rect x="${leftPx}" y="${topPx}" width="${wPx}" height="${hPx}" rx="16" fill="#FFFFFF" opacity="0.85" stroke="${accentColor}" stroke-width="3"/>`
        );
      }
    } else if (z.type === 'name') {
      const textVal = z.customText || brief.name || brief.frasesPersonalizadas?.[0] || 'NOME DA CRIANÇA';
      const color = z.color || darkTextColor;
      const fSize = z.fontSize || 26;
      const fontFamily = z.fontFamily || fontTitle;
      zoneElements.push(
        `<text x="${leftPx + wPx / 2}" y="${topPx + hPx / 1.5}" font-family="${fontFamily}, serif" font-size="${fSize}" font-weight="900" fill="${color}" text-anchor="middle">${textVal}</text>`
      );
    } else if (z.type === 'age') {
      const textVal = z.customText || brief.phrases?.welcome || '1 Aninho';
      const color = z.color || accentColor;
      const fSize = z.fontSize || 16;
      const fontFamily = z.fontFamily || fontBody;
      zoneElements.push(
        `<text x="${leftPx + wPx / 2}" y="${topPx + hPx / 1.5}" font-family="${fontFamily}, sans-serif" font-size="${fSize}" font-weight="bold" fill="${color}" text-anchor="middle">${textVal}</text>`
      );
    } else if (z.type === 'text') {
      const textVal = z.customText || brief.phrases?.thanks || template.defaultPhrase;
      const color = z.color || darkTextColor;
      const fSize = z.fontSize || 12;
      const fontFamily = z.fontFamily || fontBody;
      zoneElements.push(
        `<text x="${leftPx + wPx / 2}" y="${topPx + hPx / 1.5}" font-family="${fontFamily}, sans-serif" font-size="${fSize}" fill="${color}" text-anchor="middle">${textVal}</text>`
      );
    } else if (z.type === 'decor') {
      const decorAsset = z.assetId ? assetsMap[z.assetId] : null;
      const decorImgUrl = z.assetUrl || decorAsset?.imageUrl;
      if (decorImgUrl) {
        zoneElements.push(
          `<image href="${decorImgUrl}" x="${leftPx}" y="${topPx}" width="${wPx}" height="${hPx}" preserveAspectRatio="xMidYMid meet"/>`
        );
      }
    }
  }

  // Dieline cut & crease line overlay - strictly preserving original template dieline geometry
  let dielineOverlay = '';
  if (template.hasCutLine) {
    dielineOverlay += `<rect x="10" y="10" width="380" height="380" rx="12" fill="none" stroke="${template.cutLineColor}" stroke-width="2" stroke-dasharray="0"/>`;
  }
  if (template.hasCreaseLine) {
    dielineOverlay += `<line x1="10" y1="280" x2="390" y2="280" stroke="${template.creaseLineColor}" stroke-width="2" stroke-dasharray="6 4"/>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 400 400" width="400" height="400">
    <defs>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&amp;family=Plus+Jakarta+Sans:wght@600;800&amp;display=swap');
      </style>
    </defs>
    ${bgSvgContent}
    ${zoneElements.join('\n')}
    ${dielineOverlay}
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Interface para retorno da validação dos metadados do Diretor Criativo
 */
export interface CompositionMetadataValidation {
  isValid: boolean;
  missingFields: string[];
  warnings: string[];
  sanitizedBrief: CreativeDirectorBrief;
}

/**
 * Função de validação no Motor de Composição.
 * Verifica se os metadados recebidos do Diretor Criativo possuem todos os campos
 * necessários para preencher com precisão os placeholders dos templates de papelaria.
 */
export function validateCompositionMetadata(
  rawBrief: Partial<CreativeDirectorBrief> | null | undefined
): CompositionMetadataValidation {
  const missingFields: string[] = [];
  const warnings: string[] = [];

  if (!rawBrief) {
    missingFields.push('brief (Brief do Diretor Criativo ausente)');
  }

  const tema = rawBrief?.tema?.trim();
  if (!tema) {
    missingFields.push('tema');
  }

  const paleta = rawBrief?.paleta;
  if (!paleta || !Array.isArray(paleta) || paleta.length === 0) {
    missingFields.push('paleta');
  } else if (paleta.length < 2) {
    warnings.push('A paleta do Diretor Criativo possui apenas 1 cor. Adicionadas cores secundárias.');
  }

  const fontes = rawBrief?.fontes;
  if (!fontes || !Array.isArray(fontes) || fontes.length === 0) {
    missingFields.push('fontes');
  }

  const estilo = rawBrief?.estilo?.trim();
  if (!estilo) {
    missingFields.push('estilo');
  }

  const phrases = rawBrief?.phrases;
  if (!phrases) {
    missingFields.push('phrases (frases de boas-vindas, agradecimento, lembrancinha, convite)');
  } else {
    if (!phrases.thanks) warnings.push('Frase de agradecimento ("thanks") ausente.');
    if (!phrases.welcome) warnings.push('Frase de boas-vindas ("welcome") ausente.');
  }

  const elementos = rawBrief?.elementos;
  if (!elementos || !Array.isArray(elementos) || elementos.length === 0) {
    warnings.push('Nenhum elemento decorativo foi especificado no brief.');
  }

  // Sanitized Fallback Brief to prevent template rendering errors
  const sanitizedBrief: CreativeDirectorBrief = {
    tema: tema || 'Festa Infantil',
    name: rawBrief?.name || 'Aniversariante',
    background: rawBrief?.background || `Fundo para o tema ${tema || 'Festa Infantil'}`,
    character: rawBrief?.character || `Personagem do tema ${tema || 'Festa Infantil'}`,
    ornaments: rawBrief?.ornaments || rawBrief?.elementos || ['flores', 'molduras'],
    paleta:
      paleta && Array.isArray(paleta) && paleta.length > 0
        ? paleta
        : ['#4F46E5', '#10B981', '#F59E0B', '#EF4444'],
    estilo: estilo || 'Aquarela',
    fontes:
      fontes && Array.isArray(fontes) && fontes.length > 0
        ? fontes
        : ['Playfair Display', 'Plus Jakarta Sans'],
    efeitos: rawBrief?.efeitos || ['sombra_suave'],
    elementos: elementos || ['personagem', 'flores', 'moldura'],
    proporcaoPersonagem: rawBrief?.proporcaoPersonagem || 0.85,
    nivelLuxo: rawBrief?.nivelLuxo || 'padrao',
    phrases: {
      welcome: phrases?.welcome || 'Seja bem-vindo!',
      thanks: phrases?.thanks || 'Obrigado pela presença!',
      favor: phrases?.favor || 'Com carinho para você',
      invitation: phrases?.invitation || 'Venha comemorar conosco!',
    },
    frasesPersonalizadas: rawBrief?.frasesPersonalizadas || [],
  };

  return {
    isValid: missingFields.length === 0,
    missingFields,
    warnings,
    sanitizedBrief,
  };
}

/**
 * Module 4 - Composition Engine Execution
 * Assembles all products from templates and assigns smart zone assets using the TemplateEngine!
 */
export async function executeCompositionEngine(
  brief: CreativeDirectorBrief,
  includeEncadernacao: boolean = false
): Promise<{ composedItems: ComposedItem[]; selectedAssets: AssetItem[] }> {
  // Valida metadados do Diretor Criativo antes de compor os templates
  const validation = validateCompositionMetadata(brief);
  if (!validation.isValid) {
    console.warn('[Motor de Composição] Metadados incompletos do Diretor Criativo:', validation.missingFields);
  } else {
    console.log('[Motor de Composição] Metadados do Diretor Criativo 100% validados para os placeholders.');
  }

  const validBrief = validation.sanitizedBrief;

  // 1. Fetch / Resolve required assets from Module 2 (Smart Asset Library)
  const bgAssetRes = await globalSmartAssetLibrary.getOrGenerateAsset(validBrief, 'Fundos');
  const charAssetRes = await globalSmartAssetLibrary.getOrGenerateAsset(validBrief, 'Personagens');
  const frameAssetRes = await globalSmartAssetLibrary.getOrGenerateAsset(validBrief, 'Molduras');
  const flowerAssetRes = await globalSmartAssetLibrary.getOrGenerateAsset(validBrief, 'Flores');

  const selectedAssets: AssetItem[] = [
    bgAssetRes.asset,
    charAssetRes.asset,
    frameAssetRes.asset,
    flowerAssetRes.asset,
  ];

  const assetsMap: Record<string, AssetItem> = {
    [bgAssetRes.asset.id]: bgAssetRes.asset,
    [charAssetRes.asset.id]: charAssetRes.asset,
    [frameAssetRes.asset.id]: frameAssetRes.asset,
    [flowerAssetRes.asset.id]: flowerAssetRes.asset,
  };

  // 2. Mapeia o JSON do Diretor Criativo nos Templates usando o TemplateEngine
  const composedItems = TemplateEngine.mapCreativeDirectorOutputToTemplates(
    validBrief,
    assetsMap,
    { includeEncadernacao }
  );

  return { composedItems, selectedAssets };
}
