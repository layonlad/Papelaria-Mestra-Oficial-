import { AssetCategory, AssetItem, CreativeDirectorBrief } from './types';
import { generateAssetComponent } from './module3_AssetGenerator';

const STORAGE_KEY = 'papelaria_mestra_smart_asset_library_v1';

// Pre-seeded high quality SVG asset helpers
function createSvgDataUrl(svgString: string): string {
  try {
    if (typeof window !== 'undefined' && window.btoa) {
      return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svgString)))}`;
    }
  } catch (e) {
    // fallback
  }
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`;
}

// Built-in Seed Asset Generators
function generateSeedAssets(): AssetItem[] {
  const assets: AssetItem[] = [];

  // 1. Fundos
  const backgrounds = [
    { id: 'bg-dots-soft', name: 'Fundo Poá Delicado', style: 'aquarela', svg: `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="#FFF9FA"/><g fill="#F7B6D2" opacity="0.3"><circle cx="50" cy="50" r="12"/><circle cx="200" cy="50" r="12"/><circle cx="350" cy="50" r="12"/><circle cx="125" cy="150" r="10"/><circle cx="275" cy="150" r="10"/><circle cx="50" cy="250" r="12"/><circle cx="200" cy="250" r="12"/><circle cx="350" cy="250" r="12"/><circle cx="125" cy="350" r="10"/><circle cx="275" cy="350" r="10"/></g></svg>` },
    { id: 'bg-stripes-pastel', name: 'Fundo Listras Pastel', style: 'delicado', svg: `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="#F0Fdf4"/><path d="M0,0 L400,400 M-200,0 L400,600 M0,-200 L600,400 M0,100 L300,400 M100,0 L400,300" stroke="#A78BFA" stroke-width="24" opacity="0.15"/></svg>` },
    { id: 'bg-clouds-sky', name: 'Fundo Nuvens e Estrelas', style: 'cute 3D', svg: `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="#F0F9FF"/><g fill="#38BDF8" opacity="0.2"><circle cx="80" cy="80" r="30"/><circle cx="110" cy="80" r="25"/><circle cx="60" cy="85" r="20"/><path d="M300,200 Q320,180 340,200 T380,200 Z"/><path d="M100,300 Q120,280 140,300 T180,300 Z"/></g><g fill="#FDE047" opacity="0.4"><polygon points="300,60 304,72 316,74 307,82 310,94 300,87 290,94 293,82 284,74 296,72"/></g></svg>` },
  ];

  backgrounds.forEach((bg) => {
    assets.push({
      id: bg.id,
      name: bg.name,
      category: 'Fundos',
      theme: 'geral',
      palette: ['#F7B6D2', '#A78BFA', '#38BDF8', '#FDE047'],
      style: bg.style,
      luxuryLevel: 'premium',
      tags: ['fundo', 'estampa', 'pattern', 'papelaria'],
      imageUrl: createSvgDataUrl(bg.svg),
      source: 'library',
      createdAt: new Date().toISOString(),
    });
  });

  // 2. Molduras
  const frames = [
    { id: 'frame-gold-circle', name: 'Moldura Círculo Dourado 3D', svg: `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><circle cx="150" cy="150" r="130" fill="none" stroke="#F59E0B" stroke-width="8" opacity="0.8"/><circle cx="150" cy="150" r="120" fill="none" stroke="#FDE047" stroke-width="3" stroke-dasharray="6 6"/></svg>` },
    { id: 'frame-scallop-pink', name: 'Moldura Escalopada Rosa', svg: `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><circle cx="150" cy="150" r="135" fill="#F7B6D2" opacity="0.25"/><circle cx="150" cy="150" r="120" fill="#FFFFFF" stroke="#F472B6" stroke-width="4"/></svg>` },
  ];

  frames.forEach((f) => {
    assets.push({
      id: f.id,
      name: f.name,
      category: 'Molduras',
      theme: 'geral',
      palette: ['#F59E0B', '#FDE047', '#F7B6D2'],
      style: 'delicado',
      luxuryLevel: 'premium',
      tags: ['moldura', 'frame', 'borda', '3d'],
      imageUrl: createSvgDataUrl(f.svg),
      source: 'library',
      createdAt: new Date().toISOString(),
    });
  });

  // 3. Flores e Folhas
  const florals = [
    { id: 'flower-rose-watercolor', name: 'Rosa Aquarelada', category: 'Flores' as AssetCategory, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><g fill="#F472B6" opacity="0.85"><circle cx="100" cy="100" r="45"/><circle cx="85" cy="90" r="35" fill="#FB7185"/><circle cx="115" cy="95" r="30" fill="#F43F5E"/><circle cx="100" cy="115" r="35" fill="#FDA4AF"/><circle cx="100" cy="100" r="15" fill="#FFF1F2"/></g></svg>` },
    { id: 'leaf-tropical-green', name: 'Folha Tropical Costela de Adão', category: 'Folhas' as AssetCategory, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><path d="M100,20 Q150,80 140,160 Q100,180 60,160 Q50,80 100,20 Z" fill="#34D399" opacity="0.9"/><path d="M100,20 L100,180 M100,60 L130,80 M100,90 L60,110 M100,120 L135,140" stroke="#059669" stroke-width="4" stroke-linecap="round"/></svg>` },
  ];

  florals.forEach((fl) => {
    assets.push({
      id: fl.id,
      name: fl.name,
      category: fl.category,
      theme: 'geral',
      palette: ['#F472B6', '#34D399', '#059669'],
      style: 'aquarela',
      luxuryLevel: 'premium',
      tags: ['flor', 'folha', 'botanico', 'aquarela'],
      imageUrl: createSvgDataUrl(fl.svg),
      source: 'library',
      createdAt: new Date().toISOString(),
    });
  });

  // 4. Personagem Focal
  assets.push({
    id: 'char-focal-cute',
    name: 'Personagem Focal 3D Ilustrado',
    category: 'Personagens',
    theme: 'geral',
    palette: ['#F7B6D2', '#A78BFA', '#38BDF8'],
    style: 'cute 3D',
    luxuryLevel: 'premium',
    tags: ['personagem', 'focal', '3d', 'stitch', 'festa'],
    imageUrl: createSvgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><defs><linearGradient id="charGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#818CF8"/><stop offset="100%" stop-color="#C084FC"/></linearGradient></defs><circle cx="150" cy="140" r="85" fill="url(#charGrad)"/><ellipse cx="105" cy="70" rx="25" ry="50" fill="#818CF8" transform="rotate(-20 105 70)"/><ellipse cx="195" cy="70" rx="25" ry="50" fill="#818CF8" transform="rotate(20 195 70)"/><circle cx="120" cy="130" r="18" fill="#FFFFFF"/><circle cx="180" cy="130" r="18" fill="#FFFFFF"/><circle cx="122" cy="132" r="9" fill="#1E1B4B"/><circle cx="178" cy="132" r="9" fill="#1E1B4B"/><ellipse cx="150" cy="155" rx="14" ry="9" fill="#4338CA"/><path d="M125,175 Q150,195 175,175" fill="none" stroke="#1E1B4B" stroke-width="4" stroke-linecap="round"/></svg>`),
    source: 'library',
    createdAt: new Date().toISOString(),
  });

  // 5. Laço e Balão
  assets.push({
    id: 'bow-satin-pink',
    name: 'Laço de Cetim Rosa 3D',
    category: 'Laços',
    theme: 'geral',
    palette: ['#F472B6', '#FB7185'],
    style: 'cute 3D',
    luxuryLevel: 'premium',
    tags: ['laco', 'cetim', 'fita', 'festa'],
    imageUrl: createSvgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="150" viewBox="0 0 200 150"><path d="M100,65 Q60,10 20,45 Q15,85 100,75 Z" fill="#F472B6"/><path d="M100,65 Q140,10 180,45 Q185,85 100,75 Z" fill="#F472B6"/><circle cx="100" cy="70" r="18" fill="#FB7185"/><path d="M90,80 L70,135 L95,125 L100,80 Z" fill="#F472B6"/><path d="M110,80 L130,135 L105,125 L100,80 Z" fill="#F472B6"/></svg>`),
    source: 'library',
    createdAt: new Date().toISOString(),
  });

  assets.push({
    id: 'balloon-pastel-set',
    name: 'Balões Coloridos Pastel 3D',
    category: 'Balões',
    theme: 'geral',
    palette: ['#38BDF8', '#F7B6D2', '#FDE047'],
    style: 'cute 3D',
    luxuryLevel: 'premium',
    tags: ['balao', 'baloes', 'bexigas', 'festa'],
    imageUrl: createSvgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="250" viewBox="0 0 200 250"><g><ellipse cx="80" cy="90" rx="45" ry="55" fill="#38BDF8"/><polygon points="80,145 75,152 85,152" fill="#0284C7"/><path d="M80,152 Q85,180 80,220" stroke="#94A3B8" stroke-width="2" fill="none"/></g><g><ellipse cx="120" cy="80" rx="42" ry="52" fill="#F7B6D2"/><polygon points="120,132 115,139 125,139" fill="#DB2777"/><path d="M120,139 Q115,170 120,220" stroke="#94A3B8" stroke-width="2" fill="none"/></g></svg>`),
    source: 'library',
    createdAt: new Date().toISOString(),
  });

  return assets;
}

export class SmartAssetLibrary {
  private library: AssetItem[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.library = JSON.parse(stored);
      }
    } catch (e) {
      console.warn('[SmartAssetLibrary] Erro ao carregar do localStorage:', e);
    }

    if (this.library.length === 0) {
      this.library = generateSeedAssets();
      this.saveToStorage();
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.library));
    } catch (e) {
      console.warn('[SmartAssetLibrary] Erro ao salvar no localStorage:', e);
    }
  }

  public getLibraryCount(): number {
    return this.library.length;
  }

  public getAllAssets(): AssetItem[] {
    return [...this.library];
  }

  /**
   * Search existing library for matching assets by brief and category
   */
  public findAsset(brief: CreativeDirectorBrief, category: AssetCategory): AssetItem | null {
    const themeLower = brief.tema.toLowerCase();
    const styleLower = brief.estilo.toLowerCase();

    // 1. Exact theme & category match
    const exactMatch = this.library.find(
      (a) => a.category === category && a.theme.toLowerCase().includes(themeLower)
    );
    if (exactMatch) return exactMatch;

    // 2. Category & Style match
    const styleMatch = this.library.find(
      (a) => a.category === category && a.style.toLowerCase().includes(styleLower)
    );
    if (styleMatch) return styleMatch;

    // 3. Any match in category
    const categoryMatch = this.library.find((a) => a.category === category);
    if (categoryMatch) return categoryMatch;

    return null;
  }

  /**
   * Get or Generate Asset: Searches library first. If not found, calls Module 3 generator!
   */
  public async getOrGenerateAsset(
    brief: CreativeDirectorBrief,
    category: AssetCategory,
    componentName?: string
  ): Promise<{ asset: AssetItem; isNew: boolean }> {
    const existing = this.findAsset(brief, category);

    // If we have an exact or style match, prefer existing
    if (existing && existing.theme.toLowerCase().includes(brief.tema.toLowerCase())) {
      return { asset: existing, isNew: false };
    }

    // Otherwise, generate a fresh new asset via Module 3 (Asset Generator)
    console.log(`[SmartAssetLibrary] Elemento '${category}' não encontrado para o tema '${brief.tema}'. Solicitando geração via Módulo 3...`);
    const newAsset = await generateAssetComponent(brief, category, componentName);

    // Automatically store back to library for future reuse (Evolutive Library)
    this.saveAsset(newAsset);

    return { asset: newAsset, isNew: true };
  }

  public saveAsset(asset: AssetItem) {
    const exists = this.library.some((a) => a.id === asset.id);
    if (!exists) {
      this.library.unshift(asset);
      this.saveToStorage();
    }
  }
}

export const globalSmartAssetLibrary = new SmartAssetLibrary();
