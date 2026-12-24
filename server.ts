import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "25mb" }));

// Server-side Gemini initialization
const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not defined");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "Papelaria Mestra API", timestamp: new Date().toISOString() });
});

/**
 * Endpoint for Dieline Vision Analysis & 5-Step Report Generation
 */
app.post("/api/analyze-dieline", async (req, res) => {
  try {
    const { imageBase64, mimeType, boxTypeName, theme, childName, childAge, customRequest } = req.body;

    const ai = getAiClient();

    const systemInstruction = `Você é o 'Papelaria Mestra', um Agente Especialista em Design Estrutural e Criação de Arte para Embalagens de Papelaria Personalizada.
Sua missão é analisar facas de corte (dielines), identificar a geometria exata, mapa de painéis, dobras e vincos, e fornecer instruções visuais e técnicas precisas.

Obrigatório: Suas respostas DEVEM ser estruturadas estritamente nas 5 etapas especificadas:

1. Diagnóstico da Faca Estrutural:
- Nome do Formato
- Componentes (Painéis corporais, abas de cola, abas de fundo, abas de alça, janelas/furos)
- Notas Técnicas (Vincos/linhas pontilhadas, linhas de corte contínuas, dobras articuladas)

2. Conceito da Arte e Paleta de Cores:
- Tema
- Paleta de Cores (com Códigos HEX e sugestões CMYK para impressão)
- Elementos Gráficos Sugeridos

3. Mapa de Painéis (Guia de Design):
- Painel Frontal (logo, nome, idade)
- Painéis Laterais (estampa contínua)
- Aba Superior (arte coordenada, furos de alça)
- Aba de Cola (Invisível - DEVE ficar em branco)
- Abas de Fundo

4. Instruções de Execução (O Passo a Passo):
- Passo 1: Traço/importação da faca na camada superior
- Passo 2: Arte visual com sangria de 3mm além das linhas de corte
- Passo 3: Margem de segurança interna de 5mm para textos e logos
- Passo 4: Alinhamento de padrões e abas
- Passo 5: Acabamento detalhista

5. Prompt de IA para Geração da Arte:
- Prompt detalhado para Seamless Pattern / Estampa Repetível focado no tema.`;

    const promptParts: any[] = [];

    if (imageBase64) {
      promptParts.push({
        inlineData: {
          data: imageBase64.replace(/^data:image\/\w+;base64,/, ""),
          mimeType: mimeType || "image/png",
        },
      });
      promptParts.push({
        text: `Analise a faca de corte (dieline) fornecida na imagem acima.
Tema solicitado: ${theme || "Safári Baby Clean"}
Nome para Personalização: ${childName || "Lucas"} (${childAge || "1 Aninho"})
Caixa / Modelo sugerido: ${boxTypeName || "Caixa Personalizada"}
Detalhes adicionais do cliente: ${customRequest || "Análise completa para corte em plotter Silhouette/Cricut."}

Por favor, forneça o relatório técnico completo em JSON com os campos correspondentes às 5 etapas.`,
      });
    } else {
      promptParts.push({
        text: `Elabore o diagnóstico técnico completo de design estrutural e arte para:
Modelo de Caixa: ${boxTypeName || "Caixa Alça (Maletinha)"}
Tema da Festa: ${theme || "Safári Baby Clean"}
Nome: ${childName || "Lucas"} | Idade: ${childAge || "1 Aninho"}
Pedido / Especificações do usuário: ${customRequest || "Crie um projeto completo de papelaria personalizada."}`,
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: { parts: promptParts },
      config: {
        systemInstruction,
        temperature: 0.7,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            formatName: { type: Type.STRING, description: "1. Nome do Formato da faca" },
            components: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "1. Lista de componentes visíveis na faca",
            },
            technicalNotes: { type: Type.STRING, description: "1. Notas técnicas sobre vincos e dobras" },
            theme: { type: Type.STRING, description: "2. Nome do tema" },
            colorPalette: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  hex: { type: Type.STRING },
                  cmyk: { type: Type.STRING },
                },
                required: ["name", "hex", "cmyk"],
              },
              description: "2. Paleta de cores com HEX e CMYK",
            },
            graphicElements: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2. Elementos gráficos sugeridos",
            },
            panelMapping: {
              type: Type.OBJECT,
              properties: {
                frontal: { type: Type.STRING, description: "Conteúdo para Painel Frontal" },
                traseiro: { type: Type.STRING, description: "Conteúdo para Painel Traseiro" },
                laterais: { type: Type.STRING, description: "Conteúdo para Painéis Laterais" },
                abaSuperior: { type: Type.STRING, description: "Conteúdo para Aba Superior / Alça" },
                abaCola: { type: Type.STRING, description: "Instrução para Aba de Cola" },
                fundo: { type: Type.STRING, description: "Instrução para Fundo" },
              },
              required: ["frontal", "laterais", "abaSuperior", "abaCola", "fundo"],
              description: "3. Mapa de Painéis",
            },
            stepByStepInstructions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "4. Passos de execução para Silhouette / Corel / Illustrator",
            },
            aiPatternPrompt: {
              type: Type.STRING,
              description: "5. Prompt de IA em inglês para geração de estampa seamless",
            },
          },
          required: [
            "formatName",
            "components",
            "technicalNotes",
            "theme",
            "colorPalette",
            "graphicElements",
            "panelMapping",
            "stepByStepInstructions",
            "aiPatternPrompt",
          ],
        },
      },
    });

    const reportText = response.text;
    if (!reportText) {
      throw new Error("Sem resposta do modelo Gemini.");
    }

    const reportData = JSON.parse(reportText);
    res.json({ success: true, report: reportData });
  } catch (error: any) {
    console.error("Erro na análise da faca:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Falha ao processar análise da faca estrutural.",
    });
  }
});

