import React, { useState, useRef } from 'react';
import { DesignState } from '../types';
import { createInitialStateForCategory } from '../core/state/projectState';
import { generateSilhouetteSheetApi, generate3dAvatarApi } from '../core/designer-ai/geminiClient';
import { ArtLayersPanel } from '../components/ArtLayersPanel';
import {
  Smartphone,
  Sparkles,
  Download,
  MessageSquare,
  MapPin,
  Gift,
  ExternalLink,
  Calendar,
  Upload,
  Image as ImageIcon,
  User,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  Type,
  Clock,
  Layers
} from 'lucide-react';

export const DigitalPage: React.FC = () => {
  const [design, setDesign] = useState<DesignState>(() => createInitialStateForCategory('digital-interativo'));
  
  // Background AI State
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Photo / 3D Avatar State for Child
  const [showChildPhoto, setShowChildPhoto] = useState(true);
  const [childPhotoUrl, setChildPhotoUrl] = useState<string | null>(null);
  const [childGender, setChildGender] = useState<'boy' | 'girl' | 'man' | 'woman'>('girl');
  const [isGeneratingAvatar, setIsGeneratingAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [avatarSuccessMsg, setAvatarSuccessMsg] = useState<string | null>(null);
  const [photoFrameStyle, setPhotoFrameStyle] = useState<'gold_circle' | 'floral_circle' | 'rounded_square'>('gold_circle');
  const [photoSize, setPhotoSize] = useState<number>(100); // 50 to 180
  const [photoYPosition, setPhotoYPosition] = useState<number>(36); // 20% to 60% Y on screen
  const [avatarPrompt, setAvatarPrompt] = useState<string>('');

  // Custom Invitation Text States
  const [childName, setChildName] = useState('Sophia');
  const [childAge, setChildAge] = useState('Meu 1º Aninho');
  const [invitationPhrase, setInvitationPhrase] = useState('Venha se divertir e comemorar comigo!');
  const [eventDate, setEventDate] = useState('15 de Novembro de 2026');
  const [eventTime, setEventTime] = useState('Às 16:00 horas');
  const [eventLocation, setEventLocation] = useState('Buffet Magic Kingdom - R. das Flores, 123');

  // Digital interactive buttons state
  const [whatsappNumber, setWhatsappNumber] = useState('5511999999999');
  const [locationUrl, setLocationUrl] = useState('https://maps.google.com');
  const [giftListUrl, setGiftListUrl] = useState('https://lista.com');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // 1. Generate 9:16 AI Background
  const handleGenerateAiPattern = async () => {
    if (!design.geminiPrompt.trim()) return;
    setIsGeneratingAi(true);
    setAiError(null);

    try {
      const data = await generateSilhouetteSheetApi({
        theme: design.geminiPrompt,
        boxTypeName: 'Convite Digital Interativo 9:16',
        customPrompt: `Convite digital vertical para tela de celular 9:16 (1080x1920px) com tema '${design.geminiPrompt}'. Fundo suave com molduras e decorações elegantes, área central limpa para texto e foto.`,
        stylePreset: 'digital_móvel',
        colors: { primary: design.primaryColor, accent: design.accentColor, bg: design.bgColor },
        aspectRatio: '9:16'
      });

      if (data.success && data.imageUrl) {
        setDesign((prev) => ({
          ...prev,
          customPatternImageUrl: data.imageUrl
        }));
      } else {
        setAiError(data.error || 'Não foi possível gerar a arte digital 9:16.');
      }
    } catch (err: any) {
      console.error('Erro ao chamar API Gemini:', err);
      setAiError('Erro de conexão com o serviço de IA.');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  // 2. Upload Child Photo
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const url = ev.target?.result as string;
        setChildPhotoUrl(url);
        setShowChildPhoto(true);
        setAvatarSuccessMsg('Foto carregada com sucesso!');
      };
      reader.readAsDataURL(file);
    }
  };

  // 3. Generate 3D Avatar Photo with AI using dynamic {TEMA} and {GENERO}
  const handleGenerate3dAvatar = async () => {
    setIsGeneratingAvatar(true);
    setAvatarError(null);
    setAvatarSuccessMsg(null);

    try {
      const res = await generate3dAvatarApi({
        photoBase64: childPhotoUrl || '',
        mimeType: childPhotoUrl?.startsWith('data:image/png') ? 'image/png' : 'image/jpeg',
        theme: design.geminiPrompt || 'Super Hero',
        gender: childGender,
      });

      if (res.success && res.imageUrl) {
        setChildPhotoUrl(res.imageUrl);
        setShowChildPhoto(true);
        setAvatarSuccessMsg('Avatar 3D gerado com sucesso por IA!');
      } else {
        // Fallback: Use generateSilhouetteSheetApi for portrait avatar
        const altData = await generateSilhouetteSheetApi({
          theme: design.geminiPrompt || 'Aniversário Infantil',
          boxTypeName: 'Avatar do Aniversariante',
          customPrompt: avatarPrompt || `3D cute character avatar face of ${childName} celebrating birthday in style ${design.geminiPrompt || 'gentle cute render'}, soft lighting, pastel background, circular portrait badge`,
          stylePreset: 'fofo-3d',
          aspectRatio: '1:1'
        });

        if (altData.success && altData.imageUrl) {
          setChildPhotoUrl(altData.imageUrl);
          setShowChildPhoto(true);
          setAvatarSuccessMsg('Avatar 3D estilizado gerado com sucesso!');
        } else {
          setAvatarError(res.error || 'Não foi possível gerar a foto em 3D.');
        }
      }
    } catch (err: any) {
      console.error('Erro ao gerar foto 3D:', err);
      setAvatarError('Erro ao conectar com o serviço de IA para fotos.');
    } finally {
      setIsGeneratingAvatar(false);
    }
  };

  // 4. Export High Resolution 1080x1920 PNG
  const handleExportDigitalPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Helper to finish rendering after image loads
    const renderCanvas = (bgImg: HTMLImageElement | null, photoImg: HTMLImageElement | null) => {
      // Background Color
      ctx.fillStyle = design.bgColor || '#FAF5F8';
      ctx.fillRect(0, 0, 1080, 1920);

      // Background AI Pattern 9:16
      if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
        ctx.drawImage(bgImg, 0, 0, 1080, 1920);
      }

      // Render Child Photo / Avatar inside Frame (if enabled)
      if (showChildPhoto && photoImg && photoImg.complete && photoImg.naturalWidth > 0) {
        const cx = 1080 / 2;
        const cy = (1920 * photoYPosition) / 100;
        const radius = (photoSize * 1080) / 600; // ~180px radius at 100 scale

        ctx.save();

        if (photoFrameStyle === 'rounded_square') {
          // Rounded square clip
          const size = radius * 1.8;
          ctx.beginPath();
          ctx.roundRect(cx - size / 2, cy - size / 2, size, size, 24);
          ctx.clip();
          ctx.drawImage(photoImg, cx - size / 2, cy - size / 2, size, size);
          ctx.restore();

          // Gold border for rounded square
          ctx.save();
          ctx.strokeStyle = design.accentColor || '#C9A227';
          ctx.lineWidth = 12;
          ctx.beginPath();
          ctx.roundRect(cx - size / 2, cy - size / 2, size, size, 24);
          ctx.stroke();
          ctx.restore();
        } else {
          // Circular Clip (Gold Circle or Floral Circle)
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.clip();

          // Draw Photo
          const aspect = photoImg.width / photoImg.height;
          let dw = radius * 2;
          let dh = radius * 2;
          if (aspect > 1) {
            dh = radius * 2;
            dw = dh * aspect;
          } else {
            dw = radius * 2;
            dh = dw / aspect;
          }
          ctx.drawImage(photoImg, cx - dw / 2, cy - dh / 2, dw, dh);
          ctx.restore();

          // Outer Gold Ring / Border
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, radius + 6, 0, Math.PI * 2);
          ctx.strokeStyle = design.accentColor || '#C9A227';
          ctx.lineWidth = 14;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(cx, cy, radius + 14, 0, Math.PI * 2);
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.restore();
        }
      }

      // Render Invitation Texts
      const startTextY = showChildPhoto ? (1920 * photoYPosition) / 100 + (photoSize * 1080) / 600 + 70 : 500;

      // 1. Child Name
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `bold 84px 'Playfair Display', Georgia, serif`;
      ctx.fillStyle = design.textColor || design.primaryColor || '#3D3D3D';
      ctx.shadowColor = 'rgba(255,255,255,0.9)';
      ctx.shadowBlur = 10;
      ctx.fillText(childName || 'Sophia', 1080 / 2, startTextY);

      // 2. Age / Occasion
      ctx.font = `bold 46px 'Montserrat', sans-serif`;
      ctx.fillStyle = design.accentColor || '#D97724';
      ctx.fillText(childAge || 'Meu 1º Aninho', 1080 / 2, startTextY + 90);

      // 3. Invitation Phrase
      ctx.font = `italic 38px 'Playfair Display', Georgia, serif`;
      ctx.fillStyle = '#5A5A5A';
      ctx.fillText(invitationPhrase || 'Venha se divertir e comemorar comigo!', 1080 / 2, startTextY + 170);

      // 4. Date & Time Box
      const dateBoxY = startTextY + 250;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.beginPath();
      ctx.roundRect(1080 / 2 - 380, dateBoxY, 760, 110, 20);
      ctx.fill();
      ctx.strokeStyle = design.accentColor || '#C9A227';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.font = `bold 34px sans-serif`;
      ctx.fillStyle = '#3D3D3D';
      ctx.fillText(`📅 ${eventDate}`, 1080 / 2, dateBoxY + 38);
      ctx.font = `600 30px sans-serif`;
      ctx.fillStyle = '#6B7280';
      ctx.fillText(`⏰ ${eventTime}`, 1080 / 2, dateBoxY + 78);

      // 5. Location
      ctx.font = `bold 32px sans-serif`;
      ctx.fillStyle = '#4B5563';
      ctx.fillText(`📍 ${eventLocation}`, 1080 / 2, dateBoxY + 160);

      ctx.restore();

      // Render Simulated CTA Buttons at bottom
      const btnY = 1620;
      const btnWidth = 860;
      const btnHeight = 70;
      const btnX = 1080 / 2 - btnWidth / 2;

      // WhatsApp Button
      ctx.save();
      ctx.fillStyle = '#10B981';
      ctx.beginPath();
      ctx.roundRect(btnX, btnY, btnWidth, btnHeight, 16);
      ctx.fill();
      ctx.font = `bold 30px sans-serif`;
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💬 Confirmar Presença (RSVP)', 1080 / 2, btnY + btnHeight / 2);

      // GPS Button
      ctx.fillStyle = '#3B82F6';
      ctx.beginPath();
      ctx.roundRect(btnX, btnY + 85, btnWidth, btnHeight, 16);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('📍 Ver Localização no GPS', 1080 / 2, btnY + 85 + btnHeight / 2);

      // Gift List Button
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.roundRect(btnX, btnY + 170, btnWidth, btnHeight, 16);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('🎁 Lista de Presentes', 1080 / 2, btnY + 170 + btnHeight / 2);

      ctx.restore();

      // Download trigger
      const dataUrl = canvas.toDataURL('image/png', 1.0);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `convite_digital_${childName.replace(/\s+/g, '_')}_1080x1920.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    };

    // Load images async then render
    let loadedBg: HTMLImageElement | null = null;
    let loadedPhoto: HTMLImageElement | null = null;
    let pending = 0;

    const checkDone = () => {
      pending--;
      if (pending <= 0) {
        renderCanvas(loadedBg, loadedPhoto);
      }
    };

    if (design.customPatternImageUrl) {
      pending++;
      loadedBg = new Image();
      loadedBg.crossOrigin = 'anonymous';
      loadedBg.onload = checkDone;
      loadedBg.onerror = checkDone;
      loadedBg.src = design.customPatternImageUrl;
    }

    if (showChildPhoto && childPhotoUrl) {
      pending++;
      loadedPhoto = new Image();
      loadedPhoto.crossOrigin = 'anonymous';
      loadedPhoto.onload = checkDone;
      loadedPhoto.onerror = checkDone;
      loadedPhoto.src = childPhotoUrl;
    }

    if (pending === 0) {
      renderCanvas(null, null);
    }
  };

  return (
    <div className="min-h-screen bg-stone-900 text-stone-100 flex flex-col">
      {/* Sub-Header */}
      <div className="bg-stone-800/90 border-b border-stone-700/80 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-serif font-bold text-stone-100">
              Convites Digitais Interativos (9:16 Celular)
            </h1>
            <p className="text-xs text-stone-400">
              Crie convites para celular com foto do aniversariante em 3D por IA, arte 9:16 e botões para WhatsApp, Waze e Lista.
            </p>
          </div>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: IA Prompt, Photo & Custom Text Settings (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* SECTION 1: Photo & 3D Avatar for Child */}
          <div className="bg-stone-800 rounded-2xl p-5 border border-stone-700 shadow-md space-y-4">
            <div className="flex items-center justify-between border-b border-stone-700 pb-2.5">
              <h2 className="text-sm font-semibold text-stone-200 flex items-center space-x-2">
                <User className="w-4 h-4 text-rose-400" />
                <span>Foto / Avatar do Aniversariante</span>
              </h2>
              <label className="flex items-center space-x-2 cursor-pointer text-xs text-stone-300">
                <input
                  type="checkbox"
                  checked={showChildPhoto}
                  onChange={(e) => setShowChildPhoto(e.target.checked)}
                  className="accent-rose-500 rounded"
                />
                <span>Exibir no convite</span>
              </label>
            </div>

            {showChildPhoto && (
              <div className="space-y-3">
                {/* Photo Preview & Controls */}
                <div className="flex items-center gap-4 bg-stone-900/80 p-3 rounded-xl border border-stone-700">
                  <div className="w-16 h-16 rounded-full border-2 border-rose-400 overflow-hidden shrink-0 bg-stone-800 flex items-center justify-center">
                    {childPhotoUrl ? (
                      <img src={childPhotoUrl} alt="Foto Aniversariante" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-8 h-8 text-stone-500" />
                    )}
                  </div>

                  <div className="flex-1 space-y-1.5">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="py-1.5 px-3 bg-stone-700 hover:bg-stone-600 text-stone-200 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition"
                      >
                        <Upload size={13} />
                        Enviar Foto
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />

                      <button
                        type="button"
                        onClick={handleGenerate3dAvatar}
                        disabled={isGeneratingAvatar}
                        className="py-1.5 px-3 bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-400 hover:to-rose-500 text-stone-950 font-bold text-xs rounded-lg flex items-center gap-1.5 shadow transition disabled:opacity-50"
                      >
                        {isGeneratingAvatar ? (
                          <>
                            <RefreshCw size={13} className="animate-spin" />
                            Gerando Foto 3D...
                          </>
                        ) : (
                          <>
                            <Sparkles size={13} />
                            Gerar Foto 3D com IA
                          </>
                        )}
                      </button>
                    </div>

                    <p className="text-[10px] text-stone-400">
                      Envie a foto real da criança ou clique para a IA criar um avatar 3D fofo!
                    </p>

                    <div className="pt-1">
                      <label className="block text-[11px] font-medium text-stone-300 mb-1">
                        Gênero do Avatar ({childGender}):
                      </label>
                      <select
                        value={childGender}
                        onChange={(e: any) => setChildGender(e.target.value)}
                        className="w-full bg-stone-900 border border-stone-700 rounded-lg p-1 text-xs text-stone-200"
                      >
                        <option value="girl">Menina (girl)</option>
                        <option value="boy">Menino (boy)</option>
                        <option value="woman">Mulher (woman)</option>
                        <option value="man">Homem (man)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {avatarError && (
                  <div className="text-xs text-amber-400 bg-amber-950/40 p-2 rounded-lg border border-amber-800/50 flex items-center gap-1.5">
                    <AlertTriangle size={13} className="shrink-0" />
                    {avatarError}
                  </div>
                )}

                {avatarSuccessMsg && (
                  <div className="text-xs text-emerald-400 bg-emerald-950/40 p-2 rounded-lg border border-emerald-800/50 flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="shrink-0" />
                    {avatarSuccessMsg}
                  </div>
                )}

                {/* Photo Frame Styling & Positioning Sliders */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-medium text-stone-400 mb-1">
                      Estilo da Moldura
                    </label>
                    <select
                      value={photoFrameStyle}
                      onChange={(e: any) => setPhotoFrameStyle(e.target.value)}
                      className="w-full bg-stone-900 border border-stone-700 rounded-lg p-1.5 text-xs text-stone-200"
                    >
                      <option value="gold_circle">Círculo Dourado</option>
                      <option value="floral_circle">Círculo Delicado</option>
                      <option value="rounded_square">Quadrado Arredondado</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-stone-400 mb-1">
                      Tamanho da Foto ({photoSize}%)
                    </label>
                    <input
                      type="range"
                      min="50"
                      max="160"
                      value={photoSize}
                      onChange={(e) => setPhotoSize(Number(e.target.value))}
                      className="w-full accent-rose-500"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* SECTION 2: IA Background 9:16 Generator */}
          <div className="bg-stone-800 rounded-2xl p-5 border border-stone-700 shadow-md space-y-4">
            <h2 className="text-sm font-semibold text-stone-200 flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-rose-400" />
              <span>Designer IA — Fundo para Convite 9:16</span>
            </h2>

            <div>
              <label className="block text-xs font-medium text-stone-300 mb-1">
                Tema e Estilo Visual do Fundo
              </label>
              <textarea
                value={design.geminiPrompt}
                onChange={(e) => setDesign((prev) => ({ ...prev, geminiPrompt: e.target.value }))}
                placeholder="Ex: Jardim encantado com borboletas em aquarela e moldura dourada"
                rows={2}
                className="w-full bg-stone-900 border border-stone-700 rounded-xl p-2.5 text-xs text-stone-100 placeholder-stone-500 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 outline-none resize-none"
              />
            </div>

            {aiError && <p className="text-xs text-red-400">{aiError}</p>}

            <button
              onClick={handleGenerateAiPattern}
              disabled={isGeneratingAi || !design.geminiPrompt.trim()}
              className="w-full py-2.5 bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-400 hover:to-rose-500 text-stone-950 font-semibold text-xs rounded-xl shadow transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              {isGeneratingAi ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Criando Fundo 9:16 com IA...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Gerar Fundo 9:16 com IA</span>
                </>
              )}
            </button>
          </div>

          {/* SECTION 3: Custom Texts (Nome, Idade, Frase, Data, Local) */}
          <div className="bg-stone-800 rounded-2xl p-5 border border-stone-700 shadow-md space-y-3">
            <h2 className="text-sm font-semibold text-stone-200 flex items-center space-x-2">
              <Type className="w-4 h-4 text-rose-400" />
              <span>Dados do Aniversariante e Evento</span>
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-stone-400 mb-1">Nome</label>
                <input
                  type="text"
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  className="w-full bg-stone-900 border border-stone-700 rounded-lg p-2 text-xs text-stone-200 outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-stone-400 mb-1">Idade / Ocasião</label>
                <input
                  type="text"
                  value={childAge}
                  onChange={(e) => setChildAge(e.target.value)}
                  className="w-full bg-stone-900 border border-stone-700 rounded-lg p-2 text-xs text-stone-200 outline-none focus:border-rose-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-stone-400 mb-1">Frase do Convite</label>
              <input
                type="text"
                value={invitationPhrase}
                onChange={(e) => setInvitationPhrase(e.target.value)}
                className="w-full bg-stone-900 border border-stone-700 rounded-lg p-2 text-xs text-stone-200 outline-none focus:border-rose-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-stone-400 mb-1">Data</label>
                <input
                  type="text"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full bg-stone-900 border border-stone-700 rounded-lg p-2 text-xs text-stone-200 outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-stone-400 mb-1">Horário</label>
                <input
                  type="text"
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                  className="w-full bg-stone-900 border border-stone-700 rounded-lg p-2 text-xs text-stone-200 outline-none focus:border-rose-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-stone-400 mb-1">Local / Endereço</label>
              <input
                type="text"
                value={eventLocation}
                onChange={(e) => setEventLocation(e.target.value)}
                className="w-full bg-stone-900 border border-stone-700 rounded-lg p-2 text-xs text-stone-200 outline-none focus:border-rose-500"
              />
            </div>
          </div>

          {/* SECTION 4: Interactive CTA Buttons Settings */}
          <div className="bg-stone-800 rounded-2xl p-5 border border-stone-700 shadow-md space-y-3">
            <h2 className="text-sm font-semibold text-stone-200 flex items-center space-x-2">
              <ExternalLink className="w-4 h-4 text-rose-400" />
              <span>Configurar Botões Clicáveis (WhatsApp / GPS)</span>
            </h2>

            <div>
              <label className="block text-[11px] font-medium text-stone-400 mb-1 flex items-center space-x-1">
                <MessageSquare className="w-3 h-3 text-emerald-400" />
                <span>WhatsApp RSVP (Confirmar Presença)</span>
              </label>
              <input
                type="text"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="DDD + Número"
                className="w-full bg-stone-900 border border-stone-700 rounded-lg p-2 text-xs text-stone-200 outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-stone-400 mb-1 flex items-center space-x-1">
                <MapPin className="w-3 h-3 text-blue-400" />
                <span>Link do Local no GPS (Google Maps / Waze)</span>
              </label>
              <input
                type="text"
                value={locationUrl}
                onChange={(e) => setLocationUrl(e.target.value)}
                className="w-full bg-stone-900 border border-stone-700 rounded-lg p-2 text-xs text-stone-200 outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-stone-400 mb-1 flex items-center space-x-1">
                <Gift className="w-3 h-3 text-amber-400" />
                <span>Link da Lista de Presentes</span>
              </label>
              <input
                type="text"
                value={giftListUrl}
                onChange={(e) => setGiftListUrl(e.target.value)}
                className="w-full bg-stone-900 border border-stone-700 rounded-lg p-2 text-xs text-stone-200 outline-none focus:border-rose-500"
              />
            </div>
          </div>

          <ArtLayersPanel design={design} setDesign={setDesign} />

        </div>

        {/* Right Column: Smartphone Screen Interactive Mockup (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center space-y-6">
          
          {/* Smartphone Frame Container */}
          <div className="relative w-80 h-[600px] bg-stone-950 rounded-[42px] border-4 border-stone-700 shadow-2xl p-3 flex flex-col justify-between overflow-hidden">
            {/* Top Speaker Notch */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-4 bg-stone-900 rounded-b-xl z-30 flex items-center justify-center">
              <div className="w-8 h-1 bg-stone-700 rounded-full" />
            </div>

            {/* Screen Inner Viewport (9:16 Aspect) */}
            <div
              className="relative w-full h-full rounded-[32px] overflow-hidden flex flex-col justify-between p-4 text-center select-none"
              style={{
                backgroundColor: design.bgColor || '#FAF5F8',
                backgroundImage: design.customPatternImageUrl ? `url("${design.customPatternImageUrl}")` : 'none',
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
            >
              {/* Child Photo / 3D Avatar Overlay */}
              {showChildPhoto && (
                <div
                  className="absolute left-1/2 -translate-x-1/2 transition-all duration-300 z-10"
                  style={{ top: `${photoYPosition}%` }}
                >
                  <div
                    className={`relative overflow-hidden bg-stone-800 shadow-xl border-4 ${
                      photoFrameStyle === 'rounded_square'
                        ? 'rounded-2xl border-amber-400'
                        : 'rounded-full border-amber-400'
                    }`}
                    style={{
                      width: `${(photoSize / 100) * 110}px`,
                      height: `${(photoSize / 100) * 110}px`
                    }}
                  >
                    {childPhotoUrl ? (
                      <img src={childPhotoUrl} alt="Foto Aniversariante" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-rose-100 text-rose-500">
                        <User size={32} />
                        <span className="text-[9px] font-bold mt-1">Sua Foto</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Invitation Texts Content */}
              <div className="pt-6 space-y-1 z-20">
                {/* Space reserved for photo if shown above */}
                <div style={{ height: showChildPhoto ? `${(photoSize / 100) * 110 + 20}px` : '40px' }} />

                <h2 className="font-serif font-bold text-stone-900 text-2xl drop-shadow-sm leading-tight">
                  {childName || 'Sophia'}
                </h2>
                
                <p className="text-xs font-bold text-amber-700 uppercase tracking-wider">
                  {childAge || 'Meu 1º Aninho'}
                </p>

                <p className="text-[11px] italic text-stone-600 px-4 pt-1">
                  "{invitationPhrase}"
                </p>

                <div className="mx-auto my-2 py-1.5 px-3 bg-white/90 backdrop-blur rounded-xl border border-amber-300/60 text-[10px] text-stone-800 shadow-xs max-w-[220px]">
                  <p className="font-bold">📅 {eventDate}</p>
                  <p className="text-stone-600 font-semibold">⏰ {eventTime}</p>
                </div>

                <p className="text-[10px] font-semibold text-stone-700 px-2">
                  📍 {eventLocation}
                </p>
              </div>

              {/* Simulated Interactive CTA Buttons Section */}
              <div className="space-y-1.5 pb-2 z-20">
                <a
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[11px] font-bold shadow-md flex items-center justify-center space-x-1.5 transition-transform active:scale-95"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Confirmar Presença (RSVP)</span>
                </a>

                <a
                  href={locationUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-1.5 px-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-[11px] font-bold shadow-md flex items-center justify-center space-x-1.5 transition-transform active:scale-95"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Como Chegar (GPS)</span>
                </a>

                <a
                  href={giftListUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-1.5 px-3 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-[11px] font-bold shadow-md flex items-center justify-center space-x-1.5 transition-transform active:scale-95"
                >
                  <Gift className="w-3.5 h-3.5" />
                  <span>Lista de Presentes</span>
                </a>
              </div>
            </div>
          </div>

          {/* Export Button */}
          <div className="w-full max-w-md bg-stone-800 rounded-2xl p-4 border border-stone-700 shadow-md">
            <button
              onClick={handleExportDigitalPng}
              className="w-full py-3 px-4 bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-400 hover:to-rose-500 text-stone-950 font-bold text-xs rounded-xl transition-all shadow-md flex items-center justify-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>Baixar Convite Digital PNG (1080×1920)</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
