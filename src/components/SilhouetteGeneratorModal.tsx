import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  X,
  Printer,
  Sparkles,
  Scissors,
  CheckCircle2,
  RefreshCw,
  FileCode,
  Maximize2,
  Wand2,
  AlertTriangle,
  Upload,
  Move,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Layers,
  Image as ImageIcon,
  Grid
} from 'lucide-react';
import { DielineTemplate, DesignState, ArtLayer } from '../types';
import { DIELINE_TEMPLATES } from '../data/dielineTemplates';
import { drawArtLayerOnContext, getCachedImage } from '../utils/artLayerRenderer';
import {
  buildGeometry,
  bestFit,
  buildSvg,
  buildDxf,
  cutShapesToSvgPath,
  shapeToSvgPath,
  PAPER_SIZES,
  PaperSizeId,
  REG_MARK,
  DielineGeometry,
  SheetLayout
} from '../data/silhouetteGeometry';

interface SilhouetteGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  template?: DielineTemplate;
  design: DesignState;
  onUpdateDesign?: (updated: Partial<DesignState>) => void;
  setDesign?: React.Dispatch<React.SetStateAction<DesignState>>;
}

const FONT_OPTIONS = [
  { value: "'Playfair Display', Georgia, serif", label: "Serif Elegante (Playfair)" },
  { value: "'Dancing Script', 'Brush Script MT', cursive", label: "Cursiva Manuscrita (Dancing Script)" },
  { value: "'Pacifico', 'Comic Sans MS', cursive", label: "Cursiva Fofa (Pacifico)" },
  { value: "'Fredoka', cursive, sans-serif", label: "Infantil Arredondado (Fredoka)" },
  { value: "'Caveat', cursive", label: "Manuscrito (Caveat)" },
  { value: "'Montserrat', sans-serif", label: "Moderno Clean (Montserrat)" },
  { value: "Georgia, serif", label: "Clássico (Georgia)" },
  { value: "'Impact', sans-serif", label: "Destaque Bold (Impact)" }
];

const STYLE_PRESETS = [
  { id: 'aquarela', label: 'Aquarela suave' },
  { id: 'flat', label: 'Vetor flat / clean' },
  { id: 'fofo-3d', label: '3D fofo (cute render)' },
  { id: 'kraft', label: 'Rústico kraft' },
  { id: 'livre', label: 'Livre (só meu texto)' }
];

const EXPORT_DPI = 300;
const MM_TO_PX = EXPORT_DPI / 25.4; // ≈ 11.81 px/mm

