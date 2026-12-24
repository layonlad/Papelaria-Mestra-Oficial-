import { DielineTemplate, ThemePreset, PlotterSetting } from '../types';

export const DIELINE_TEMPLATES: DielineTemplate[] = [
  {
    id: 'caixa-alca',
    name: 'Caixa Alça (Maletinha)',
    category: 'Caixas com Alça',
    categoryId: 'embalagens-festas',
    description: 'Caixa com alça circular articulada integrada no topo, 4 painéis verticais e aba de cola lateral.',
    dimensions: '12cm (L) x 8cm (P) x 16cm (A)',
    paperRecommendation: 'Papel Offset ou Fotográfico Matte 180g a 230g',
    cutLinesCount: 18,
    creaseLinesCount: 12,
    hasHandle: true,
    hasWindow: false,
    svgPath: 'caixa-alca',
    panels: [
      { id: 'front', name: 'Painel Frontal', description: 'Painel de destaque principal da embalagem', recommendedContent: 'Nome do aniversariante, idade e elemento principal do tema', x: 120, y: 150, width: 100, height: 120 },
      { id: 'back', name: 'Painel Traseiro', description: 'Painel posterior da caixa', recommendedContent: 'Frase de agradecimento ("Obrigado pela presença!"), logo do atelier ou padrão de fundo', x: 320, y: 150, width: 100, height: 120 },
      { id: 'side-left', name: 'Painel Lateral Esquerdo', description: 'Lateral esquerda com vincos articulados', recommendedContent: 'Estampa contínua do tema ou pequenos detalhes complementares', x: 20, y: 150, width: 100, height: 120 },
      { id: 'side-right', name: 'Painel Lateral Direito', description: 'Lateral direita com encaixe de dobra', recommendedContent: 'Estampa contínua ou padrão geométrico/botânico', x: 220, y: 150, width: 100, height: 120 },
      { id: 'handle-top', name: 'Aba Superior com Alça', description: 'Aba de fechamento com furo circular de alça', recommendedContent: 'Cor de fundo coordenada e elementos decorativos longe dos furos', x: 120, y: 30, width: 300, height: 120 },
      { id: 'glue-flap', name: 'Aba de Cola Lateral', description: 'Aba para fixação da lateral', recommendedContent: 'Deixar em BRANCO (sem impressão) para melhor aderência da cola líquida ou fita dupla face', x: 0, y: 150, width: 20, height: 120 },
      { id: 'bottom', name: 'Abas de Fundo', description: 'Sistema de travamento do fundo', recommendedContent: 'Cor sólida ou padrão sutil', x: 120, y: 270, width: 300, height: 80 }
    ]
  },
  {
    id: 'caixa-milk',
    name: 'Caixa Milk (Caixa de Leite)',
    category: 'Clássicos da Papelaria',
    categoryId: 'embalagens-festas',
    description: 'Formato clássico com fechamento superior tipo caixa de leite, 2 furos para laço de fita e vincos em V no topo.',
    dimensions: '6.5cm (L) x 6.5cm (P) x 13cm (A)',
    paperRecommendation: 'Papel Offset 180g ou Fotográfico Glossy/Matte 180g',
    cutLinesCount: 14,
    creaseLinesCount: 16,
    hasHandle: false,
    hasWindow: false,
    svgPath: 'caixa-milk',
    panels: [
      { id: 'front', name: 'Painel Frontal', description: 'Frente principal da Caixa Milk', recommendedContent: 'Personagem principal 3D, Nome e Idade', x: 100, y: 140, width: 90, height: 110 },
      { id: 'back', name: 'Painel Traseiro', description: 'Verso da caixa', recommendedContent: 'Mensagem de carinho e logo da papelaria', x: 280, y: 140, width: 90, height: 110 },
      { id: 'side-left', name: 'Lateral Esquerda', description: 'Lateral articulada', recommendedContent: 'Padrão seamless do tema', x: 10, y: 140, width: 90, height: 110 },
      { id: 'side-right', name: 'Lateral Direita', description: 'Lateral articulada', recommendedContent: 'Padrão seamless do tema', x: 190, y: 140, width: 90, height: 110 },
      { id: 'top-pinch', name: 'Topo Afunilado com Furos', description: 'Área dos vincos piramidais superiores', recommendedContent: 'Evitar elementos importantes, vincos pontilhados para dobra', x: 10, y: 30, width: 360, height: 110 },
      { id: 'glue-flap', name: 'Aba de Cola', description: 'Aba de junção lateral', recommendedContent: 'Mantenha sem tinta para colar perfeitamente com cola branca PVA ou Silicone', x: 370, y: 140, width: 15, height: 110 },
      { id: 'bottom', name: 'Encaixe do Fundo', description: 'Fundo de travamento automático', recommendedContent: 'Cor única ou estampa leve', x: 10, y: 250, width: 360, height: 60 }
    ]
  },
  {
    id: 'caixa-piramide',
    name: 'Caixa Pirâmide (Cone)',
    category: 'Especiais',
    categoryId: 'embalagens-festas',
    description: 'Caixa em formato piramidal com 4 faces triangulares que convergem no topo e base quadrada de suporte.',
    dimensions: '7cm (Base) x 7cm (Base) x 17cm (Altura)',
    paperRecommendation: 'Papel Offset 180g ou Papel Lamicote 250g (para detalhes)',
    cutLinesCount: 12,
    creaseLinesCount: 8,
    hasHandle: false,
    hasWindow: false,
    svgPath: 'caixa-piramide',
    panels: [
      { id: 'face-1', name: 'Face Principal (Frente)', description: 'Face frontal da pirâmide', recommendedContent: 'Nome em aplique 3D / Aplique de personagem e número de idade', x: 150, y: 80, width: 100, height: 180 },
      { id: 'face-2', name: 'Face Lateral Esquerda', description: 'Face inclinada esquerda', recommendedContent: 'Padrão de fundo e elementos suaves decorativos', x: 50, y: 80, width: 100, height: 180 },
      { id: 'face-3', name: 'Face Lateral Direita', description: 'Face inclinada direita', recommendedContent: 'Textura de fundo combinando com a paleta', x: 250, y: 80, width: 100, height: 180 },
      { id: 'face-4', name: 'Face Traseira', description: 'Face posterior', recommendedContent: 'Logotipo discreto e mensagem personalizada', x: 350, y: 80, width: 100, height: 180 },
      { id: 'base', name: 'Aba de Fechamento da Base', description: 'Fundo quadrado da pirâmide', recommendedContent: 'Aba de cola e travamento', x: 150, y: 260, width: 100, height: 100 }
    ]
  },
  {
    id: 'topo-de-bolo-3d',
    name: 'Topo de Bolo 3D / Cenográfico',
    category: 'Toppers & Relevo',
    categoryId: 'embalagens-festas',
    description: 'Arte em camadas separadas (fundo base, camada intermediária e destaque frontal com fita banana) para topo de bolo com hastes de suporte.',
    dimensions: '18cm (Largura) x 22cm (Altura Total)',
    paperRecommendation: 'Papel Lamicote Dourado 250g + Offset 180g em Camadas (Fita Banana 1.5mm e 3mm)',
    cutLinesCount: 14,
    creaseLinesCount: 2,
    hasHandle: false,
    hasWindow: false,
    svgPath: 'topo-de-bolo-3d',
    technicalGuide: {
      bleedMm: 3,
      safeMarginMm: 5,
      layerDepth: '3 Planos (Fundo Lamicote + Moldura Intermediária 1.5mm + Destaque Frontal Nome 3.0mm)'
    },
    panels: [
      { id: 'front-layer3', name: 'Camada 3 - Nome Frontal 3D', description: 'Elemento de maior destaque fixado com fita banana dupla (3mm)', recommendedContent: 'Nome do aniversariante em papel Lamicote / Colorplus sobressalente', x: 100, y: 80, width: 160, height: 60 },
      { id: 'mid-layer2', name: 'Camada 2 - Moldura Intermediária', description: 'Elemento intermediário fixado com fita banana simples (1.5mm)', recommendedContent: 'Personagens recortados e ramalhetes decorativos', x: 70, y: 50, width: 220, height: 140 },
      { id: 'base-layer1', name: 'Camada 1 - Base de Fundo / Banners', description: 'Placa base fixada diretamente no suporte', recommendedContent: 'Aquarela de fundo, estrelas/florestas e bandeirolas "Parabéns"', x: 50, y: 30, width: 260, height: 180 }
    ]
  },
  {
    id: 'capa-caderno-a5',
    name: 'Capa Dura Caderno / Planner A5',
    category: 'Encadernação Artesanal',
    categoryId: 'encadernacao-papelaria',
    description: 'Molde para revestimento de capa dura em papelão cinza (Horsemill), com Margem de Vira de 1.5cm (15mm) e Zona de Perfuração Wire-O de 2.0cm (20mm).',
    dimensions: '15.5cm (L) x 21.5cm (A) + 1.5cm Vira',
    paperRecommendation: 'Papel Fotográfico Adesivo 135g / Matte 180g + Laminação Bopp Brilho/Fosco',
    cutLinesCount: 8,
    creaseLinesCount: 4,
    hasHandle: false,
    hasWindow: false,
    svgPath: 'capa-caderno-a5',
    technicalGuide: {
      coverTurnMm: 15,
      wireOZoneMm: 20,
      bleedMm: 3,
      spineWidthMm: 15
    },
    panels: [
      { id: 'front-cover', name: 'Capa Frontal', description: 'Área visível da capa do caderno', recommendedContent: 'Título "Meu Planner 2026", Nome personalizado e Ilustração Focal', x: 45, y: 45, width: 155, height: 215 },
      { id: 'wire-o-zone', name: 'Zona de Perfuração Wire-O', description: 'Faixa livre de 20mm para os furos do espiral', recommendedContent: 'Evite rostos ou textos vitais nesta margem esquerda', x: 45, y: 45, width: 20, height: 215 },
      { id: 'turn-margin', name: 'Margem de Vira (1.5 cm)', description: 'Borda externa dobrada sobre o papelão', recommendedContent: 'Estampa contínua sem informações ou textos essenciais', x: 0, y: 0, width: 245, height: 305 }
    ]
  },
  {
    id: 'calendario-mesa',
    name: 'Calendário de Mesa (Tenda A5)',
    category: 'Encadernação & Rotina',
    categoryId: 'encadernacao-papelaria',
    description: 'Suporte triangular estilo tenda dobrável para mesa com vincos de base, furos no topo para garra Wire-O/Espiral e área para lâminas dos meses.',
    dimensions: '21cm (L) x 15cm (A) x 8cm (Base)',
    paperRecommendation: 'Papel Offset 240g ou Papelão Holler 1.9mm com Revestimento Adesivo',
    cutLinesCount: 10,
    creaseLinesCount: 6,
    hasHandle: false,
    hasWindow: false,
    svgPath: 'calendario-mesa',
    technicalGuide: {
      wireOZoneMm: 15,
      safeMarginMm: 5
    },
    panels: [
      { id: 'front-face', name: 'Face Frontal (Meses/Arte)', description: 'Face de exibição do mês e arte', recommendedContent: 'Grade mensal, ilustrações decorativas e frasinha motivacional', x: 20, y: 20, width: 210, height: 150 },
      { id: 'back-face', name: 'Face Traseira (Planejamento)', description: 'Verso com calendário anual ou logo', recommendedContent: 'Visão geral do ano, redes sociais e notas de rotina', x: 20, y: 170, width: 210, height: 150 },
      { id: 'tent-base', name: 'Base Dobrável de Suporte', description: 'Aba de sustentação da tenda', recommendedContent: 'Aba de encaixe com fita dupla face de alta fixação', x: 20, y: 320, width: 210, height: 80 }
    ]
  },
  {
    id: 'tag-produto',
    name: 'Tag de Produto com Furo',
    category: 'Unboxing & Branding',
    categoryId: 'unboxing-marca',
    description: 'Etiqueta/Tag de produto com furo de 1cm na parte superior central para fita ou cordão de sisal, margem de segurança de 5mm.',
    dimensions: '5cm (L) x 9cm (A)',
    paperRecommendation: 'Papel Kraft 240g / Offset 240g / Couché 300g com Verniz Localizado',
    cutLinesCount: 6,
    creaseLinesCount: 0,
    hasHandle: false,
    hasWindow: false,
    svgPath: 'tag-produto',
    technicalGuide: {
      tagHoleMm: 10,
      safeMarginMm: 5
    },
    panels: [
      { id: 'front-tag', name: 'Frente da Tag', description: 'Logotipo e mensagem da marca', recommendedContent: 'Logo centralizado, slogan "Feito à Mão com Amor" e redes sociais', x: 20, y: 20, width: 50, height: 90 },
      { id: 'tag-hole-area', name: 'Zona do Furo (10mm)', description: 'Furo central superior para cordão', recommendedContent: 'Mantenha livre de textos para não rasgar na perfuração', x: 40, y: 25, width: 10, height: 10 }
    ]
  },
  {
    id: 'cartao-agradecimento',
    name: 'Cartão de Agradecimento Unboxing',
    category: 'Unboxing & Branding',
    categoryId: 'unboxing-marca',
    description: 'Cartão de afeto para experiência de desembalagem (Unboxing) no formato A6/Postal, com mensagem especial e QR code de cupom.',
    dimensions: '10cm (L) x 15cm (A)',
    paperRecommendation: 'Papel Offset 240g / Couché 300g Soft Touch',
    cutLinesCount: 4,
    creaseLinesCount: 0,
    hasHandle: false,
    hasWindow: false,
    svgPath: 'cartao-agradecimento',
    technicalGuide: {
      safeMarginMm: 5,
      bleedMm: 3
    },
    panels: [
      { id: 'front-card', name: 'Frente do Cartão', description: 'Área nobre de mensagem de gratidão', recommendedContent: 'Mensagem "Que bom ter você aqui!", instruções de uso do produto e @redessociais', x: 20, y: 20, width: 100, height: 150 }
    ]
  },
  {
    id: 'adesivo-lacre',
    name: 'Adesivo de Vedação / Lacre de Caixa',
    category: 'Unboxing & Branding',
    categoryId: 'unboxing-marca',
    description: 'Selo/Lacre de segurança para caixas de envio, disponível em formato circular, escalopado ou faixa com picote de abertura.',
    dimensions: '6cm x 6cm (Circular) ou 4cm x 15cm (Faixa)',
    paperRecommendation: 'Papel Adesivo Glossy 135g com Corte Meio-Corte',
    cutLinesCount: 6,
    creaseLinesCount: 2,
    hasHandle: false,
    hasWindow: false,
    svgPath: 'adesivo-lacre',
    technicalGuide: {
      safeMarginMm: 4,
      bleedMm: 3
    },
    panels: [
      { id: 'seal-center', name: 'Centro do Lacre', description: 'Selo visual principal', recommendedContent: 'Ícone "Cuidado Conteúdo Frágil", "Cuidado Amor Dentro" e Logo', x: 20, y: 20, width: 60, height: 60 }
    ]
  },
  {
    id: 'mascara-especial-foil',
    name: 'Máscara Técnica de Acabamento (Foil / Verniz)',
    category: 'Efeitos Especiais',
    categoryId: 'acabamentos-especiais',
    description: 'Gera a MÁSCARA TÉCNICA ISOLADA em Preto Puro (#000000) sobre Branco (#FFFFFF) para registro perfeito em Hot Stamping, Foil Dourado, Verniz Localizado ou Corte Laser.',
    dimensions: 'Conforme Faca da Embalagem',
    paperRecommendation: 'Exportação Vetorial SVG / DXF / PNG 300DPI Alta Resolução',
    cutLinesCount: 0,
    creaseLinesCount: 0,
    hasHandle: false,
    hasWindow: false,
    svgPath: 'mascara-especial-foil',
    technicalGuide: {
      layerDepth: 'Saída Preto Puro (#000000) em Fundo Branco (#FFFFFF) para Matriz de Foil/Verniz'
    },
    panels: [
      { id: 'mask-panel', name: 'Máscara de Acabamento', description: 'Área com 100% de contraste para matriz gráfica', recommendedContent: 'Nomes, vetores ornamentais e monogramas isolados', x: 0, y: 0, width: 210, height: 297 }
    ]
  },
  {
    id: 'convite-digital-916',
    name: 'Convite Digital Interativo (9:16)',
    category: 'Digital Interativo',
    categoryId: 'digital-interativo',
    description: 'Convite visual em formato vertical mobile (1080x1920px / 9:16) com botões clicáveis de toque no terço inferior (Confirmar Presença, Local/Mapa, Lista de Presentes).',
    dimensions: '1080px (L) x 1920px (A) - Formato Tela 9:16',
    paperRecommendation: 'Arquivo Digital PDF Interativo com Hyperlinks / Imagem para WhatsApp',
    cutLinesCount: 0,
    creaseLinesCount: 0,
    hasHandle: false,
    hasWindow: false,
    svgPath: 'convite-digital-916',
    technicalGuide: {
      safeMarginMm: 10,
      layerDepth: 'Terço inferior dedicado para Botões Clicáveis (Confirmar, Mapa, Presentes)'
    },
    panels: [
      { id: 'top-header', name: 'Topo Visual / Título', description: 'Identidade e titular do evento', recommendedContent: 'Monograma, "Venha comemorar os 2 aninhos de...", foto ou arte central', x: 10, y: 20, width: 190, height: 120 },
      { id: 'event-details', name: 'Centro - Dados do Evento', description: 'Informações principais', recommendedContent: 'Data, Horário e Nome do Local', x: 10, y: 150, width: 190, height: 60 },
      { id: 'cta-buttons', name: 'Terço Inferior - Botões Clicáveis', description: 'Zona de interação por toque no celular', recommendedContent: 'Botão 1: Confirmar Presença | Botão 2: Ver no Mapa | Botão 3: Lista de Presentes', x: 10, y: 220, width: 190, height: 60 }
    ]
  },
  {
    id: 'caixa-sushi',
    name: 'Caixa Sushi com Alça',
    category: 'Especiais',
    categoryId: 'embalagens-festas',
    description: 'Caixa com base mais larga, topo afunilado com trava de encaixe de papel e apliques sobrepostos.',
    dimensions: '7cm x 6cm x 9cm',
    paperRecommendation: 'Papel Offset 180g / Papel Fotográfico Matte',
    cutLinesCount: 16,
    creaseLinesCount: 14,
    hasHandle: true,
    hasWindow: false,
    svgPath: 'caixa-sushi',
    panels: [
      { id: 'front', name: 'Painel Frontal', description: 'Frente afunilada', recommendedContent: 'Aplique em camada dupla (Shaker ou 3D) com nome', x: 110, y: 120, width: 80, height: 100 },
      { id: 'back', name: 'Painel Traseiro', description: 'Traseira da Caixa Sushi', recommendedContent: 'Estampa e agradecimento', x: 270, y: 120, width: 80, height: 100 },
      { id: 'sides', name: 'Painéis Laterais', description: 'Laterais com inclinação geométrica', recommendedContent: 'Padrão geométrico suave', x: 30, y: 120, width: 80, height: 100 },
      { id: 'top-lock', name: 'Aba de Trava Superior', description: 'Encaixe em formato de presilha', recommendedContent: 'Cor contrastante ou estampa pontilhada', x: 110, y: 20, width: 240, height: 100 }
    ]
  },
  {
    id: 'caixa-bala',
    name: 'Caixa Bala (Candy Box)',
    category: 'Tubulares',
    categoryId: 'embalagens-festas',
    description: 'Caixa sextavada com extremidades franzidas vazadas com vincos sanfonados para amarração com fitas de cetim.',
    dimensions: '16cm (Comprimento Total) x 5.5cm (Largura Corpo)',
    paperRecommendation: 'Papel Offset 180g (fácil de dobrar nos vincos de amarração)',
    cutLinesCount: 22,
    creaseLinesCount: 24,
    hasHandle: false,
    hasWindow: true,
    svgPath: 'caixa-bala',
    panels: [
      { id: 'center-front', name: 'Corpo Central - Frente', description: 'Painel hexagonal central principal', recommendedContent: 'Nome do aniversariante e aplique do tema', x: 130, y: 120, width: 140, height: 80 },
      { id: 'twist-left', name: 'Sanfona de Amarração Esquerda', description: 'Área com recortes losango para franzir', recommendedContent: 'Cor de fundo sólida para facilitar visualização dos vincos', x: 20, y: 120, width: 110, height: 80 },
      { id: 'twist-right', name: 'Sanfona de Amarração Direita', description: 'Área recortada para amarração de laço', recommendedContent: 'Padrão sutil ou cor coordenada', x: 270, y: 120, width: 110, height: 80 }
    ]
  },
  {
    id: 'caixa-bis-duplo',
    name: 'Porta Bis Duplo',
    category: 'Lembrancinhas Básicas',
    categoryId: 'embalagens-festas',
    description: 'Suporte compacto dobrável projetado especificamente para acomodar dois chocolates do tipo Bis.',
    dimensions: '5.5cm x 3.8cm x 3.8cm',
    paperRecommendation: 'Papel Fotográfico Matte ou Offset 180g',
    cutLinesCount: 10,
    creaseLinesCount: 8,
    hasHandle: false,
    hasWindow: false,
    svgPath: 'caixa-bis-duplo',
    panels: [
      { id: 'front', name: 'Frente do Porta Bis', description: 'Área frontal de exibição do tema', recommendedContent: 'Personagem em aplique 3D sobressalente', x: 100, y: 100, width: 80, height: 60 },
      { id: 'base', name: 'Base do Encaixe', description: 'Base onde os doces apoiam', recommendedContent: 'Estampa contínua', x: 100, y: 160, width: 80, height: 60 }
    ]
  },
  {
    id: 'caixa-cubo',
    name: 'Caixa Cubo com Alça',
    category: 'Caixas com Alça',
    categoryId: 'embalagens-festas',
    description: 'Cubo geométrico perfeito de 6 faces simétricas com fecho de alça integrada na tampa superior.',
    dimensions: '8cm x 8cm x 8cm',
    paperRecommendation: 'Papel Offset 180g ou Papel Kraft 200g',
    cutLinesCount: 16,
    creaseLinesCount: 14,
    hasHandle: true,
    hasWindow: false,
    svgPath: 'caixa-cubo',
    panels: [
      { id: 'front', name: 'Face Frontal', description: 'Face frontal do cubo', recommendedContent: 'Nome, idade e arte focal', x: 120, y: 120, width: 80, height: 80 },
      { id: 'top-handle', name: 'Alça do Cubo', description: 'Encaixe superior da alça', recommendedContent: 'Textura coordenada sem detalhes vitais', x: 120, y: 40, width: 80, height: 80 }
    ]
  },
  {
    id: 'caixa-coracao',
    name: 'Caixa com Fecho Coração',
    category: 'Especiais',
    categoryId: 'embalagens-festas',
    description: 'Caixa sofisticada onde as duas abas da tampa se entrelaçam formando um meio coração recortado no topo.',
    dimensions: '7.5cm x 7.5cm x 10cm',
    paperRecommendation: 'Papel Fotográfico Matte 230g ou Lamicote Ouro 250g',
    cutLinesCount: 20,
    creaseLinesCount: 14,
    hasHandle: true,
    hasWindow: false,
    svgPath: 'caixa-coracao',
    panels: [
      { id: 'front', name: 'Painel Frontal', description: 'Frente sob a trava de coração', recommendedContent: 'Iniciais, Nome ou Frase Especial', x: 120, y: 130, width: 90, height: 90 },
      { id: 'heart-top', name: 'Abas de Coração Intertravadas', description: 'Fechamento superior em formato de coração', recommendedContent: 'Cor vibrante da paleta ou textura de brilho/lamicote', x: 120, y: 30, width: 180, height: 100 }
    ]
  },
  {
    id: 'caixa-canudo',
    name: 'Caixa Canudo',
    category: 'Especiais',
    categoryId: 'embalagens-festas',
    description: 'Caixa alongada com encaixe superior e furo central para canudo decorativo de papel com aplique topper.',
    dimensions: '5.8cm x 5.8cm x 12cm',
    paperRecommendation: 'Papel Offset 180g ou Fotográfico Matte 230g',
    cutLinesCount: 16,
    creaseLinesCount: 14,
    hasHandle: false,
    hasWindow: true,
    svgPath: 'caixa-canudo',
    panels: [
      { id: 'front', name: 'Painel Frontal', description: 'Frente da caixa canudo', recommendedContent: 'Nome do aniversariante e aplique do tema', x: 100, y: 120, width: 80, height: 110 },
      { id: 'back', name: 'Painel Traseiro', description: 'Traseira da caixa canudo', recommendedContent: 'Padrão contínuo e idade', x: 260, y: 120, width: 80, height: 110 }
    ]
  },
  {
    id: 'caixa-maleta-redonda',
    name: 'Maleta Redonda',
    category: 'Caixas com Alça',
    categoryId: 'embalagens-festas',
    description: 'Caixa em formato semicircular / maletinha redonda com abas abobadadas e alça anatômica no topo.',
    dimensions: '11cm (L) x 5cm (P) x 13cm (A)',
    paperRecommendation: 'Papel Offset 240g ou Fotográfico Matte 230g',
    cutLinesCount: 18,
    creaseLinesCount: 12,
    hasHandle: true,
    hasWindow: false,
    svgPath: 'caixa-maleta-redonda',
    panels: [
      { id: 'front', name: 'Frente Arredondada', description: 'Destaque frontal semicircular', recommendedContent: 'Personagem principal e nome em destaque', x: 100, y: 100, width: 100, height: 110 },
      { id: 'back', name: 'Traseira Arredondada', description: 'Painel posterior arredondado', recommendedContent: 'Frase especial ou agradecimento', x: 260, y: 100, width: 100, height: 110 }
    ]
  },
  {
    id: 'caixa-escalope-docinho',
    name: 'Escalope para Docinho',
    category: 'Doces & Festas',
    categoryId: 'embalagens-festas',
    description: 'Forminha e suporte de brigadeiro/docinho com bordas onduladas (escalopadas) estilo pétala.',
    dimensions: '3.5cm (Base) x 3.5cm (Base) x 2.8cm (Altura)',
    paperRecommendation: 'Papel Offset 180g ou Colorplus 180g',
    cutLinesCount: 16,
    creaseLinesCount: 4,
    hasHandle: false,
    hasWindow: false,
    svgPath: 'caixa-escalope-docinho',
    panels: [
      { id: 'base', name: 'Base do Docinho', description: 'Fundo onde apóia o brigadeiro', recommendedContent: 'Estampa interna ou cor sólida', x: 100, y: 100, width: 50, height: 50 },
      { id: 'front', name: 'Pétala Escalopada Frontal', description: 'Borda ondulada frontal', recommendedContent: 'Mini estampa ou inicial do nome', x: 100, y: 50, width: 50, height: 40 }
    ]
  }
];

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'safari-baby',
    name: 'Safári Baby Clean',
    category: 'Infantil',
    primaryColor: '#2D5A27', // Verde Folha
    secondaryColor: '#E6C594', // Bege Areia
    accentColor: '#D97724', // Terracota / Laranja Suave
    bgColor: '#FAF6F0', // Creme Suave
    pattern: 'foliage',
    elements: ['Folhas de Costela de Adão', 'Leãozinho Baby', 'Girafinha', 'Elefante Fofo', 'Placa de Madeira'],
    defaultChildName: 'Lucas',
    defaultAge: '1 Aninho',
    promptExample: 'A seamless botanical illustration pattern for a baby shower gift box, featuring gentle green jungle leaves, small smiling safari animals, light beige watercolor background, high definition, detailed lines, soft pastels, perfect for product packaging.'
  },
  {
    id: 'jardim-encantado',
    name: 'Jardim Encantado das Borboletas',
    category: 'Infantil',
    primaryColor: '#D88EA7', // Rosa Rosê
    secondaryColor: '#B088BA', // Lilás Lavanda
    accentColor: '#88C0A7', // Verde Menta
    bgColor: '#FFF7F9', // Rosa Bico
    pattern: 'hearts',
    elements: ['Borboletas em Aquarela', 'Flores Delicadas', 'Jardim Secreto', 'Casa de Passarinho'],
    defaultChildName: 'Helena',
    defaultAge: '2 Anos',
    promptExample: 'Seamless floral pattern with delicate watercolor butterflies, soft pink roses, mint leaves, pastel lavender tones, magical garden aesthetic for luxury custom stationery box dieline, clean white background, vector high resolution.'
  },
  {
    id: 'dinossauros-fofos',
    name: 'Dino Baby Aventura',
    category: 'Infantil',
    primaryColor: '#3B7A57', // Verde Dinossauro
    secondaryColor: '#4A90E2', // Azul Céu
    accentColor: '#F5A623', // Amarelo Laranja
    bgColor: '#F4F9F5', // Menta Clara
    pattern: 'dots',
    elements: ['Dino T-Rex Sorridente', 'Triceratops', 'Ovos de Dinossauro', 'Pegadas de Dino', 'Vulcão Fofo'],
    defaultChildName: 'Gael',
    defaultAge: '3 Anos',
    promptExample: 'Cute baby dinosaur seamless pattern, friendly T-Rex and Triceratops with small footprints and palm trees, soft pastel green and yellow palette, clean background, packaging repeat texture.'
  },
  {
    id: 'sereia-aquarela',
    name: 'Sereia e Fundo do Mar',
    category: 'Infantil / Menina',
    primaryColor: '#4A90E2', // Azul Mar
    secondaryColor: '#B8E986', // Verde Água
    accentColor: '#BD10E0', // Lilás Sereia
    bgColor: '#F0F8FF', // Azul Cristal
    pattern: 'stars',
    elements: ['Cauda de Sereia', 'Conchas com Pérolas', 'Estrela do Mar', 'Algas Marinhas', 'Bolhas de Sabão'],
    defaultChildName: 'Alice',
    defaultAge: '5 Anos',
    promptExample: 'Under the sea seamless pattern featuring iridescent mermaid tails, pearl shells, starfish and sea anemones in soft watercolor hues of lilac, mint and aqua blue, packaging repeat pattern.'
  },
  {
    id: 'astronauta-galaxia',
    name: 'Space Explorer / Astronauta',
    category: 'Infantil / Menino',
    primaryColor: '#1A233D', // Azul Noturno
    secondaryColor: '#3A7BD5', // Azul Cósmico
    accentColor: '#FFD166', // Amarelo Estrela
    bgColor: '#F0F3F8', // Cinza Claro
    pattern: 'stars',
    elements: ['Foguete Espacial', 'Astronauta Flutuante', 'Planetas com Anéis', 'Constelações', 'Meteoros'],
    defaultChildName: 'Enzo',
    defaultAge: '4 Anos',
    promptExample: 'Outer space seamless pattern for kids birthday box packaging, cute rockets, planets, astronauts and bright yellow stars on clean off-white background, childish illustration style.'
  },
  {
    id: 'batizado-anjinhos',
    name: 'Batizado Anjinho da Guarda',
    category: 'Religioso / Eventos',
    primaryColor: '#D4AF37', // Ouro Dourado
    secondaryColor: '#7097BB', // Azul Sereno
    accentColor: '#E2C275', // Bege Ouro
    bgColor: '#FFFFFF', // Branco Puro
    pattern: 'clean',
    elements: ['Divino Espírito Santo', 'Asas de Anjo', 'Ramos de Oliveira', 'Cruz Delicada', 'Névoa Iluminada'],
    defaultChildName: 'Gabriel',
    defaultAge: 'Meu Batizado',
    promptExample: 'Luxury baptism seamless pattern with delicate golden olive branches, subtle angel wings, soft white clouds and elegant gold line art symbols, clean white background, high end stationery design.'
  }
];