/**
 * Endpoint for Chat Assistant ("Papelaria Mestra AI")
 */
app.post("/api/chat-assistant", async (req, res) => {
  try {
    const { messages, currentContext } = req.body;
    const ai = getAiClient();

    const systemInstruction = `Você é o 'Papelaria Mestra AI', assistente técnico de suporte em papelaria personalizada, facas de corte, plotters de recorte (Silhouette Cameo/Portrait, Cricut, Foison) e montagem de caixas.
Seu conhecimento abrange:
- Gramaturas de papel (Offset 180g, Fotográfico Matte/Glossy 180g-230g, Lamicote 250g, Kraft 200g).
- Configurações de lâmina, força e velocidade de corte.
- Técnicas de sangria (3mm) e vincos (linhas pontilhadas).
- Colagem (Cola PVA, Silicone líquida, Fita Dupla Face, Cola Quente).
- Tipos de caixas: Caixa Alça, Caixa Milk, Caixa Pirâmide, Caixa Sushi, Caixa Bala, Caixa Bis Duplo, Caixa Cubo, Caixa Coração.

Mantenha uma atitude de consultoria profissional altamente prestativa, clara e detalhada.
Contexto atual da caixa sendo projetada: ${JSON.stringify(currentContext || {})}`;

    const formattedContents = messages.map((m: { role: string; content: string }) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: formattedContents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ success: true, reply: response.text });
  } catch (error: any) {
    console.error("Erro no Chat Assistant:", error);
    res.status(500).json({ success: false, error: error.message || "Erro de conexão com assistente." });
  }
});

/**
 * Endpoint for AI Image Generation for Silhouette Print & Cut Mold
 */