export const SilhouetteGeneratorModal: React.FC<SilhouetteGeneratorModalProps> = ({
  isOpen,
  onClose,
  template,
  design,
  onUpdateDesign,
  setDesign
}) => {
  const activeTemplate = template || DIELINE_TEMPLATES.find((t) => t.id === design.boxType) || DIELINE_TEMPLATES[0];
  const updateDesign = onUpdateDesign || ((updated: Partial<DesignState>) => setDesign && setDesign((prev) => ({ ...prev, ...updated })));

  const [paperSize, setPaperSize] = useState<PaperSizeId>('A4');
  const [showRegMarks, setShowRegMarks] = useState(true);
  const [showGuides, setShowGuides] = useState(true);
  const [includeGuidesInPng, setIncludeGuidesInPng] = useState(false);
  const [bleedMm, setBleedMm] = useState(3);
  const [userScalePct, setUserScalePct] = useState(100);

  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiImageUrl, setAiImageUrl] = useState<string | null>(null);
  const [aiArtSpec, setAiArtSpec] = useState<any | null>(null);
  const [customPrompt, setCustomPrompt] = useState('');
  const [stylePreset, setStylePreset] = useState('fofo-3d');
  const [includeName, setIncludeName] = useState(true);

  // Avatar 3D Photo Drag & Drop State
  const [avatarPhotoUrl, setAvatarPhotoUrl] = useState<string | null>(null);
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const [aiTabMode, setAiTabMode] = useState<'avatar' | 'prompt'>('avatar');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const artImgRef = useRef<HTMLImageElement | null>(null);

  const { geo, layout }: { geo: DielineGeometry; layout: SheetLayout } = bestFit(
    buildGeometry(activeTemplate.id),
    paperSize,
    userScalePct / 100
  );

  // Center Avatar face directly on the front panel of the box
  const handleCenterFaceOnBox = useCallback(() => {
    const frontPanel = geo.panels.find((p) => p.id === 'front') || geo.panels[0];
    if (frontPanel && onUpdateDesign) {
      const frontCx = frontPanel.x + frontPanel.w / 2;
      const frontCy = frontPanel.y + frontPanel.h / 2;
      const geoCx = geo.widthMm / 2;
      const geoCy = geo.heightMm / 2;
      const targetOffX = Math.round(frontCx - geoCx);
      const targetOffY = Math.round(frontCy - geoCy);

      onUpdateDesign({
        imgOffsetX: targetOffX,
        imgOffsetY: targetOffY,
        imgScale: 85,
        imgMode: 'contain'
      });
    }
  }, [geo.panels, geo.widthMm, geo.heightMm, onUpdateDesign]);

  const handlePhotoDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingPhoto(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setAvatarPhotoUrl(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setAvatarPhotoUrl(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate3dAvatar = async () => {
    if (!avatarPhotoUrl && !customPrompt.trim()) {
      setAiError('Arraste/envie uma foto ou digite uma descrição para gerar o Avatar 3D.');
      return;
    }
    setLoadingAi(true);
    setAiError(null);
    try {
      const res = await fetch('/api/generate-3d-avatar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          photoBase64: avatarPhotoUrl,
          theme: design.themeName || 'Super Hero',
          gender: 'boy',
          childName: design.childName,
          childAge: design.childAge,
          boxTypeName: activeTemplate.name,
          customPrompt,
          stylePreset,
          colors: {
            primary: design.primaryColor,
            secondary: design.secondaryColor,
            accent: design.accentColor,
            bg: design.bgColor
          }
        })
      });

      const data = await res.json();
      if (data.success && data.imageUrl) {
        setAiImageUrl(data.imageUrl);

        // Center face on the front panel of the box automatically!
        const frontPanel = geo.panels.find((p) => p.id === 'front') || geo.panels[0];
        if (frontPanel && onUpdateDesign) {
          const frontCx = frontPanel.x + frontPanel.w / 2;
          const frontCy = frontPanel.y + frontPanel.h / 2;
          const geoCx = geo.widthMm / 2;
          const geoCy = geo.heightMm / 2;
          const targetOffX = Math.round(frontCx - geoCx);
          const targetOffY = Math.round(frontCy - geoCy);

          onUpdateDesign({
            customPatternImageUrl: data.imageUrl,
            imgOffsetX: targetOffX,
            imgOffsetY: targetOffY,
            imgScale: 85,
            imgMode: 'contain',
            imgRotation: 0,
            imgFlipH: false
          });
        }

        setAiArtSpec({
          layoutAdvice: `Avatar 3D gerado! Rosto posicionando perfeitamente no meio do painel frontal da caixa.`
        });
      } else {
        setAiError(data.error || 'Falha ao gerar o Avatar 3D.');
      }
    } catch (err: any) {
      console.error('Erro ao gerar avatar 3D:', err);
      setAiError('Erro de conexão com o servidor de IA.');
    } finally {
      setLoadingAi(false);
    }
  };

  // Mouse / Touch Dragging State for Direct Canvas Framing
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number; initialOffX: number; initialOffY: number } | null>(null);

  /* ---------------- arrastar imagem diretamente no canvas ---------------- */
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onUpdateDesign) return;
    setIsDragging(true);
    setDragStart({
      x: e.clientX,
      y: e.clientY,
      initialOffX: design.imgOffsetX || 0,
      initialOffY: design.imgOffsetY || 0,
    });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging || !dragStart || !onUpdateDesign) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scalePxToMm = layout.paperW / rect.width;
    const deltaX = (e.clientX - dragStart.x) * scalePxToMm / layout.scale;
    const deltaY = (e.clientY - dragStart.y) * scalePxToMm / layout.scale;

    onUpdateDesign({
      imgOffsetX: Math.round(dragStart.initialOffX + deltaX),
      imgOffsetY: Math.round(dragStart.initialOffY + deltaY),
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setDragStart(null);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!onUpdateDesign || e.touches.length !== 1) return;
    const touch = e.touches[0];
    setIsDragging(true);
    setDragStart({
      x: touch.clientX,
      y: touch.clientY,
      initialOffX: design.imgOffsetX || 0,
      initialOffY: design.imgOffsetY || 0,
    });
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDragging || !dragStart || !onUpdateDesign || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scalePxToMm = layout.paperW / rect.width;
    const deltaX = (touch.clientX - dragStart.x) * scalePxToMm / layout.scale;
    const deltaY = (touch.clientY - dragStart.y) * scalePxToMm / layout.scale;

    onUpdateDesign({
      imgOffsetX: Math.round(dragStart.initialOffX + deltaX),
      imgOffsetY: Math.round(dragStart.initialOffY + deltaY),
    });
  };

  /* ---------------- upload de imagem do pc ---------------- */
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onUpdateDesign) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result as string;
        setAiImageUrl(url);
        onUpdateDesign({ customPatternImageUrl: url });
      };
      reader.readAsDataURL(file);
    }
  };

  /* ---------------- carregamento da imagem de arte ---------------- */
  useEffect(() => {
    if (design.customPatternImageUrl && !aiImageUrl) {
      setAiImageUrl(design.customPatternImageUrl);
    }
  }, [design.customPatternImageUrl]);

  /* ---------------- geração da arte por IA ---------------- */
  const handleGenerateAiArt = async () => {
    setLoadingAi(true);
    setAiError(null);
    try {
      const res = await fetch('/api/generate-silhouette-sheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme: design.themeName,
          childName: design.childName,
          childAge: design.childAge,
          boxTypeName: activeTemplate.name,
          customPrompt,
          stylePreset,
          colors: {
            primary: design.primaryColor,
            secondary: design.secondaryColor,
            accent: design.accentColor,
            bg: design.bgColor
          }
        })
      });

      const data = await res.json();
      if (data.success) {
        if (data.imageUrl) setAiImageUrl(data.imageUrl);
        else setAiError('O modelo não retornou imagem. Tente reformular o desenho.');
        if (data.artSpec) setAiArtSpec(data.artSpec);
      } else {
        setAiError(data.error || 'Falha ao gerar a arte.');
      }
    } catch (err: any) {
      console.error('Erro ao gerar arte de molde com IA:', err);
      setAiError('Erro de conexão com o servidor de IA.');
    } finally {
      setLoadingAi(false);
    }
  };

  /* ---------------- renderização da folha (mesma geometria dos exports) ---------------- */
  const renderSheet = useCallback(
    (opts?: { forExport?: boolean }) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const { paperW, paperH, scale, offsetX, offsetY } = layout;
      canvas.width = Math.round(paperW * MM_TO_PX);
      canvas.height = Math.round(paperH * MM_TO_PX);

      const drawGuides = opts?.forExport ? includeGuidesInPng : showGuides;

      // 1. Papel branco
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 2. Marcas de registro Silhouette (Tipo 1) — posições exatas em mm
      if (showRegMarks) {
        ctx.save();
        ctx.scale(MM_TO_PX, MM_TO_PX);
        ctx.fillStyle = '#000000';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = REG_MARK.strokeMm;
        // quadrado sólido (superior esquerdo)
        ctx.fillRect(REG_MARK.insetMm, REG_MARK.insetMm, REG_MARK.squareMm, REG_MARK.squareMm);
        // "L" superior direito
        ctx.beginPath();
        ctx.moveTo(paperW - REG_MARK.insetMm - REG_MARK.armMm, REG_MARK.insetMm);
        ctx.lineTo(paperW - REG_MARK.insetMm, REG_MARK.insetMm);
        ctx.lineTo(paperW - REG_MARK.insetMm, REG_MARK.insetMm + REG_MARK.armMm);
        ctx.stroke();
        // "L" inferior esquerdo
        ctx.beginPath();
        ctx.moveTo(REG_MARK.insetMm, paperH - REG_MARK.insetMm - REG_MARK.armMm);
        ctx.lineTo(REG_MARK.insetMm, paperH - REG_MARK.insetMm);
        ctx.lineTo(REG_MARK.insetMm + REG_MARK.armMm, paperH - REG_MARK.insetMm);
        ctx.stroke();
        ctx.restore();
      }

      // Transformação: mm do molde -> px da folha
      const toSheet = () => {
        ctx.setTransform(
          MM_TO_PX * scale,
          0,
          0,
          MM_TO_PX * scale,
          offsetX * MM_TO_PX,
          offsetY * MM_TO_PX
        );
      };

      const cutPath = new Path2D(cutShapesToSvgPath(geo.cut));
      const outerPath = new Path2D(shapeToSvgPath(geo.cut[0]));
      const img = artImgRef.current;

      toSheet();

      // Framing parameters
      const imgScale = (design.imgScale ?? 100) / 100;
      const imgOffX = design.imgOffsetX ?? 0;
      const imgOffY = design.imgOffsetY ?? 0;
      const imgRot = ((design.imgRotation ?? 0) * Math.PI) / 180;
      const imgMode = design.imgMode || 'cover';

      // Desenhar arte enquadrada
      const drawFramedImage = () => {
        const artLayers = design.artLayers || [];
        if (artLayers.length > 0) {
          const sortedLayers = [...artLayers].sort((a, b) => a.zIndex - b.zIndex);
          for (const layer of sortedLayers) {
            const layerImg = getCachedImage(layer.url);
            if (layerImg) {
              drawArtLayerOnContext(ctx, layerImg, layer, geo.widthMm, geo.heightMm);
            }
          }
          return;
        }

        if (!img) return;

        if (imgMode === 'tile') {
          const pat = ctx.createPattern(img, 'repeat');
          if (pat) {
            const patScale = (geo.widthMm / img.width) * imgScale;
            const matrix = new DOMMatrix()
              .translate(imgOffX, imgOffY)
              .rotate(design.imgRotation ?? 0)
              .scale(patScale, patScale);
            pat.setTransform(matrix);
            ctx.fillStyle = pat;
            ctx.fillRect(-20, -20, geo.widthMm + 40, geo.heightMm + 40);
          }
        } else {
          const cx = geo.widthMm / 2 + imgOffX;
          const cy = geo.heightMm / 2 + imgOffY;

          ctx.save();
          ctx.translate(cx, cy);
          if (imgRot !== 0) ctx.rotate(imgRot);

          const arMold = geo.widthMm / geo.heightMm;
          const arImg = img.width / img.height;
          let dw = geo.widthMm * imgScale;
          let dh = geo.heightMm * imgScale;

          if (imgMode === 'contain') {
            if (arImg > arMold) {
              dw = geo.widthMm * imgScale;
              dh = dw / arImg;
            } else {
              dh = geo.heightMm * imgScale;
              dw = dh * arImg;
            }
          } else {
            // cover
            if (arImg > arMold) {
              dh = geo.heightMm * imgScale;
              dw = dh * arImg;
            } else {
              dw = geo.widthMm * imgScale;
              dh = dw / arImg;
            }
          }

          ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
          ctx.restore();
        }
      };

      // 3. Sangria: anel de arte ao redor do contorno externo (+bleed mm)
      if (bleedMm > 0) {
        ctx.save();
        if (img) {
          ctx.lineWidth = bleedMm * 2;
          ctx.lineJoin = 'round';
          ctx.save();
          drawFramedImage();
          ctx.restore();
          ctx.strokeStyle = design.bgColor || '#FAF6F0';
        } else {
          ctx.strokeStyle = design.bgColor || '#FAF6F0';
          ctx.lineWidth = bleedMm * 2;
          ctx.lineJoin = 'round';
          ctx.stroke(outerPath);
        }
        ctx.restore();
      }

      // 4. Arte recortada DENTRO da faca (clip pelo contorno + furos)
      ctx.save();
      ctx.clip(cutPath, 'evenodd');
      if (img) {
        drawFramedImage();
      } else {
        ctx.fillStyle = design.bgColor || '#FAF6F0';
        ctx.fillRect(0, 0, geo.widthMm, geo.heightMm);
        ctx.fillStyle = design.primaryColor || '#89A47E';
        ctx.globalAlpha = 0.12;
        geo.panels.forEach((p, i) => {
          if (i % 2 === 0) ctx.fillRect(p.x, p.y, p.w, p.h);
        });
        ctx.globalAlpha = 1;
      }

      // 5. Abas de cola SEM tinta (branco por cima da arte)
      ctx.fillStyle = '#FFFFFF';
      geo.glue.forEach((g) => ctx.fillRect(g.x, g.y, g.w, g.h));
      ctx.restore();

      // rótulo das abas de cola
      ctx.fillStyle = '#9AA3AF';
      geo.glue.forEach((g) => {
        ctx.save();
        ctx.translate(g.x + g.w / 2, g.y + g.h / 2);
        if (g.h > g.w) ctx.rotate(-Math.PI / 2);
        ctx.font = `600 ${Math.min(3.2, g.w * 0.6)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(g.label || 'COLA', 0, 0);
        ctx.restore();
      });

      // 6. Nome / idade / texto extra no painel frontal
      if (includeName && (design.childName || design.childAge || design.extraText)) {
        const front = geo.panels.find((p) => p.id === 'front') || geo.panels[0];
        if (front) {
          const cx = front.x + front.w / 2;
          const cy = front.y + front.h / 2;
          const badgeW = Math.min(front.w * 0.88, 64);
          const badgeH = Math.min(front.h * 0.48, 38);

          ctx.save();
          ctx.shadowColor = 'rgba(0,0,0,0.18)';
          ctx.shadowBlur = 1.5;
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.roundRect(cx - badgeW / 2, cy - badgeH / 2, badgeW, badgeH, 3);
          ctx.fill();
          ctx.restore();

          ctx.strokeStyle = design.accentColor || '#C9A227';
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.roundRect(cx - badgeW / 2 + 1.2, cy - badgeH / 2 + 1.2, badgeW - 2.4, badgeH - 2.4, 2.2);
          ctx.stroke();

          ctx.textAlign = 'center';

          // Nome
          if (design.childName) {
            ctx.fillStyle = design.textColor || design.primaryColor || '#5A5A40';
            const nameSize = badgeH * 0.30 * ((design.nameFontSize || 14) / 14);
            const nameFont = design.nameFontFamily || 'Georgia, serif';
            ctx.font = `700 ${nameSize}px ${nameFont}`;
            const nx = cx + (design.nameTextX || 0) * 0.2;
            const ny = cy - badgeH * 0.12 + (design.nameTextY || 0) * 0.2;
            ctx.fillText(design.childName, nx, ny, badgeW - 6);
          }

          // Idade
          if (design.childAge) {
            ctx.fillStyle = design.secondaryColor || '#8A8578';
            const ageSize = badgeH * 0.20 * ((design.ageFontSize || 11) / 11);
            const ageFont = design.ageFontFamily || 'sans-serif';
            ctx.font = `700 ${ageSize}px ${ageFont}`;
            const ax = cx + (design.ageTextX || 0) * 0.2;
            const ay = cy + badgeH * 0.16 + (design.ageTextY || 0) * 0.2;
            ctx.fillText(design.childAge, ax, ay, badgeW - 6);
          }

          // Texto Extra (Informações Adicionais)
          if (design.extraText) {
            ctx.fillStyle = design.textColor || design.primaryColor || '#5A5A40';
            const extraSize = badgeH * 0.16 * ((design.extraTextFontSize || 9) / 9);
            const extraFont = design.extraTextFontFamily || 'sans-serif';
            ctx.font = `600 ${extraSize}px ${extraFont}`;
            const ex = cx + (design.extraTextX || 0) * 0.2;
            const ey = cy + badgeH * 0.36 + (design.extraTextY || 0) * 0.2;
            ctx.fillText(design.extraText, ex, ey, badgeW - 6);
          }
        }
      }

      // 7. Guias de corte (vermelho) e vinco (azul) — conferência
      if (drawGuides) {
        ctx.strokeStyle = '#DC2626';
        ctx.lineWidth = 0.35;
        ctx.stroke(cutPath);

        ctx.strokeStyle = '#2563EB';
        ctx.lineWidth = 0.3;
        ctx.setLineDash([3, 2]);
        geo.crease.forEach((c) => {
          ctx.beginPath();
          ctx.moveTo(c.x1, c.y1);
          ctx.lineTo(c.x2, c.y2);
          ctx.stroke();
        });
        ctx.setLineDash([]);
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
    },
    [layout, geo, bleedMm, showRegMarks, showGuides, includeGuidesInPng, includeName, design]
  );

  useEffect(() => {
    if (!aiImageUrl) {
      artImgRef.current = null;
      renderSheet();
      return;
    }
    const img = new Image();
    img.onload = () => {
      artImgRef.current = img;
      renderSheet();
    };
    img.src = aiImageUrl;
  }, [aiImageUrl, renderSheet]);

  useEffect(() => {
    if (isOpen) renderSheet();
  }, [isOpen, renderSheet, paperSize, userScalePct]);

  if (!isOpen) return null;

  /* ---------------- downloads ---------------- */
  const baseName = `${activeTemplate.id}_${(design.childName || 'molde').replace(/\s+/g, '_')}`;

  const triggerDownload = (href: string, filename: string, revoke = false) => {
    const link = document.createElement('a');
    link.href = href;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    if (revoke) URL.revokeObjectURL(href);
  };

  const handleDownloadPng = () => {
    renderSheet({ forExport: true });
    const canvas = canvasRef.current;
    if (!canvas) return;
    triggerDownload(canvas.toDataURL('image/png', 1.0), `Silhouette_PrintCut_${baseName}_300dpi.png`);
    renderSheet();
  };

  const handleDownloadSvg = () => {
    const svg = buildSvg(geo, layout, { artDataUrl: aiImageUrl, includeRegMarks: showRegMarks });
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    triggerDownload(URL.createObjectURL(blob), `Silhouette_Faca_${baseName}.svg`, true);
  };

  const handleDownloadDxf = () => {
    const dxf = buildDxf(geo, layout);
    const blob = new Blob([dxf], { type: 'application/dxf' });
    triggerDownload(URL.createObjectURL(blob), `Silhouette_Faca_${baseName}.dxf`, true);
  };

  const scaleWarning = layout.scale < (userScalePct / 100) * 0.999;

  return (
    <div className="fixed inset-0 z-50 bg-[#3d3d3d]/60 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white border border-[#e5e1d8] rounded-2xl max-w-5xl w-full p-6 shadow-2xl flex flex-col max-h-[95vh] text-[#3d3d3d]">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#e5e1d8]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#5A5A40] text-white rounded-lg flex items-center justify-center shadow-xs shrink-0">
              <Printer size={22} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#3d3d3d] font-serif-title italic flex items-center gap-2">
                Print &amp; Cut Silhouette — Arte de IA no formato da faca
                <span className="text-[10px] px-2.5 py-0.5 bg-[#89A47E]/20 text-[#5A5A40] border border-[#89A47E]/30 rounded-full font-sans font-bold uppercase tracking-wider not-italic">
                  Cameo &amp; Portrait
                </span>
              </h3>
              <p className="text-xs text-[#8a8578]">
                Descreva qualquer desenho → a IA gera a arte → ela é recortada na geometria real do molde, com
                marcas de registro, sangria e abas de cola em branco. PNG, SVG e DXF saem 100% alinhados.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-[#8a8578] hover:text-[#3d3d3d] rounded-lg hover:bg-[#f8f6f2] transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Main 2-Column Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 my-4 overflow-y-auto pr-1 flex-1 items-start">
          {/* Left: Preview */}
          <div className="lg:col-span-7 bg-[#efede8] p-4 rounded-xl border border-[#e5e1d8] flex flex-col items-center justify-center min-h-[420px] relative shadow-inner">
            <div className="text-[10px] uppercase font-bold text-[#8a8578] mb-2 flex items-center gap-2">
              <Maximize2 size={12} />
              Folha {paperSize} • {activeTemplate.name} • molde final: {(layout.finalWidthMm / 10).toFixed(1)} ×{' '}
              {(layout.finalHeightMm / 10).toFixed(1)} cm
            </div>

            <canvas
              ref={canvasRef}
              className={`w-full max-w-[440px] shadow-lg rounded-lg border border-[#d1cdbf] bg-white transition-shadow ${
                isDragging ? 'cursor-grabbing ring-2 ring-[#5A5A40]' : 'cursor-grab'
              }`}
              style={{ aspectRatio: `${layout.paperW} / ${layout.paperH}` }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleMouseUp}
            />

            <div className="mt-2.5 text-[11px] text-[#5A5A40] text-center font-bold bg-[#89A47E]/15 px-3 py-1.5 rounded-full border border-[#89A47E]/30 flex items-center justify-center gap-1.5 shadow-2xs">
              <Move size={13} className="shrink-0" />
              Arraste a imagem no canvas com o mouse para enquadrar no lugar desejado!
            </div>

            <div className="mt-3 text-[11px] text-[#5a564d] text-center font-medium bg-white/80 backdrop-blur px-3 py-1.5 rounded-full border border-[#e5e1d8]">
              ✦ {geo.boxInfo}
              {scaleWarning && ' • molde reduzido automaticamente para caber na folha'}
            </div>
          </div>

          {/* Right: AI + settings */}
          <div className="lg:col-span-5 space-y-5">
            {/* AI Generator */}
            <div className="bg-[#fcfaf7] p-4 rounded-xl border border-[#e5e1d8] space-y-3">
              <div className="flex items-center justify-between border-b border-[#e5e1d8] pb-2">
                <span className="text-xs font-bold text-[#5A5A40] uppercase tracking-wider flex items-center gap-1.5">
                  <Wand2 size={14} />
                  Criar Arte ou Avatar 3D por IA
                </span>
                <span className="text-[10px] text-[#8a8578]">Gemini AI</span>
              </div>

              {/* Mode Selector Tabs */}
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#efede8] rounded-xl border border-[#e5e1d8] text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setAiTabMode('avatar')}
                  className={`py-1.5 px-2 rounded-lg transition flex items-center justify-center gap-1.5 ${
                    aiTabMode === 'avatar'
                      ? 'bg-[#5A5A40] text-white shadow-xs'
                      : 'text-[#5a564d] hover:bg-white/60'
                  }`}
                >
                  <Upload size={13} />
                  📸 Avatar 3D da Foto
                </button>
                <button
                  type="button"
                  onClick={() => setAiTabMode('prompt')}
                  className={`py-1.5 px-2 rounded-lg transition flex items-center justify-center gap-1.5 ${
                    aiTabMode === 'prompt'
                      ? 'bg-[#5A5A40] text-white shadow-xs'
                      : 'text-[#5a564d] hover:bg-white/60'
                  }`}
                >
                  <Sparkles size={13} />
                  ✍️ Estampa por Texto
                </button>
              </div>

              {/* MODE 1: Avatar 3D da Foto Drag & Drop */}
              {aiTabMode === 'avatar' && (
                <div className="space-y-3">
                  <p className="text-[11px] text-[#8a8578] leading-tight">
                    Arraste a foto da criança/pessoa para gerar um <strong>Avatar 3D fofo estilo animação</strong> e posicionar o rosto exatamente no <strong>meio do painel frontal da caixa</strong>!
                  </p>

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingPhoto(true);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      setIsDraggingPhoto(false);
                    }}
                    onDrop={handlePhotoDrop}
                    className={`border-2 border-dashed rounded-xl p-3.5 text-center transition flex flex-col items-center justify-center gap-2 cursor-pointer ${
                      isDraggingPhoto
                        ? 'border-[#5A5A40] bg-[#89A47E]/20 scale-[1.01]'
                        : 'border-[#e5e1d8] hover:border-[#5A5A40] bg-white hover:bg-[#fcfaf7]'
                    }`}
                  >
                    {avatarPhotoUrl ? (
                      <div className="flex flex-col items-center gap-2 w-full">
                        <img
                          src={avatarPhotoUrl}
                          alt="Foto carregada"
                          className="w-20 h-20 object-cover rounded-full border-2 border-[#5A5A40] shadow-sm"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold text-[#5A5A40]">✓ Foto Selecionada</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setAvatarPhotoUrl(null);
                            }}
                            className="text-[10px] font-bold text-red-600 hover:underline"
                          >
                            Remover
                          </button>
                        </div>
                      </div>
                    ) : (
                      <label className="w-full flex flex-col items-center cursor-pointer">
                        <ImageIcon size={26} className="text-[#5A5A40] mb-1" />
                        <span className="text-xs font-bold text-[#3d3d3d]">
                          Arraste a foto aqui ou clique para selecionar
                        </span>
                        <span className="text-[10px] text-[#8a8578] mt-0.5">
                          Formato JPG, PNG ou WEBP • Foto do rosto
                        </span>
                        <input type="file" accept="image/*" onChange={handlePhotoSelect} className="hidden" />
                      </label>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#5a564d] mb-1">
                      Detalhes adicionais (opcional)
                    </label>
                    <input
                      type="text"
                      value={customPrompt}
                      onChange={(e) => setCustomPrompt(e.target.value)}
                      placeholder='Ex: "sorrindo com roupinha azul de leãozinho"'
                      className="w-full bg-white border border-[#e5e1d8] rounded-xl px-3 py-1.5 text-xs text-[#3d3d3d] focus:outline-none focus:border-[#5A5A40]"
                    />
                  </div>

                  <button
                    onClick={handleGenerate3dAvatar}
                    disabled={loadingAi}
                    className="w-full py-2.5 bg-[#5A5A40] hover:bg-[#4a4a35] text-white font-semibold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {loadingAi ? (
                      <>
                        <RefreshCw size={14} className="animate-spin" />
                        Gerando Avatar 3D &amp; Centralizando...
                      </>
                    ) : (
                      <>
                        <Sparkles size={14} />
                        ✨ Transformar Foto em Avatar 3D (Rosto no Meio da Caixa)
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* MODE 2: Estampa por Texto */}
              {aiTabMode === 'prompt' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#5a564d] mb-1">
                      Descreva o desenho da estampa
                    </label>
                    <textarea
                      value={customPrompt}
                      onChange={(e) => setCustomPrompt(e.target.value)}
                      rows={2}
                      placeholder='Ex: "dinossauros bebês verdes com balões laranja", "fadas com cogumelos rosa"...'
                      className="w-full bg-white border border-[#e5e1d8] rounded-xl px-3 py-2 text-xs text-[#3d3d3d] focus:outline-none focus:border-[#5A5A40] resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#5a564d] mb-1">Estilo</label>
                      <select
                        value={stylePreset}
                        onChange={(e) => setStylePreset(e.target.value)}
                        className="w-full bg-white border border-[#e5e1d8] rounded-lg px-2.5 py-1.5 text-xs text-[#3d3d3d]"
                      >
                        {STYLE_PRESETS.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <label className="flex items-end gap-2 cursor-pointer text-[11px] text-[#5a564d] pb-1.5">
                      <input
                        type="checkbox"
                        checked={includeName}
                        onChange={(e) => setIncludeName(e.target.checked)}
                        className="accent-[#5A5A40]"
                      />
                      Nome/idade no painel
                    </label>
                  </div>

                  <button
                    onClick={handleGenerateAiArt}
                    disabled={loadingAi}
                    className="w-full py-2.5 bg-[#5A5A40] hover:bg-[#4a4a35] text-white font-semibold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {loadingAi ? (
                      <>
                        <RefreshCw size={14} className="animate-spin" />
                        Gerando arte com IA...
                      </>
                    ) : (
                      <>
                        <Sparkles size={14} />
                        Gerar estampa no molde
                      </>
                    )}
                  </button>
                </div>
              )}

              {aiError && (
                <div className="text-[11px] text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200 flex items-start gap-1.5">
                  <AlertTriangle size={13} className="shrink-0 mt-0.5" />
                  {aiError}
                </div>
              )}

              {aiArtSpec?.layoutAdvice && (
                <div className="text-[11px] text-[#5a564d] bg-white p-2.5 rounded-lg border border-[#e5e1d8] leading-tight flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                  <span>{aiArtSpec.layoutAdvice}</span>
                </div>
              )}
            </div>

            {/* Image Framing & Positioning Controls */}
            {onUpdateDesign && (
              <div className="bg-[#fcfaf7] p-4 rounded-xl border border-[#e5e1d8] space-y-3.5">
                <div className="flex items-center justify-between border-b border-[#e5e1d8] pb-2">
                  <span className="text-xs font-bold text-[#5A5A40] uppercase tracking-wider flex items-center gap-1.5">
                    <Move size={14} />
                    Edição, Enquadramento &amp; Posição da Arte
                  </span>
                  <label className="cursor-pointer text-[11px] font-bold text-[#5A5A40] bg-white border border-[#e5e1d8] hover:bg-[#f4f0e8] px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-2xs">
                    <Upload size={12} />
                    Carregar Foto
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                </div>

                {/* Framing Mode Buttons */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-[#5a564d]">Modo de Aplicação da Estampa</label>
                  <div className="grid grid-cols-3 gap-1.5 text-xs">
                    {[
                      { id: 'cover', label: 'Preencher' },
                      { id: 'contain', label: 'Centralizar' },
                      { id: 'tile', label: 'Repetir (Tile)' }
                    ].map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => onUpdateDesign({ imgMode: mode.id as any })}
                        className={`py-1.5 px-2 rounded-lg font-bold text-[11px] transition ${
                          (design.imgMode || 'cover') === mode.id
                            ? 'bg-[#5A5A40] text-white shadow-2xs'
                            : 'bg-white border border-[#e5e1d8] text-[#3d3d3d] hover:bg-[#f4f0e8]'
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Zoom / Scale Slider */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-[#5a564d] flex items-center gap-1">
                      <ZoomIn size={12} /> Zoom / Tamanho da Arte
                    </span>
                    <span className="font-bold text-[#5A5A40]">{design.imgScale || 100}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min="30"
                      max="300"
                      value={design.imgScale || 100}
                      onChange={(e) => onUpdateDesign({ imgScale: Number(e.target.value) })}
                      className="flex-1 accent-[#5A5A40]"
                    />
                    <button
                      type="button"
                      onClick={() => onUpdateDesign({ imgScale: Math.max(30, (design.imgScale || 100) - 10) })}
                      className="px-2 py-0.5 bg-white border border-[#e5e1d8] rounded hover:bg-[#f4f0e8] font-bold text-xs"
                    >
                      -
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateDesign({ imgScale: Math.min(300, (design.imgScale || 100) + 10) })}
                      className="px-2 py-0.5 bg-white border border-[#e5e1d8] rounded hover:bg-[#f4f0e8] font-bold text-xs"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Offset X & Y */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[#5a564d]">Posição Horiz. (X)</span>
                      <span className="font-mono text-[10px] text-[#8a8578]">{design.imgOffsetX || 0}mm</span>
                    </div>
                    <input
                      type="range"
                      min="-120"
                      max="120"
                      value={design.imgOffsetX || 0}
                      onChange={(e) => onUpdateDesign({ imgOffsetX: Number(e.target.value) })}
                      className="w-full accent-[#5A5A40]"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[#5a564d]">Posição Vert. (Y)</span>
                      <span className="font-mono text-[10px] text-[#8a8578]">{design.imgOffsetY || 0}mm</span>
                    </div>
                    <input
                      type="range"
                      min="-120"
                      max="120"
                      value={design.imgOffsetY || 0}
                      onChange={(e) => onUpdateDesign({ imgOffsetY: Number(e.target.value) })}
                      className="w-full accent-[#5A5A40]"
                    />
                  </div>
                </div>

                {/* Center Face on Box Front Button */}
                <button
                  type="button"
                  onClick={handleCenterFaceOnBox}
                  className="w-full py-2 px-3 bg-[#89A47E] hover:bg-[#78936d] text-white font-bold text-xs rounded-xl shadow-2xs transition flex items-center justify-center gap-1.5"
                >
                  🎯 Centralizar Rosto no Meio da Caixa ({activeTemplate.name})
                </button>

                {/* Rotation & Reset Button */}
                <div className="flex items-center justify-between pt-1 border-t border-[#e5e1d8]">
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <span className="font-semibold text-[#5a564d] flex items-center gap-1">
                      <RotateCw size={12} /> Rotação:
                    </span>
                    {[0, 90, 180, 270].map((rot) => (
                      <button
                        key={rot}
                        type="button"
                        onClick={() => onUpdateDesign({ imgRotation: rot })}
                        className={`px-2 py-0.5 rounded border text-[10px] font-bold transition ${
                          (design.imgRotation || 0) === rot
                            ? 'bg-[#5A5A40] text-white border-[#5A5A40]'
                            : 'bg-white border-[#e5e1d8] text-[#3d3d3d] hover:bg-[#f4f0e8]'
                        }`}
                      >
                        {rot}°
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateDesign({
                        imgOffsetX: 0,
                        imgOffsetY: 0,
                        imgScale: 100,
                        imgRotation: 0,
                        imgMode: 'cover'
                      })
                    }
                    className="text-[10px] font-bold text-[#8a8578] hover:text-[#3d3d3d] underline"
                  >
                    Resetar
                  </button>
                </div>
              </div>
            )}

            {/* Font & Text Size Settings */}
            {onUpdateDesign && (
              <div className="bg-[#fcfaf7] p-4 rounded-xl border border-[#e5e1d8] space-y-3">
                <span className="text-xs font-bold text-[#5a564d] uppercase tracking-wider block border-b border-[#e5e1d8] pb-2">
                  Fonte &amp; Tamanho da Letra e Número
                </span>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  {/* Name Font & Size */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-[#5a564d]">Fonte do Nome</label>
                    <select
                      value={design.nameFontFamily || "'Playfair Display', Georgia, serif"}
                      onChange={(e) => onUpdateDesign({ nameFontFamily: e.target.value })}
                      className="w-full bg-white border border-[#e5e1d8] rounded-lg px-2 py-1 text-xs text-[#3d3d3d]"
                    >
                      {FONT_OPTIONS.map((f) => (
                        <option key={f.value} value={f.value}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] text-[#8a8578]">Tam. Nome: {design.nameFontSize || 14}</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onUpdateDesign({ nameFontSize: Math.max(8, (design.nameFontSize || 14) - 2) })}
                          className="px-2 py-0.5 bg-white border border-[#e5e1d8] rounded hover:bg-[#f4f0e8] text-xs font-bold"
                        >
                          -
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateDesign({ nameFontSize: Math.min(32, (design.nameFontSize || 14) + 2) })}
                          className="px-2 py-0.5 bg-white border border-[#e5e1d8] rounded hover:bg-[#f4f0e8] text-xs font-bold"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Age Font & Size */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-[#5a564d]">Fonte do Número/Idade</label>
                    <select
                      value={design.ageFontFamily || "'Plus Jakarta Sans', sans-serif"}
                      onChange={(e) => onUpdateDesign({ ageFontFamily: e.target.value })}
                      className="w-full bg-white border border-[#e5e1d8] rounded-lg px-2 py-1 text-xs text-[#3d3d3d]"
                    >
                      {FONT_OPTIONS.map((f) => (
                        <option key={f.value} value={f.value}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] text-[#8a8578]">Tam. Idade: {design.ageFontSize || 11}</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onUpdateDesign({ ageFontSize: Math.max(6, (design.ageFontSize || 11) - 2) })}
                          className="px-2 py-0.5 bg-white border border-[#e5e1d8] rounded hover:bg-[#f4f0e8] text-xs font-bold"
                        >
                          -
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateDesign({ ageFontSize: Math.min(28, (design.ageFontSize || 11) + 2) })}
                          className="px-2 py-0.5 bg-white border border-[#e5e1d8] rounded hover:bg-[#f4f0e8] text-xs font-bold"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Print & Cut Settings */}
            <div className="bg-[#fcfaf7] p-4 rounded-xl border border-[#e5e1d8] space-y-3">
              <span className="text-xs font-bold text-[#5a564d] uppercase tracking-wider block border-b border-[#e5e1d8] pb-2">
                Folha, escala e sangria
              </span>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold text-[#5a564d] mb-1">Papel</label>
                  <select
                    value={paperSize}
                    onChange={(e) => setPaperSize(e.target.value as PaperSizeId)}
                    className="w-full bg-white border border-[#e5e1d8] rounded-lg px-2.5 py-1.5 text-xs text-[#3d3d3d]"
                  >
                    {(Object.keys(PAPER_SIZES) as PaperSizeId[]).map((id) => (
                      <option key={id} value={id}>
                        {PAPER_SIZES[id].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#5a564d] mb-1">Sangria</label>
                  <select
                    value={bleedMm}
                    onChange={(e) => setBleedMm(Number(e.target.value))}
                    className="w-full bg-white border border-[#e5e1d8] rounded-lg px-2.5 py-1.5 text-xs text-[#3d3d3d]"
                  >
                    <option value={0}>Sem sangria (0mm)</option>
                    <option value={3}>Recomendado (+3mm)</option>
                    <option value={5}>Larga (+5mm)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#5a564d] mb-1">
                  Escala do molde: {userScalePct}%
                </label>
                <input
                  type="range"
                  min={50}
                  max={120}
                  value={userScalePct}
                  onChange={(e) => setUserScalePct(Number(e.target.value))}
                  className="w-full accent-[#5A5A40]"
                />
              </div>

              <div className="space-y-2 text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-[#5a564d]">
                  <input
                    type="checkbox"
                    checked={showRegMarks}
                    onChange={(e) => setShowRegMarks(e.target.checked)}
                    className="accent-[#5A5A40]"
                  />
                  Marcas de registro Silhouette (Tipo 1)
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-[#5a564d]">
                  <input
                    type="checkbox"
                    checked={showGuides}
                    onChange={(e) => setShowGuides(e.target.checked)}
                    className="accent-[#5A5A40]"
                  />
                  Mostrar linhas de corte/vinco no preview
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-[#5a564d]">
                  <input
                    type="checkbox"
                    checked={includeGuidesInPng}
                    onChange={(e) => setIncludeGuidesInPng(e.target.checked)}
                    className="accent-[#5A5A40]"
                  />
                  Incluir linhas no PNG impresso (desmarque para o corte final!)
                </label>
              </div>
            </div>

            {/* Downloads */}
            <div className="space-y-2 pt-1">
              <button
                onClick={handleDownloadPng}
                className="w-full py-3 bg-[#5A5A40] hover:bg-[#4a4a35] text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2"
              >
                <Printer size={16} />
                1. Baixar PNG de impressão (300 DPI + marcas de registro)
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleDownloadDxf}
                  className="py-2.5 bg-white hover:bg-[#f8f6f2] text-[#5A5A40] border border-[#5A5A40] font-bold text-xs rounded-xl shadow-2xs transition flex items-center justify-center gap-1.5"
                >
                  <Scissors size={14} />
                  2. DXF da faca (Studio grátis)
                </button>

                <button
                  onClick={handleDownloadSvg}
                  className="py-2.5 bg-white hover:bg-[#f8f6f2] text-[#5A5A40] border border-[#5A5A40] font-bold text-xs rounded-xl shadow-2xs transition flex items-center justify-center gap-1.5"
                >
                  <FileCode size={14} />
                  2. SVG (Studio DE / Corel)
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Instructions */}
        <div className="pt-3 border-t border-[#e5e1d8] flex flex-wrap items-center justify-between text-xs text-[#8a8578] gap-2">
          <div className="flex items-center gap-2 max-w-3xl">
            <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
            <span>
              Fluxo: 1) Imprima o PNG em 100% (sem "ajustar à página"). 2) No Silhouette Studio, configure a
              página {paperSize} e ative marcas de registro com comprimento {REG_MARK.armMm}mm, espessura{' '}
              {REG_MARK.strokeMm}mm e margem {REG_MARK.insetMm}mm. 3) Importe o DXF/SVG (ele já vem na posição
              exata da página). 4) Corte por linha: vermelho = corte, azul = vinco.
            </span>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#f8f6f2] hover:bg-[#ece8df] text-[#5a564d] rounded-full text-xs font-semibold border border-[#e5e1d8] transition"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