export const PLOTTER_SETTINGS: PlotterSetting[] = [
  {
    paperType: 'Papel Offset',
    grammage: '180g/m²',
    silhouetteBlade: 3,
    silhouetteForce: 20,
    silhouetteSpeed: 5,
    silhouettePasses: 1,
    cricutBlade: 'Lâmina de Ponto Fino (Fine Point)',
    cricutPressure: 'Light Cardstock (180g)',
    tips: 'Ideal para caixas com muitos vincos. Dobre sempre com vinco bem marcado utilizando espátula ou dobradeira de osso.'
  },
  {
    paperType: 'Papel Fotográfico Matte / Glossy',
    grammage: '180g - 230g/m²',
    silhouetteBlade: 4,
    silhouetteForce: 24,
    silhouetteSpeed: 4,
    silhouettePasses: 1,
    cricutBlade: 'Lâmina de Ponto Fino',
    cricutPressure: 'Medium Cardstock (216g)',
    tips: 'Papéis fotográficos brilhantes podem arranhar com roletes de metal. Ajuste as travas de tração da plotter fora da área de impressão.'
  },
  {
    paperType: 'Papel Lamicote / Metalizado',
    grammage: '250g/m²',
    silhouetteBlade: 5,
    silhouetteForce: 28,
    silhouetteSpeed: 3,
    silhouettePasses: 2,
    cricutBlade: 'Lâmina de Corte Profundo (Deep Cut)',
    cricutPressure: 'Heavy Cardstock (270g)',
    tips: 'Sempre faça vincos profundos ou picotados no Lamicote para evitar rachar a película metálica ao dobrar.'
  },
  {
    paperType: 'Papel Kraft',
    grammage: '200g/m²',
    silhouetteBlade: 4,
    silhouetteForce: 22,
    silhouetteSpeed: 5,
    silhouettePasses: 1,
    cricutBlade: 'Lâmina de Ponto Fino',
    cricutPressure: 'Kraft Board',
    tips: 'Excelente fibra estrutural. Papel mais rústico que absorve bem cola branca PVA de secagem rápida.'
  }
];
