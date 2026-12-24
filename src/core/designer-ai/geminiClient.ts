/**
 * core/designer-ai/geminiClient.ts
 * Cliente HTTP seguro para comunicação com os endpoints backend do Gemini AI.
 */

export async function analyzeDielineApi(payload: {
  imageBase64?: string;
  mimeType?: string;
  boxTypeName: string;
  theme?: string;
  childName?: string;
  childAge?: string;
  customRequest?: string;
}) {
  const response = await fetch('/api/analyze-dieline', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return response.json();
}

export async function chatAssistantApi(payload: {
  messages: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }>;
  contextInfo?: { boxType?: string; paperSize?: string };
}) {
  const response = await fetch('/api/chat-assistant', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return response.json();
}

export async function generateSilhouetteSheetApi(payload: {
  theme: string;
  boxTypeName: string;
  customPrompt?: string;
  stylePreset?: string;
  colors?: { primary?: string; secondary?: string; accent?: string; bg?: string };
  aspectRatio?: string;
}) {
  const response = await fetch('/api/generate-silhouette-sheet', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return response.json();
}

export async function generate3dAvatarApi(payload: {
  photoBase64: string;
  mimeType: string;
  theme?: string;
  gender?: string;
}) {
  const response = await fetch('/api/generate-3d-avatar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return response.json();
}
