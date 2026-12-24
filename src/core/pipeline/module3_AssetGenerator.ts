import { AssetCategory, AssetItem, CreativeDirectorBrief } from './types';

export async function generateAssetComponent(
  brief: CreativeDirectorBrief,
  category: AssetCategory,
  componentName?: string
): Promise<AssetItem> {
  const name = componentName || `${category} ${brief.tema}`;

  try {
    const response = await fetch('/api/generate-asset-component', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        theme: brief.tema,
        style: brief.estilo,
        palette: brief.paleta,
        category,
        componentName: name,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      if (data.success && data.imageUrl) {
        return {
          id: `gen-${category.toLowerCase()}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          name: `${name} (${brief.tema})`,
          category,
          theme: brief.tema,
          palette: brief.paleta,
          style: brief.estilo,
          luxuryLevel: brief.nivelLuxo,
          tags: [brief.tema.toLowerCase(), category.toLowerCase(), brief.estilo.toLowerCase(), 'gerado_ia'],
          imageUrl: data.imageUrl,
          source: 'ai_generated',
          createdAt: new Date().toISOString(),
        };
      }
    }
  } catch (err) {
    console.warn(`[AssetGeneratorAI] Erro ao conectar ao servidor para gerar asset '${category}':`, err);
  }

  // High Quality Procedural SVG Fallback if backend image generator is unavailable or rate limited
  const primaryColor = brief.paleta[0] || '#F7B6D2';
  const secondaryColor = brief.paleta[1] || '#A78BFA';
  const accentColor = brief.paleta[2] || '#38BDF8';
  const bgColor = brief.paleta[3] || '#FDE047';

  let svgContent = '';

  if (category === 'Personagens') {
    svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
      <defs>
        <radialGradient id="charG" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${primaryColor}"/>
          <stop offset="100%" stop-color="${secondaryColor}"/>
        </radialGradient>
      </defs>
      <circle cx="200" cy="180" r="110" fill="url(#charG)"/>
      <circle cx="150" cy="160" r="22" fill="#FFFFFF"/>
      <circle cx="250" cy="160" r="22" fill="#FFFFFF"/>
      <circle cx="155" cy="162" r="12" fill="#1E1B4B"/>
      <circle cx="245" cy="162" r="12" fill="#1E1B4B"/>
      <ellipse cx="200" cy="195" rx="18" ry="12" fill="#312E81"/>
      <path d="M165,220 Q200,250 235,220" fill="none" stroke="#1E1B4B" stroke-width="6" stroke-linecap="round"/>
      <circle cx="130" cy="200" r="18" fill="${primaryColor}" opacity="0.6"/>
      <circle cx="270" cy="200" r="18" fill="${primaryColor}" opacity="0.6"/>
      <text x="200" y="340" font-family="sans-serif" font-size="22" font-weight="bold" fill="${secondaryColor}" text-anchor="middle">${brief.tema.toUpperCase()}</text>
    </svg>`;
  } else if (category === 'Fundos' || category === 'Padrões' || category === 'Texturas') {
    svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
      <rect width="400" height="400" fill="#FFFDF8"/>
      <pattern id="pat" width="80" height="80" patternUnits="userSpaceOnUse">
        <circle cx="20" cy="20" r="10" fill="${primaryColor}" opacity="0.25"/>
        <circle cx="60" cy="60" r="14" fill="${secondaryColor}" opacity="0.2"/>
        <polygon points="60,20 64,30 74,32 66,38 68,48 60,42 52,48 54,38 46,32 56,30" fill="${accentColor}" opacity="0.3"/>
      </pattern>
      <rect width="400" height="400" fill="url(#pat)"/>
    </svg>`;
  } else if (category === 'Molduras') {
    svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
      <circle cx="200" cy="200" r="170" fill="none" stroke="${accentColor}" stroke-width="12" opacity="0.8"/>
      <circle cx="200" cy="200" r="152" fill="none" stroke="${primaryColor}" stroke-width="4" stroke-dasharray="10 8"/>
    </svg>`;
  } else {
    // General element fallback
    svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
      <circle cx="150" cy="150" r="120" fill="${primaryColor}" opacity="0.2"/>
      <path d="M150,50 L180,110 L250,120 L200,170 L210,240 L150,205 L90,240 L100,170 L50,120 L120,110 Z" fill="${secondaryColor}"/>
    </svg>`;
  }

  let dataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(svgContent)}`;
  try {
    if (typeof window !== 'undefined' && window.btoa) {
      dataUrl = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svgContent)))}`;
    }
  } catch (e) {
    // fallback
  }

  return {
    id: `gen-${category.toLowerCase()}-${Date.now()}`,
    name: `${name} (${brief.tema})`,
    category,
    theme: brief.tema,
    palette: brief.paleta,
    style: brief.estilo,
    luxuryLevel: brief.nivelLuxo,
    tags: [brief.tema.toLowerCase(), category.toLowerCase(), brief.estilo.toLowerCase(), 'gerado_ia'],
    imageUrl: dataUrl,
    source: 'ai_generated',
    createdAt: new Date().toISOString(),
  };
}
