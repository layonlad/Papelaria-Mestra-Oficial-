/**
 * core/state/projectState.ts
 * Isolamento do estado de projeto para cada uma das 5 categorias de produto.
 */

import { BoxType, PaperSizeId, DesignState, TextLayer, ItemCategory } from '../../types';

export const DEFAULT_BASE_STATE: Omit<DesignState, 'boxType'> = {
  paperSize: 'A4',
  bleedMm: 3,
  userScale: 1.0,
  primaryColor: '#5A5A40',
  secondaryColor: '#89A47E',
  accentColor: '#D97724',
  bgColor: '#FAF6F0',
  customPatternImageUrl: null,
  imgOffsetX: 0,
  imgOffsetY: 0,
  imgScale: 100,
  imgRotation: 0,
  imgFlipH: false,
  artLayers: [],
  selectedArtLayerId: null,
  showRegistrationMarks: true,
  showLinesInPreview: true,
  includeLinesInPng: false,
  showGrid: false,
  snapToGrid: true,
  gridSizeMm: 5,
  textLayers: [],
  selectedLayerId: null,
  geminiPrompt: ''
};

export function createInitialStateForCategory(category: ItemCategory): DesignState {
  switch (category) {
    case 'embalagens-festas':
      return {
        ...DEFAULT_BASE_STATE,
        boxType: 'caixa-alca',
        geminiPrompt: 'dinossauros bebês aquarela com folhagens verdes pastel',
        textLayers: [
          {
            id: 'layer-1',
            text: 'LUCAS',
            fontFamily: "'Playfair Display', serif",
            fontSize: 26,
            fill: '#5A5A40',
            rotation: 0,
            bold: true,
            italic: false,
            stroke: true,
            strokeWidth: 2,
            x: 36,
            y: 142,
            type: 'text'
          },
          {
            id: 'layer-2',
            text: '1 ANINHO',
            fontFamily: "'Fredoka', sans-serif",
            fontSize: 14,
            fill: '#D97724',
            rotation: 0,
            bold: true,
            italic: false,
            stroke: true,
            strokeWidth: 1.5,
            x: 36,
            y: 156,
            type: 'number'
          }
        ],
        selectedLayerId: 'layer-1'
      };

    case 'encadernacao-papelaria':
      return {
        ...DEFAULT_BASE_STATE,
        boxType: 'capa-caderno-a5',
        primaryColor: '#3A5A40',
        secondaryColor: '#A4897E',
        accentColor: '#C97724',
        bgColor: '#FDFBF7',
        geminiPrompt: 'padrão botânico delicado com ramos e folhas em tons secos',
        textLayers: [
          {
            id: 'planner-title',
            text: 'MEU PLANNER 2026',
            fontFamily: "'Playfair Display', serif",
            fontSize: 22,
            fill: '#3A5A40',
            rotation: 0,
            bold: true,
            italic: false,
            stroke: true,
            strokeWidth: 2,
            x: 105,
            y: 120,
            type: 'text'
          }
        ],
        selectedLayerId: 'planner-title'
      };

    case 'unboxing-marca':
      return {
        ...DEFAULT_BASE_STATE,
        boxType: 'tag-produto',
        primaryColor: '#2B2B2B',
        secondaryColor: '#D4AF37',
        bgColor: '#FFFFFF',
        geminiPrompt: 'folhagem minimalista elegante dourada com fundo branco',
        textLayers: [
          {
            id: 'brand-tag',
            text: 'Feito com Amor',
            fontFamily: "'Pacifico', cursive",
            fontSize: 18,
            fill: '#D4AF37',
            rotation: 0,
            bold: false,
            italic: false,
            stroke: false,
            strokeWidth: 1,
            x: 25,
            y: 50,
            type: 'text'
          }
        ],
        selectedLayerId: 'brand-tag'
      };

    case 'acabamentos-especiais':
      return {
        ...DEFAULT_BASE_STATE,
        boxType: 'mascara-especial-foil',
        bgColor: '#FFFFFF',
        isMaskMode: true,
        geminiPrompt: 'borda floral rica e monograma central para hot stamping dourado',
        textLayers: [
          {
            id: 'mask-text',
            text: 'HOT STAMPING',
            fontFamily: "'Playfair Display', serif",
            fontSize: 28,
            fill: '#000000',
            rotation: 0,
            bold: true,
            italic: false,
            stroke: false,
            strokeWidth: 0,
            x: 105,
            y: 148,
            type: 'text',
            isMaskElement: true
          }
        ],
        selectedLayerId: 'mask-text'
      };

    case 'digital-interativo':
      return {
        ...DEFAULT_BASE_STATE,
        boxType: 'convite-digital-916',
        primaryColor: '#4A3B52',
        accentColor: '#D4AF37',
        bgColor: '#FAF5F8',
        geminiPrompt: 'flores de cerejeira aquarela em fundo degradê rosado',
        textLayers: [
          {
            id: 'digital-title',
            text: 'CONVITE ESPECIAL',
            fontFamily: "'Playfair Display', serif",
            fontSize: 20,
            fill: '#4A3B52',
            rotation: 0,
            bold: true,
            italic: false,
            stroke: true,
            strokeWidth: 1.5,
            x: 60,
            y: 60,
            type: 'text'
          },
          {
            id: 'digital-subtitle',
            text: 'Venha Comemorar Comigo!',
            fontFamily: "'Fredoka', sans-serif",
            fontSize: 14,
            fill: '#D4AF37',
            rotation: 0,
            bold: true,
            italic: false,
            stroke: false,
            strokeWidth: 0,
            x: 60,
            y: 80,
            type: 'text'
          }
        ],
        selectedLayerId: 'digital-title'
      };

    default:
      return {
        ...DEFAULT_BASE_STATE,
        boxType: 'caixa-alca'
      };
  }
}