function generateFallbackPatternDataUrl(subject: string, theme: string, colors?: any, aspectRatio?: string): string {
  const bg = colors?.bg || "#FAF6F0";
  const primary = colors?.primary || "#5A5A40";
  const secondary = colors?.secondary || "#89A47E";
  const accent = colors?.accent || "#D97724";

  const cleanSubject = (subject || theme || "Papelaria Mestra").replace(/["'<>&]/g, "");

  const is916 = aspectRatio === "9:16";
  const w = is916 ? 1080 : 800;
  const h = is916 ? 1920 : 800;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs>
      <pattern id="dots" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
        <circle cx="20" cy="20" r="6" fill="${secondary}" opacity="0.3"/>
        <circle cx="60" cy="60" r="8" fill="${accent}" opacity="0.25"/>
        <circle cx="60" cy="20" r="4" fill="${primary}" opacity="0.2"/>
        <circle cx="20" cy="60" r="5" fill="${primary}" opacity="0.25"/>
      </pattern>
    </defs>
    <rect width="${w}" height="${h}" fill="${bg}"/>
    <rect width="${w}" height="${h}" fill="url(#dots)"/>
    
    <g stroke="${primary}" stroke-width="2" fill="none" opacity="0.4">
      <path d="M 120 180 Q 150 130 180 180 T 240 180" />
      <path d="M 520 620 Q 550 570 580 620 T 640 620" />
      <path d="M 600 220 Q 630 170 660 220 T 720 220" />
      <path d="M 100 650 Q 130 600 160 650 T 220 650" />
    </g>

    <g fill="${accent}" opacity="0.35">
      <polygon points="${w/2},120 ${w/2+8},136 ${w/2+26},138 ${w/2+12},150 ${w/2+16},168 ${w/2},158 ${w/2-16},168 ${w/2-12},150 ${w/2-26},138 ${w/2-8},136" />
      <polygon points="200,420 206,432 220,433 209,442 212,456 200,448 188,456 191,442 180,433 194,432" />
      <polygon points="${w-150},400 ${w-144},412 ${w-130},413 ${w-141},422 ${w-138},436 ${w-150},428 ${w-162},436 ${w-159},422 ${w-170},413 ${w-156},412" />
    </g>

    <g transform="translate(${w/2}, ${is916 ? 500 : 400})">
      <circle r="160" fill="#FFFFFF" stroke="${accent}" stroke-width="6"/>
      <circle r="148" fill="none" stroke="${secondary}" stroke-width="2" stroke-dasharray="8 6"/>
      <text y="-10" font-family="Georgia, serif" font-size="28" font-weight="bold" fill="${primary}" text-anchor="middle">${cleanSubject}</text>
      <text y="24" font-family="sans-serif" font-size="14" font-weight="600" fill="${secondary}" text-anchor="middle" letter-spacing="2">CONVITE DIGITAL</text>
      <text y="50" font-family="sans-serif" font-size="12" fill="${accent}" text-anchor="middle">${is916 ? 'PROPORÇÃO 9:16 MOBILE' : 'PRINT &amp; CUT SILHOUETTE'}</text>
    </g>
  </svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

app.post("/api/generate-silhouette-sheet", async (req, res) => {
  try {
    const { theme, childName, childAge, boxTypeName, customPrompt, stylePreset, colors, aspectRatio } = req.body;
    
    let ai: GoogleGenAI | null = null;
    try {
      ai = getAiClient();
    } catch (kErr: any) {
      console.warn("Sem GEMINI_API_KEY ou erro ao instanciar AI:", kErr.message);
    }

    // Determine target aspect ratio (9:16 for digital mobile invitation, 1:1 for boxes)
    const targetAspectRatio = aspectRatio || (boxTypeName?.includes("9:16") || customPrompt?.includes("9:16") ? "9:16" : "1:1");

    // O desenho descrito pelo usuário é SEMPRE o assunto principal da arte.
    const userDrawing = (customPrompt || "").trim();
    const subject = userDrawing || theme || "Safari Baby";

    const styleMap: Record<string, string> = {
      aquarela: "soft watercolor illustration, delicate brush texture, pastel palette",
      flat: "flat vector illustration, clean shapes, smooth solid colors, minimal outlines",
      "fofo-3d": "cute 3D render style, soft rounded shapes, kawaii, gentle studio lighting",
      kraft: "rustic kraft paper aesthetic, hand-drawn line art, earthy warm tones",
      "digital_móvel": "delicate 9:16 mobile invitation background wallpaper, elegant ornamentation, high quality",
      livre: "",
    };
    const styleText = styleMap[stylePreset] ?? styleMap.aquarela;

    const colorText = colors
      ? `Color palette guidance: primary ${colors.primary}, secondary ${colors.secondary}, accent ${colors.accent}, background ${colors.bg}.`
      : "";

    const fullPrompt = targetAspectRatio === "9:16"
      ? `Vertical 9:16 smartphone digital invitation background wallpaper for party theme '${subject}'.
${styleText ? `Art style: ${styleText}.` : ""}
${colorText}
Requirements: 9:16 mobile portrait ratio, centered layout, high resolution 1080x1920 printable quality, soft decorative frame or borders, clean middle area for text, NO watermark, NO 3D mockup device — only the 9:16 flat artwork.`
      : `Seamless repeating pattern for printable papercraft party packaging (${boxTypeName || "gift box"}).
Main subject: ${subject}.
${styleText ? `Art style: ${styleText}.` : ""}
${colorText}
Requirements: edge-to-edge flat artwork viewed straight-on, evenly distributed motifs that tile seamlessly, high resolution, printable quality, NO text, NO letters, NO numbers, NO watermark, NO borders, NO mockup, NO 3D box — only the flat pattern artwork itself.`;

    let imageUrl: string | null = null;
    let source = "none";

    // 1ª tentativa: Gemini Image Generation (gemini-3.1-flash-lite-image)
    if (ai) {
      try {
        console.log("[Gemini API] Solicitando imagem via gemini-3.1-flash-lite-image para:", subject, "proporção:", targetAspectRatio);
        const imgResponse = await ai.models.generateContent({
          model: "gemini-3.1-flash-lite-image",
          contents: {
            parts: [{ text: fullPrompt }],
          },
          config: {
            imageConfig: {
              aspectRatio: targetAspectRatio,
            },
          },
        });

        if (imgResponse.candidates?.[0]?.content?.parts) {
          for (const part of imgResponse.candidates[0].content.parts) {
            if (part.inlineData) {
              const base64Data = part.inlineData.data;
              const mime = part.inlineData.mimeType || "image/png";
              imageUrl = `data:${mime};base64,${base64Data}`;
              source = "gemini-3.1-flash-lite-image";
              console.log("[Gemini API] Imagem gerada com sucesso via gemini-3.1-flash-lite-image!");
              break;
            }
          }
        }
      } catch (imgErr: any) {
        if (imgErr?.status === 429 || imgErr?.message?.includes("429") || imgErr?.message?.includes("RESOURCE_EXHAUSTED")) {
          console.log("[Gemini API] Cota temporária de imagem atingida (429). Alternando suavemente para vetor SVG...");
        } else {
          console.warn("[Gemini API] Erro ao gerar imagem com gemini-3.1-flash-lite-image:", imgErr.message || imgErr);
        }
      }
    }

    // 2ª tentativa: Gemini 3.6 Flash gerando ilustração vetorial SVG personalizada baseada no prompt do usuário
    if (!imageUrl && ai) {
      try {
        const is916 = targetAspectRatio === "9:16";
        const svgDimensions = is916 ? "1080x1920 vertical para tela de celular 9:16" : "800x800";
        const viewBoxStr = is916 ? "0 0 1080 1920" : "0 0 800 800";

        console.log("[Gemini API] Gerando estampa vetorial SVG personalizada via gemini-3.6-flash...");
        const svgResp = await ai.models.generateContent({
          model: "gemini-3.6-flash",
          contents: `Você é um designer gráfico especializado em estamparia e convites digitais.
Gere o código XML de uma estampa SVG (${svgDimensions}) bonita, colorida e profissional para o tema '${subject}' (${stylePreset || "aquarela"}).
Requisitos do SVG:
- viewBox="${viewBoxStr}"
- Fundo preenchido com a cor '${colors?.bg || "#FAF6F0"}'
- Desenhe elementos ilustrativos e fofos espalhados relacionados diretamente com '${subject}' (ex: animais, folhagens, estrelas, balões, figuras).
- Use cores vívidas: principal '${colors?.primary || "#5A5A40"}', secundária '${colors?.secondary || "#89A47E"}', destaque '${colors?.accent || "#D97724"}'.
- NÃO inclua markdown (nada de \`\`\`xml ou \`\`\`svg), retorne APENAS a tag <svg ...>...</svg> crua.`,
        });

        const rawSvg = svgResp.text ? svgResp.text.trim() : "";
        const svgMatch = rawSvg.match(/<svg[\s\S]*<\/svg>/i);
        if (svgMatch) {
          const cleanSvg = svgMatch[0];
          imageUrl = `data:image/svg+xml;base64,${Buffer.from(cleanSvg).toString("base64")}`;
          source = "gemini-svg-illustration";
          console.log("[Gemini API] Ilustração SVG gerada com sucesso via Gemini 3.6 Flash!");
        }
      } catch (svgErr: any) {
        console.warn("[Gemini API] Erro ao gerar SVG com Gemini:", svgErr.message || svgErr);
      }
    }

    // 3ª tentativa / Fallback estético garantido (nunca falha a geração)
    if (!imageUrl) {
      imageUrl = generateFallbackPatternDataUrl(subject, theme, colors, targetAspectRatio);
      source = "procedural-pattern";
    }

    // Especificação complementar de layout (dicas em PT-BR para o molde)
    let artSpec: any = {
      layoutAdvice: targetAspectRatio === "9:16" 
        ? "Mantenha o nome e a foto centralizados na área limpa do convite 9:16."
        : "Ajuste os elementos com sangria de 3mm no molde de corte.",
      primaryHex: colors?.primary || "#5A5A40",
      secondaryHex: colors?.secondary || "#89A47E",
      accentHex: colors?.accent || "#D97724",
      motifIcons: ["✨", "🌸", "🎈"],
      patternPrompt: subject,
    };
    if (ai) {
      try {
        const textResp = await ai.models.generateContent({
          model: "gemini-3.6-flash",
          contents: `Você é especialista em papelaria personalizada e convites digitais.
Molde: '${boxTypeName || "Convite Digital 9:16"}'. Desenho pedido pelo cliente: '${subject}'. Nome: '${childName || "-"}' (${childAge || "-"}).
Responda APENAS JSON com os campos: patternPrompt (string em inglês), primaryHex (string), secondaryHex (string), accentHex (string), motifIcons (array de strings), layoutAdvice (string curta em português com dica prática de posicionamento da arte nos painéis desse molde).`,
          config: { responseMimeType: "application/json" },
        });
        if (textResp.text) {
          const parsed = JSON.parse(textResp.text);
          artSpec = { ...artSpec, ...parsed };
        }
      } catch (specErr: any) {
        console.warn("[Gemini API] Aviso ao gerar artSpec (usando especificação procedural):", specErr?.message?.slice?.(0, 100) || "Rate limit ou erro");
      }
    }

    res.json({
      success: true,
      imageUrl,
      source,
      artSpec,
      promptUsed: fullPrompt
    });
  } catch (error: any) {
    console.error("Erro na geração de arte para Silhouette:", error);
    // Mesmo em caso de exceção inesperada, entrega a estampa procedural com mensagem amigável
    res.json({
      success: true,
      imageUrl: generateFallbackPatternDataUrl("Estampa Personalizada", req.body?.theme),
      source: "procedural-fallback-error",
      artSpec: { layoutAdvice: "Ajuste os elementos com sangria de 3mm no molde." }
    });
  }
});

/**
 * Helper to build a 3D Avatar Photo Medal SVG when an uploaded photo is provided
 */
function generate3dAvatarPhotoMedalSvg(
  photoDataUrl: string,
  childName?: string,
  theme?: string,
  colors?: { primary?: string; secondary?: string; bg?: string }
): string {
  const pColor = colors?.primary || "#5A5A40";
  const sColor = colors?.secondary || "#D97724";
  const bgColor = colors?.bg || "#FAF6F0";
  const nameText = (childName || "").toUpperCase();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 800 800" width="800" height="800">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bgColor}"/>
      <stop offset="100%" stop-color="#E8E2D5"/>
    </linearGradient>
    <linearGradient id="gold3D" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFE57F"/>
      <stop offset="30%" stop-color="#FFC107"/>
      <stop offset="70%" stop-color="#FF8F00"/>
      <stop offset="100%" stop-color="#FF6F00"/>
    </linearGradient>
    <linearGradient id="ribbonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${sColor}"/>
      <stop offset="50%" stop-color="${pColor}"/>
      <stop offset="100%" stop-color="${sColor}"/>
    </linearGradient>
    <filter id="dropShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#000000" flood-opacity="0.3"/>
    </filter>
    <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#FFFFFF" flood-opacity="0.6"/>
    </filter>
    <clipPath id="avatarCircle">
      <circle cx="400" cy="370" r="230"/>
    </clipPath>
  </defs>

  <!-- Background Canvas -->
  <rect width="800" height="800" fill="url(#bgGrad)"/>

  <!-- Decorative Background Rays & Sparkles -->
  <g opacity="0.15">
    <circle cx="400" cy="370" r="350" fill="none" stroke="${pColor}" stroke-width="4" stroke-dasharray="12 12"/>
    <circle cx="400" cy="370" r="330" fill="none" stroke="${sColor}" stroke-width="2"/>
  </g>

  <!-- 3D Gold Outer Medal Ring -->
  <circle cx="400" cy="370" r="265" fill="url(#gold3D)" filter="url(#dropShadow)"/>
  <circle cx="400" cy="370" r="242" fill="#FFFFFF"/>
  <circle cx="400" cy="370" r="236" fill="${bgColor}"/>

  <!-- Centered Avatar Face Photo -->
  <g clip-path="url(#avatarCircle)">
    <image href="${photoDataUrl}" x="170" y="140" width="460" height="460" preserveAspectRatio="xMidYMid slice"/>
  </g>

  <!-- 3D Inner Ring Highlight -->
  <circle cx="400" cy="370" r="230" fill="none" stroke="url(#gold3D)" stroke-width="8" opacity="0.9"/>

  <!-- 3D Gloss Accent on Glass -->
  <path d="M 200 280 A 230 230 0 0 1 600 280 Q 400 200 200 280 Z" fill="#FFFFFF" opacity="0.25"/>

  <!-- Sparkle Stars -->
  <path d="M 160 200 L 165 215 L 180 220 L 165 225 L 160 240 L 155 225 L 140 220 L 155 215 Z" fill="#FFD700" filter="url(#softGlow)"/>
  <path d="M 640 220 L 643 230 L 653 233 L 643 236 L 640 246 L 637 236 L 627 233 L 637 230 Z" fill="#FFD700" filter="url(#softGlow)"/>

  <!-- Name Ribbon at Bottom -->
  ${
    nameText
      ? `<g filter="url(#dropShadow)">
    <path d="M 220 620 L 580 620 L 560 670 L 240 670 Z" fill="url(#ribbonGrad)"/>
    <text x="400" y="655" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-weight="900" font-size="32" letter-spacing="3">${nameText}</text>
  </g>`
      : ''
  }
</svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Endpoint for Generating 3D Avatar from an uploaded photo of a person/child
 */
app.post("/api/generate-3d-avatar", async (req, res) => {
  try {
    const { photoBase64, mimeType, theme, tema, gender, genero, childName, boxTypeName, customPrompt, stylePreset, colors } = req.body;

    const userTheme = (theme || tema || "Super Hero").trim();
    const userGender = (gender || genero || "boy").trim().toLowerCase();

    let ai: GoogleGenAI | null = null;
    try {
      ai = getAiClient();
    } catch (kErr: any) {
      console.warn("Sem GEMINI_API_KEY ou erro ao instanciar AI:", kErr.message);
    }

    let faceAnalysis = "a cute 3D Pixar character face of a cheerful child";
    let photoDataUrl: string | null = null;

    if (photoBase64) {
      // Ensure we have full data URL for composite fallback
      if (photoBase64.startsWith("data:")) {
        photoDataUrl = photoBase64;
      } else {
        photoDataUrl = `data:${mimeType || "image/png"};base64,${photoBase64}`;
      }

      // Extract cleaned base64 and actual mime type
      const mimeMatch = photoBase64.match(/^data:(image\/[a-zA-Z0-9.-]+);base64,/);
      const actualMime = mimeMatch ? mimeMatch[1] : mimeType || "image/png";
      const cleanBase64 = photoBase64.replace(/^data:[^;]+;base64,/, "").trim();

      // Analyze face features with Gemini Vision
      if (ai && cleanBase64) {
        try {
          console.log("[Gemini Vision] Analisando foto do avatar...");
          const visionResp = await ai.models.generateContent({
            model: "gemini-3.6-flash",
            contents: [
              {
                inlineData: {
                  data: cleanBase64,
                  mimeType: actualMime,
                },
              },
              {
                text: `Examine carefully the person or child in this photo.
Provide a clear, detailed 2-sentence description in English of their facial and physical features for a 3D animated character avatar (Pixar / Disney style 3D avatar).
Include: approximate age, gender, hair style and color, skin tone, eye color, facial expression/smile, clothing.
Example output: "A cute 4-year-old girl with dark curly hair, dark brown eyes, a wide happy smile, rosy cheeks, wearing a pink shirt."`,
              },
            ],
          });

          if (visionResp.text) {
            faceAnalysis = visionResp.text.trim();
            console.log("[Gemini Vision] Análise facial concluída:", faceAnalysis);
          }
        } catch (visionErr: any) {
          console.warn("[Gemini Vision] Erro na análise da foto:", visionErr.message);
        }
      }
    }

    // Dynamic prompt template with tags {TEMA} and {GENERO}
    const rawTemplate = `Cute 3D Pixar Disney style animated character avatar render of a {GENERO}, close-up portrait with the character head and face perfectly centered directly in the middle of the frame, styled in a costume for theme {TEMA}.
Subject physical traits: ${faceAnalysis}.
${customPrompt ? `Additional details: ${customPrompt}.` : ""}
Key requirements: 3D character headshot of a {GENERO} fitted in {TEMA} clothing and styling, face centered in middle of square canvas, joyful smiling expression, Pixar 3D movie aesthetic, soft volumetric studio lighting, vibrant colors, clean soft background, high quality 3D digital art. NO text, NO logos.`;

    // Dynamic tag substitution: {TEMA} -> userTheme, {GENERO} -> userGender
    const avatarPrompt = rawTemplate
      .replace(/\{TEMA\}/g, userTheme)
      .replace(/\{GENERO\}/g, userGender);

    let imageUrl: string | null = null;
    let source = "none";

    // Try Gemini Image Generation models
    if (ai) {
      try {
        console.log("[Gemini API] Solicitando Avatar 3D via gemini-3.1-flash-lite-image...");
        const imgResponse = await ai.models.generateContent({
          model: "gemini-3.1-flash-lite-image",
          contents: {
            parts: [{ text: avatarPrompt }],
          },
          config: {
            imageConfig: {
              aspectRatio: "1:1",
            },
          },
        });

        if (imgResponse.candidates?.[0]?.content?.parts) {
          for (const part of imgResponse.candidates[0].content.parts) {
            if (part.inlineData) {
              const base64Data = part.inlineData.data;
              const mime = part.inlineData.mimeType || "image/png";
              imageUrl = `data:${mime};base64,${base64Data}`;
              source = "gemini-3.1-flash-lite-image";
              console.log("[Gemini API] Avatar 3D gerado com sucesso via gemini-3.1-flash-lite-image!");
              break;
            }
          }
        }
      } catch (imgErr: any) {
        if (imgErr?.status === 429 || imgErr?.message?.includes("429") || imgErr?.message?.includes("RESOURCE_EXHAUSTED")) {
          console.log("[Gemini API] Cota temporária de imagem de avatar atingida (429). Alternando suavemente para vetor SVG...");
        } else {
          console.warn("[Gemini API] Erro ao gerar Avatar 3D com gemini-3.1-flash-lite-image:", imgErr.message || imgErr);
        }
      }
    }

    // Try Gemini 3.6 Flash SVG generator if Imagen unavailable
    if (!imageUrl && ai) {
      try {
        console.log("[Gemini API] Gerando Avatar 3D SVG via gemini-3.6-flash...");
        const svgResp = await ai.models.generateContent({
          model: "gemini-3.6-flash",
          contents: `Crie um código SVG (800x800) de um Avatar 3D super fofo centralizado para festa infantil.
Pessoa/Tema: '${faceAnalysis}'. Nome: '${childName || "Aniversariante"}'.
Requisitos:
- viewBox="0 0 800 800"
- Desenhe no centro (cx: 400, cy: 400) o rosto do personagem 3D fofo (olhos grandes brilhantes, cabelos detalhados, sorriso radiante, bochechas rosadas)
- Moldura ou medalhão elegante ao redor do rosto centralizado.
- Fundo na cor '${colors?.bg || "#FAF6F0"}' com brilhos e estrelas.
- Retorne APENAS o código <svg ...>...</svg> cru sem markdown.`,
        });

        const rawSvg = svgResp.text ? svgResp.text.trim() : "";
        const svgMatch = rawSvg.match(/<svg[\s\S]*<\/svg>/i);
        if (svgMatch) {
          imageUrl = `data:image/svg+xml;utf8,${encodeURIComponent(svgMatch[0])}`;
          source = "gemini-svg-avatar";
        }
      } catch (svgErr: any) {
        console.warn("[Gemini API] Erro ao gerar Avatar SVG:", svgErr.message);
      }
    }

    // Fallback: If photo was uploaded, create 3D Avatar Photo Medal Composite
    if (!imageUrl && photoDataUrl) {
      console.log("[Fallback] Criando Medalha 3D Avatar com a foto enviada...");
      imageUrl = generate3dAvatarPhotoMedalSvg(photoDataUrl, childName, theme, colors);
      source = "3d-photo-medal-composite";
    }

    // Last resort fallback
    if (!imageUrl) {
      imageUrl = generateFallbackPatternDataUrl(childName || "Avatar 3D", theme || "Personagem 3D", colors);
      source = "procedural-avatar";
    }

    res.json({
      success: true,
      imageUrl,
      source,
      faceAnalysis,
      promptUsed: avatarPrompt,
    });
  } catch (error: any) {
    console.error("Erro no endpoint /api/generate-3d-avatar:", error);
    res.status(500).json({ success: false, error: error.message || "Erro ao gerar avatar 3D." });
  }
});

/**
 * Endpoint for Automatic Full Collection Generation (Papelaria Personalizada Completa)
 */
app.post("/api/generate-full-collection", async (req, res) => {
  try {
    const { childName, childAge, theme, partyDate, colors, sex, style, description, referenceImages } = req.body;

    let ai: GoogleGenAI | null = null;
    try {
      ai = getAiClient();
    } catch (kErr: any) {
      console.warn("Sem GEMINI_API_KEY no servidor:", kErr.message);
    }

    const promptText = `Você é o Diretor Criativo Principal da Papelaria Mestra.
Sua tarefa é analisar os dados da festa de aniversário e criar a IDENTIDADE VISUAL COMPLETA para uma coleção de papelaria personalizada.

Dados da Festa:
- Nome da Criança: ${childName || "Aniversariante"}
- Idade: ${childAge || "Aniversário"}
- Tema da Festa: ${theme || "Festa Encantada"}
- Data da Festa: ${partyDate || "Data Especial"}
- Cores Desejadas: ${colors || "Harmônica"}
- Sexo: ${sex || "Não especificado"}
- Estilo da Arte: ${style || "Delicado"}
- Descrição/Desejos da Cliente: ${description || "Criar coleção completa harmoniosa, fofa e de alto padrão."}

Retorne um JSON VÁLIDO no seguinte formato:
{
  "themeTitle": "Título poético e marcante para a coleção",
  "palette": ["#HEX1", "#HEX2", "#HEX3", "#HEX4", "#HEX5"],
  "typography": {
    "titleFont": "Playfair Display",
    "bodyFont": "Plus Jakarta Sans",
    "style": "Sofisticada e Delicada"
  },
  "phrases": {
    "welcome": "Frase de boas-vindas curta",
    "thanks": "Frase de agradecimento personalizada",
    "favor": "Frase carinhosa para lembrancinhas",
    "invitation": "Texto de convite cativante"
  },
  "keyElements": ["Elemento principal 1", "Elemento 2", "Textura de fundo", "Bordas e detalhes"],
  "mainMotifDescription": "Descrição detalhada da estampa central da festa"
}`;

    let collectionIdentity: any = null;

    if (ai) {
      try {
        console.log("[Gemini API] Sintetizando Identidade Visual da Coleção via gemini-3.6-flash...");
        const response = await ai.models.generateContent({
          model: "gemini-3.6-flash",
          contents: promptText,
          config: {
            responseMimeType: "application/json",
            temperature: 0.7,
          },
        });

        if (response.text) {
          collectionIdentity = JSON.parse(response.text);
        }
      } catch (err: any) {
        console.warn("[Gemini API] Erro ao sintetizar coleção via IA, usando gerador algorítmico:", err.message);
      }
    }

    // Fallback if Gemini unavailable or failed
    if (!collectionIdentity) {
      collectionIdentity = {
        themeTitle: `${theme || "Festa Encantada"} da ${childName || "Júlia"}`,
        palette: [
          colors?.includes("lilás") ? "#C084FC" : "#F472B6",
          colors?.includes("rosa") ? "#F472B6" : "#38BDF8",
          "#FDE047",
          "#A7F3D0",
          "#E0E7FF"
        ],
        typography: {
          titleFont: "Playfair Display",
          bodyFont: "Plus Jakarta Sans",
          style: style || "Delicado e Elegante"
        },
        phrases: {
          welcome: `Bem-vindo aos ${childAge || '5 anos'} da ${childName || 'Júlia'}!`,
          thanks: `Obrigado por celebrar os ${childAge || '5 anos'} da ${childName || 'Júlia'} com a gente!`,
          favor: `Com carinho, ${childName || 'Júlia'} - ${childAge || '5 Anos'}`,
          invitation: `Você é nosso convidado especial para comemorar os ${childAge || '5 anos'} da ${childName || 'Júlia'}!`
        },
        keyElements: [
          `Ilustração ${style || 'Delicada'} do tema ${theme || 'Stitch'}`,
          "Flores e folhagens tropicais aquareladas",
          "Moldura dourada em relevo",
          "Brilhos e pequenas estrelas ao fundo"
        ],
        mainMotifDescription: `Estampa exclusiva estilo ${style || 'Delicado'} com ${theme || 'Stitch'}, tons harmoniosos de ${colors || 'rosa e lilás'} e nome ${childName || 'Júlia'}.`
      };
    }

    res.json({
      success: true,
      identity: collectionIdentity,
    });
  } catch (error: any) {
    console.error("Erro no endpoint /api/generate-full-collection:", error);
    res.status(500).json({ success: false, error: error.message || "Erro ao gerar coleção de papelaria." });
  }
});

/**
 * MÓDULO 1 — Diretor Criativo AI Endpoint
 */
app.post("/api/creative-director", async (req, res) => {
  try {
    const { childName, childAge, theme, partyDate, colors, sex, style, description } = req.body;

    let ai: GoogleGenAI | null = null;
    try {
      ai = getAiClient();
    } catch (kErr: any) {
      console.warn("Sem GEMINI_API_KEY no servidor:", kErr.message);
    }

    const promptText = `Você é o Diretor Criativo AI especialista em papelaria personalizada para festas infantis.
Sua missão é interpretar o pedido da cliente e definir a DIRETRUZ VISUAL E IDENTIDADE DA COLEÇÃO.
NÃO gere arte nem caixas. Retorne SOMENTE um JSON estritamente com o seguinte formato:

{
  "tema": "${theme || "Festa Encantada"}",
  "name": "${childName || "Aniversariante"}",
  "background": "Fundo estilo ${style || "delicado"} em tons harmônicos para o tema ${theme || "Festa Encantada"}",
  "character": "Personagem principal em estilo ${style || "cute 3D"} do tema ${theme || "Festa Encantada"}",
  "ornaments": ["flores tropicais", "folhas", "balões", "laços"],
  "paleta": ["#F7B6D2", "#A78BFA", "#38BDF8", "#FDE047", "#1E1B4B"],
  "estilo": "${style || "cute 3D"}",
  "fontes": ["Playfair Display", "Plus Jakarta Sans"],
  "efeitos": ["glitter", "aquarela", "dourado"],
  "elementos": ["flores tropicais", "folhas", "balões", "laços"],
  "proporcaoPersonagem": 0.45,
  "nivelLuxo": "premium",
  "phrases": {
    "welcome": "Bem-vindo aos ${childAge || "1 Aninho"} de ${childName || "Aniversariante"}!",
    "thanks": "Obrigado por celebrar os ${childAge || "1 Aninho"} de ${childName || "Aniversariante"} conosco!",
    "favor": "Com carinho, ${childName || "Aniversariante"} - ${childAge || "1 Aninho"}",
    "invitation": "Você é nosso convidado especial para os ${childAge || "1 Aninho"} de ${childName || "Aniversariante"}!"
  }
}

Dados do pedido:
- Criança: ${childName || "Aniversariante"} (${childAge || "1 Aninho"})
- Tema: ${theme || "Stitch"}
- Cores pedidas: ${colors || "Rosa e Lilás"}
- Estilo: ${style || "Delicado"}
- Descrição livre: ${description || "Criar festa armoniosa e muito fofa"}`;

    let brief: any = null;

    if (ai) {
      try {
        console.log("[CreativeDirectorAI] Sintetizando diretriz criativa via IA...");
        let response;
        try {
          response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: promptText,
            config: {
              responseMimeType: "application/json",
              temperature: 0.7,
            },
          });
        } catch (e1) {
          response = await ai.models.generateContent({
            model: "gemini-3.6-flash",
            contents: promptText,
            config: {
              responseMimeType: "application/json",
              temperature: 0.7,
            },
          });
        }

        if (response?.text) {
          brief = JSON.parse(response.text);
        }
      } catch (err: any) {
        console.warn("[CreativeDirectorAI] Modelo indisponível temporariamente, utilizando fallback local seguro.");
      }
    }

    if (!brief) {
      brief = {
        tema: theme || "Stitch",
        name: childName || "Aniversariante",
        background: `Fundo estilo ${style || "delicado"} em tons harmônicos para o tema ${theme || "Stitch"}`,
        character: `Personagem principal em estilo ${style || "cute 3D"} do tema ${theme || "Stitch"}`,
        ornaments: ["flores tropicais", "folhas de palmeira", "balões", "laços"],
        paleta: colors?.toLowerCase().includes("rosa")
          ? ["#F7B6D2", "#A78BFA", "#38BDF8", "#FDE047", "#1E1B4B"]
          : ["#38BDF8", "#818CF8", '#FDE047', '#A7F3D0', '#1E1B4B'],
        estilo: style || "cute 3D",
        fontes: ["Playfair Display", "Plus Jakarta Sans"],
        efeitos: ["glitter", "aquarela", "dourado"],
        elementos: ["flores tropicais", "folhas", "balões", "laços"],
        proporcaoPersonagem: 0.45,
        nivelLuxo: "premium",
        phrases: {
          welcome: `Bem-vindo aos ${childAge || "1 Aninho"} de ${childName || "Aniversariante"}!`,
          thanks: `Obrigado por celebrar os ${childAge || "1 Aninho"} de ${childName || "Aniversariante"} conosco!`,
          favor: `Com carinho, ${childName || "Aniversariante"} - ${childAge || "1 Aninho"}`,
          invitation: `Você é nosso convidado especial para os ${childAge || "1 Aninho"} de ${childName || "Aniversariante"}!`,
        },
      };
    }

    res.json({ success: true, brief });
  } catch (error: any) {
    console.error("Erro no /api/creative-director:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * MÓDULO 3 — Asset Generator AI Endpoint (Componentes Isolados)
 */
app.post("/api/generate-asset-component", async (req, res) => {
  try {
    const { theme, style, palette, category, componentName } = req.body;

    let ai: GoogleGenAI | null = null;
    try {
      ai = getAiClient();
    } catch (kErr: any) {
      console.warn("Sem GEMINI_API_KEY no servidor:", kErr.message);
    }

    let imageUrl: string | null = null;

    if (ai) {
      try {
        const prompt = `Isolated single graphic element for papercraft party theme '${theme}'.
Element category: ${category} (${componentName}).
Art style: ${style || "cute 3D Pixar style"}.
Color palette: ${palette ? palette.join(", ") : "pastel pink and soft purple"}.
STRICT REQUIREMENTS: Single isolated component on clean white background, NO text, NO letters, NO numbers, NO full box dieline, NO mockup — ONLY the single ${category} element itself in high definition.`;

        console.log("[AssetGeneratorAI] Gerando elemento isolado para:", componentName);
        const imgResp = await ai.models.generateContent({
          model: "gemini-3.1-flash-lite-image",
          contents: { parts: [{ text: prompt }] },
          config: { imageConfig: { aspectRatio: "1:1" } },
        });

        if (imgResp.candidates?.[0]?.content?.parts) {
          for (const part of imgResp.candidates[0].content.parts) {
            if (part.inlineData) {
              const base64Data = part.inlineData.data;
              const mime = part.inlineData.mimeType || "image/png";
              imageUrl = `data:${mime};base64,${base64Data}`;
              break;
            }
          }
        }
      } catch (imgErr: any) {
        console.warn(`[AssetGeneratorAI] Gerador de imagem atingiu limite de cota. Utilizando o fallback vetorial SVG de alta definição para '${componentName}'.`);
      }
    }

    res.json({
      success: true,
      imageUrl,
    });
  } catch (error: any) {
    console.error("Erro no /api/generate-asset-component:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Papelaria Mestra] Servidor rodando na porta ${PORT}`);
  });
}

startServer();
