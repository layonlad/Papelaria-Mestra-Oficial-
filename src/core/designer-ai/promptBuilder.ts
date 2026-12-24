/**
 * core/designer-ai/promptBuilder.ts
 * Construtores de prompts especializados por categoria do produto.
 */

export interface FestaPromptInput {
  theme: string;
  childName?: string;
  childAge?: string;
  stylePreset?: string;
  colors?: { primary?: string; secondary?: string; accent?: string; bg?: string };
  reliefLayers?: boolean;
}

export function buildFestaPrompt(input: FestaPromptInput): string {
  const parts = [
    `Estampa e ilustrações para papelaria personalizada de festa. Tema: ${input.theme}.`,
    input.childName ? `Nome comemorativo: "${input.childName}".` : '',
    input.childAge ? `Idade comemorativa: "${input.childAge}".` : '',
    input.stylePreset ? `Estilo artístico: ${input.stylePreset}.` : 'Estilo aquarela pastel delicado.',
    input.reliefLayers ? 'Com elementos isolados para camadas de relevo 3D (aplique em fita banana).' : '',
    input.colors
      ? `Paleta de cores coordenadas: Principal ${input.colors.primary || ''}, Secundária ${input.colors.secondary || ''}, Fundo ${input.colors.bg || ''}.`
      : 'Cores vibrantes e alegres.',
    'Padrão contínuo e ilustrações limpas de alta qualidade para corte e impressão em Silhouette/Cricut.'
  ];
  return parts.filter(Boolean).join(' ');
}

export interface EncadernadaPromptInput {
  concept: string;
  spineWidthMm?: number;
  decorativeElements?: string;
  colors?: { primary?: string; secondary?: string; bg?: string };
}

export function buildEncadernadaPrompt(input: EncadernadaPromptInput): string {
  const parts = [
    `Estampa contínua refinada para capa de caderno, planner ou agenda A5. Conceito: ${input.concept}.`,
    input.spineWidthMm ? `Composição preparada para lombada de ${input.spineWidthMm}mm e margem de vira de 1.5cm.` : 'Margem de vira técnica de 1.5cm.',
    input.decorativeElements ? `Elementos decorativos: ${input.decorativeElements}.` : 'Padrão floral/geométrico elegante e sofisticado.',
    input.colors
      ? `Paleta de cores: ${input.colors.primary || ''}, ${input.colors.secondary || ''}, fundo ${input.colors.bg || ''}.`
      : 'Tons suaves e harmoniosos.',
    'Arte em alta resolução, sem textos na área do Wire-O/espiral.'
  ];
  return parts.filter(Boolean).join(' ');
}

export interface CorporativaPromptInput {
  niche: string;
  itemType: string;
  socials?: string;
  colors?: { primary?: string; secondary?: string; bg?: string };
}

export function buildCorporativaPrompt(input: CorporativaPromptInput): string {
  const parts = [
    `Design corporativo e elegante para embalagem/unboxing de marca. Nicho: ${input.niche}.`,
    `Tipo de item: ${input.itemType}.`,
    input.socials ? `Redes sociais / contato: ${input.socials}.` : '',
    input.colors ? `Cores institucionais: ${input.colors.primary || ''}, ${input.colors.bg || ''}.` : 'Visual moderno, limpo e profissional.',
    'Com espaço limpo e margem de segurança de corte para logotipo e frases de carinho ("Obrigado pela compra!").'
  ];
  return parts.filter(Boolean).join(' ');
}

export interface MascaraPromptInput {
  elementToMask: string;
  boxTypeName: string;
}

export function buildMascaraPrompt(input: MascaraPromptInput): string {
  return `Máscara técnica P&B para matriz de Hot Stamping / Foil / Verniz Localizado no molde ${input.boxTypeName}. Elementos em preto puro 100% (#000000) sobre fundo branco puro (#FFFFFF) sem degradês nem tons de cinza. Destaque: ${input.elementToMask}.`;
}

export interface DigitalPromptInput {
  eventName: string;
  dateTime?: string;
  location?: string;
  buttonsCTA?: string[];
  theme: string;
}

export function buildDigitalPrompt(input: DigitalPromptInput): string {
  const buttons = input.buttonsCTA?.length ? input.buttonsCTA.join(', ') : 'Confirmar Presença (RSVP), Localização no GPS, Lista de Presentes';
  return `Layout vertical 9:16 (1080×1920) para convite digital interativo de celular. Evento: "${input.eventName}". Tema/Estilo: ${input.theme}. Data/Local: ${input.dateTime || ''} ${input.location || ''}. Design elegante com 3 áreas para botões clicáveis: ${buttons}. Sem corte ou vinco de papel.`;
}
