export interface CreativeDirectorBrief {
  tema: string;
  name?: string;
  background?: string;
  character?: string;
  ornaments?: string[];
  paleta: string[];
  estilo: string;
  fontes: string[];
  efeitos: string[];
  elementos: string[];
  proporcaoPersonagem: number;
  nivelLuxo: 'economico' | 'padrao' | 'premium' | 'super_luxo';
  phrases: {
    welcome: string;
    thanks: string;
    favor: string;
    invitation: string;
  };
  frasesPersonalizadas?: string[];
}

export type AssetCategory =
  | 'Fundos'
  | 'Molduras'
  | 'Flores'
  | 'Folhas'
  | 'Balões'
  | 'Nuvens'
  | 'Personagens'
  | 'Laços'
  | 'Confetes'
  | 'Glitters'
  | 'Texturas'
  | 'Padrões'
  | 'Ícones'
  | 'Banners'
  | 'Faixas'
  | 'Etiquetas'
  | 'Sombras'
  | 'Brilhos'
  | 'ElementosDecorativos';

export interface AssetItem {
  id: string;
  name: string;
  category: AssetCategory;
  theme: string;
  palette: string[];
  style: string;
  luxuryLevel: string;
  tags: string[];
  imageUrl: string;
  source: 'library' | 'ai_generated';
  createdAt: string;
}

export interface SmartZone {
  id: string;
  type: 'character' | 'name' | 'age' | 'background' | 'decor' | 'frame' | 'text' | 'qr';
  x: number; // % relative to item width
  y: number; // % relative to item height
  width: number;
  height: number;
  zIndex?: number;
  assetId?: string;
  assetUrl?: string;
  customText?: string;
  fontFamily?: string;
  fontSize?: number;
  color?: string;
  rotation?: number;
  scale?: number;
  opacity?: number;
}

export interface StationeryTemplate {
  id: string;
  name: string;
  category: 'Caixas' | 'Topos' | 'Adesivos' | 'Papelaria' | 'Encadernacao';
  description: string;
  dimensionsMm: string;
  recommendedPaper: string;
  cutLineColor: string;
  creaseLineColor: string;
  defaultPhrase: string;
  zones: SmartZone[];
  hasCutLine: boolean;
  hasCreaseLine: boolean;
}

export interface ComposedItem {
  id: string;
  templateId: string;
  name: string;
  category: 'Caixas' | 'Topos' | 'Adesivos' | 'Papelaria' | 'Encadernacao';
  description: string;
  recommendedPaper: string;
  cutLineColor: string;
  creaseLineColor: string;
  dimensionsMm: string;
  customPhrase: string;
  previewSvgUrl: string;
  previewPngDataUrl?: string;
  zones: SmartZone[];
  paletteUsed: string[];
  fontsUsed: string[];
  modelPreset3D?: string;
}

export interface PipelineInput {
  childName: string;
  childAge: string;
  theme: string;
  partyDate?: string;
  colors?: string;
  sex?: string;
  style?: string;
  description?: string;
  referenceImages?: string[];
  includeEncadernacao?: boolean;
}

export interface PipelineOutput {
  brief: CreativeDirectorBrief;
  libraryStats: {
    assetsFound: number;
    assetsGenerated: number;
    totalInLibrary: number;
  };
  composedItems: ComposedItem[];
  selectedAssets: AssetItem[];
}
