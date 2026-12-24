export type StyleOption =
  | 'Delicado'
  | 'Luxo'
  | 'Aquarela'
  | '3D'
  | 'Cute'
  | 'Minimalista'
  | 'Fofo'
  | 'Premium'
  | 'Cartoon'
  | 'Realista';

export type CollectionCategory =
  | 'Caixas'
  | 'Topos'
  | 'Adesivos'
  | 'Papelaria'
  | 'Encadernacao';

export interface CollectionItem {
  id: string;
  name: string;
  category: CollectionCategory;
  description: string;
  recommendedPaper: string;
  cutLineColor: string;
  creaseLineColor: string;
  customPhrase: string;
  dimensionsMm: string;
  customColors?: string[];
  customText?: string;
  iconName?: string;
}

export interface CollectionFormData {
  childName: string;
  childAge: string;
  theme: string;
  partyDate: string;
  colors: string;
  sex: string;
  style: StyleOption;
  description: string;
  includeEncadernacao: boolean;
  referenceImages: string[]; // Base64 data URLs
}

export interface CollectionIdentity {
  themeTitle: string;
  palette: string[];
  typography: {
    titleFont: string;
    bodyFont: string;
    style: string;
  };
  phrases: {
    welcome: string;
    thanks: string;
    favor: string;
    invitation: string;
  };
  keyElements: string[];
  mainMotifDescription: string;
}
