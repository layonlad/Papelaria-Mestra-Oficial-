import { CreativeDirectorBrief, PipelineInput } from './types';

export async function executeCreativeDirector(input: PipelineInput): Promise<CreativeDirectorBrief> {
  try {
    const response = await fetch('/api/creative-director', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });

    if (response.ok) {
      const data = await response.json();
      if (data.success && data.brief) {
        return data.brief;
      }
    }
  } catch (err) {
    console.warn('[CreativeDirectorAI] Falha na comunicação com API, utilizando gerador algorítmico local:', err);
  }

  // Local fallback if server API call fails
  const theme = input.theme || 'Festa Encantada';
  const childName = input.childName || 'Aniversariante';
  const childAge = input.childAge || '1 Aninho';
  const style = input.style || 'cute 3D';

  const defaultColors = input.colors?.toLowerCase().includes('rosa')
    ? ['#F7B6D2', '#A78BFA', '#FDE047', '#E0E7FF', '#FFFFFF']
    : input.colors?.toLowerCase().includes('azul')
    ? ['#38BDF8', '#818CF8', '#FDE047', '#A7F3D0', '#FFFFFF']
    : ['#F7B6D2', '#A78BFA', '#38BDF8', '#FDE047', '#FFFFFF'];

  return {
    tema: theme,
    name: childName,
    background: `Fundo estilo ${style} com tons harmônicos do tema ${theme}`,
    character: `Personagem principal ${theme} em estilo ${style}`,
    ornaments: ['flores', 'folhas', 'balões', 'laços', 'molduras'],
    paleta: defaultColors,
    estilo: style,
    fontes: ['Playfair Display', 'Plus Jakarta Sans'],
    efeitos: ['glitter', 'aquarela', 'dourado'],
    elementos: ['flores', 'folhas', 'balões', 'laços', 'molduras'],
    proporcaoPersonagem: 0.45,
    nivelLuxo: 'premium',
    phrases: {
      welcome: `Bem-vindo aos ${childAge} de ${childName}!`,
      thanks: `Obrigado por celebrar os ${childAge} de ${childName} conosco!`,
      favor: `Com carinho, ${childName} - ${childAge}`,
      invitation: `Você é nosso convidado especial para os ${childAge} de ${childName}!`,
    },
    frasesPersonalizadas: [
      `Festa do(a) ${childName}`,
      `${childAge} de Pura Alegria`,
      `Um Dia Mágico para ${childName}`,
    ],
  };
}
