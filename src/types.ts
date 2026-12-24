export type ItemCategory =
  | 'embalagens-festas'
  | 'encadernacao-papelaria'
  | 'unboxing-marca'
  | 'acabamentos-especiais'
  | 'digital-interativo';

export type BoxType =
  // Embalagens & Festas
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
  // Encadernação Artesanal & Papelaria
  | 'capa-caderno-a5'
  | 'calendario-mesa'
  // Unboxing & Identidade de Marca
  | 'tag-produto'
  | 'cartao-agradecimento'
  | 'adesivo-lacre'
  // Acabamentos Especiais
  | 'mascara-especial-foil'
  // Convite Digital Interativo
  | 'convite-digital-916';

export type PaperSizeId = 'A4' | 'Carta' | 'A3';

export interface ColorPaletteItem {
  name: string;
  hex: string;
  cmyk: string;
}

export interface AnalysisReport {
  formatName: string;
  components: string[];
  technicalNotes: string;
  theme: string;
  colorPalette: ColorPaletteItem[];
  graphicElements: string[];
  panelMapping: {
    frontal: string;
    traseiro?: string;
    laterais: string;
    abaSuperior: string;
    abaCola: string;
    fundo: string;
  };
  stepByStepInstructions: string[];
  aiPatternPrompt: string;
}

export interface TextLayer {
  id: string;
  text: string;
  fontFamily: string;
  fontSize: number; // pt
  fill: string;
  rotation: number; // degrees -180 to 180
  bold: boolean;
  italic: boolean;
  stroke: boolean; // white outline/contour for contrast over pattern
  strokeWidth: number;
  x: number; // position in sheet coordinates (mm)
  y: number; // position in sheet coordinates (mm)
  type: 'text' | 'number';
  isMaskElement?: boolean; // If set, isolates for Hot Stamping / Verniz
}

export interface PanelConfig {
  id: string;
  name: string;
  description: string;
  recommendedContent: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
}

export interface DielineTemplate {
  id: BoxType;
  name: string;
  category: string;
  categoryId: ItemCategory;
  description: string;
  dimensions: string; // e.g., "10cm x 10cm x 15cm"
  paperRecommendation: string;
  svgPath: string;
  panels: PanelConfig[];
  cutLinesCount: number;
  creaseLinesCount: number;
  hasHandle: boolean;
  hasWindow: boolean;
  technicalGuide?: {
    bleedMm?: number;
    coverTurnMm?: number;
    wireOZoneMm?: number;
    spineWidthMm?: number;
    tagHoleMm?: number;
    safeMarginMm?: number;
    layerDepth?: string;
  };
}

export type BlendMode = 'normal' | 'multiply' | 'screen' | 'overlay' | 'darken' | 'lighten';
export type FadeEdgeEffect = 'none' | 'radial' | 'vignette' | 'linear-top' | 'linear-bottom' | 'linear-left' | 'linear-right';

export interface ArtLayer {
  id: string;
  name: string;
  url: string;
  x: number; // mm offset relative to mold center
  y: number; // mm offset relative to mold center
  scale: number; // 10 to 400 (%)
  rotation: number; // -180 to 180 (deg)
  flipH: boolean;
  flipV?: boolean;
  opacity: number; // 0.0 to 1.0 ("esmaecer a imagem")
  blendMode: BlendMode; // ("juntar uma na outra" / mesclagem)
  fadeEdge: FadeEdgeEffect; // ("esmaecer parte da imagem" / bordas suaves)
  fadeAmount: number; // 0 to 100 (%)
  visible: boolean;
  zIndex: number;
}

export interface DesignState {
  boxType: BoxType;
  paperSize: PaperSizeId;
  bleedMm: number; // 0, 3, 5
  userScale: number; // 0.5 to 1.2
  
  // Custom colors (used when no uploaded pattern or for accent elements)
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  bgColor: string;

  // Pattern image state (legacy / primary background art)
  customPatternImageUrl: string | null;
  imgOffsetX: number; // mm
  imgOffsetY: number; // mm
  imgScale: number; // 30 to 300 (%)
  imgRotation: number; // -180 to 180 (deg)
  imgFlipH: boolean;

  // Multi-Art Layers (Colocar mais de uma arte, ordenar, mesclar e esmaecer)
  artLayers: ArtLayer[];
  selectedArtLayerId: string | null;

  // Sheet & Cut settings
  showRegistrationMarks: boolean;
  showLinesInPreview: boolean;
  includeLinesInPng: boolean;
  showGrid?: boolean;
  snapToGrid?: boolean;
  gridSizeMm?: number;

  // Text / Number Layers
  textLayers: TextLayer[];
  selectedLayerId: string | 'pattern' | null;

  // AI Gemini Generation
  geminiPrompt: string;
  geminiApiKey?: string;

  // Extended Technical Settings for Paper Craft & Stationery
  spineWidthMm?: number; // Lombada para cadernos/fichários
  coverTurnMm?: number; // Vira da Capa Dura (padrão 15mm)
  wireOZoneMm?: number; // Margem de segurança de perfuração do Wire-O (padrão 20mm)
  
  // Special Mask Settings (Hot Stamping / Verniz Localizado)
  isMaskMode?: boolean;
  maskEffect?: 'foil-dourado' | 'verniz-localizado' | 'corte-laser' | 'lacre-cera';

  // Digital Invite Interactivity (9:16)
  inviteTitle?: string;
  inviteSubhead?: string;
  inviteDate?: string;
  inviteLocation?: string;
  rsvpUrl?: string;
  mapUrl?: string;
  giftsUrl?: string;

  // 3D Layer Topper
  topperLayersCount?: number;

  // Additional Display & Pattern settings
  showCreaseLines?: boolean;
  showCutLines?: boolean;
  patternType?: string;
  imgMode?: 'pattern' | '3d-avatar' | 'illustration' | 'vectordraw' | 'contain' | 'cover' | 'tile' | string;

  // Personalization settings
  themeName?: string;
  childName?: string;
  childAge?: string;
  extraText?: string;
  textColor?: string;
  nameFontSize?: number;
  nameFontFamily?: string;
  nameTextX?: number;
  nameTextY?: number;
  ageFontSize?: number;
  ageFontFamily?: string;
  ageTextX?: number;
  ageTextY?: number;
  extraTextFontSize?: number;
  extraTextFontFamily?: string;
  extraTextX?: number;
  extraTextY?: number;
}

export interface ThemePreset {
  id: string;
  name: string;
  category: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  bgColor: string;
  pattern: string;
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

