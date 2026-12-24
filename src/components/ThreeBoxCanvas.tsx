import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { DesignState, DielineTemplate, ArtLayer } from '../types';
import { bestFit, buildGeometry, REG_MARK, cutShapesToSvgPath } from '../data/silhouetteGeometry';
import { drawArtLayerOnContext, getCachedImage } from '../utils/artLayerRenderer';

interface ThreeBoxCanvasProps {
  design: DesignState;
  template: DielineTemplate;
  isFolding: boolean;
  foldProgress: number; // 0 (flat sheet) to 1 (fully folded box)
  autoRotate: boolean;
  rotationX: number;
  rotationY: number;
  zoom: number;
  onRotateChange?: (rx: number, ry: number) => void;
}

export const ThreeBoxCanvas: React.FC<ThreeBoxCanvasProps> = ({
  design,
  template,
  isFolding,
  foldProgress,
  autoRotate,
  rotationX,
  rotationY,
  zoom,
  onRotateChange
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const patternImgRef = useRef<HTMLImageElement | null>(null);
  const [patternImgLoaded, setPatternImgLoaded] = React.useState<number>(0);

  // Scene state refs to avoid re-instantiating WebGL context unnecessarily
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const boxGroupRef = useRef<THREE.Group | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const isDraggingRef = useRef(false);
  const lastMousePosRef = useRef({ x: 0, y: 0 });
  const rotRef = useRef({ x: rotationX, y: rotationY });

  // Sync ref with props
  useEffect(() => {
    rotRef.current = { x: rotationX, y: rotationY };
  }, [rotationX, rotationY]);

  // Load custom pattern image if specified
  useEffect(() => {
    if (!design.customPatternImageUrl) {
      patternImgRef.current = null;
      setPatternImgLoaded((prev) => prev + 1);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = design.customPatternImageUrl;
    img.onload = () => {
      patternImgRef.current = img;
      setPatternImgLoaded((prev) => prev + 1);
    };
    img.onerror = () => {
      patternImgRef.current = null;
      setPatternImgLoaded((prev) => prev + 1);
    };
  }, [design.customPatternImageUrl]);

  // 1. Offscreen function to render the exact 2D sheet preview onto a Canvas
  const renderSheetCanvas = (): { canvas: HTMLCanvasElement; layout: any; geo: any } => {
    const baseGeo = buildGeometry(design.boxType);
    const { geo, layout } = bestFit(baseGeo, design.paperSize, design.userScale);

    const canvas = document.createElement('canvas');
    const widthPx = 2048;
    const pxPerMm = widthPx / layout.paperW;
    const heightPx = Math.round(layout.paperH * pxPerMm);

    canvas.width = widthPx;
    canvas.height = heightPx;

    const ctx = canvas.getContext('2d');
    if (!ctx) return { canvas, layout, geo };

    ctx.save();
    ctx.scale(pxPerMm, pxPerMm);

    // Background sheet (White paper)
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, layout.paperW, layout.paperH);

    // Registration marks
    if (design.showRegistrationMarks) {
      ctx.fillStyle = '#000000';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = REG_MARK.strokeMm;
      ctx.fillRect(REG_MARK.insetMm, REG_MARK.insetMm, REG_MARK.squareMm, REG_MARK.squareMm);

      ctx.beginPath();
      const trX = layout.paperW - REG_MARK.insetMm;
      const trY = REG_MARK.insetMm;
      ctx.moveTo(trX - REG_MARK.armMm, trY);
      ctx.lineTo(trX, trY);
      ctx.lineTo(trX, trY + REG_MARK.armMm);
      ctx.stroke();

      ctx.beginPath();
      const blX = REG_MARK.insetMm;
      const blY = layout.paperH - REG_MARK.insetMm;
      ctx.moveTo(blX, blY - REG_MARK.armMm);
      ctx.lineTo(blX, blY);
      ctx.lineTo(blX + REG_MARK.armMm, blY);
      ctx.stroke();
    }

    // Pattern & background clipped inside dieline contour
    ctx.save();
    ctx.translate(layout.offsetX, layout.offsetY);
    ctx.scale(layout.scale, layout.scale);

    const cutPathString = cutShapesToSvgPath(geo.cut);
    const clipPath = new Path2D(cutPathString);

    ctx.save();
    ctx.clip(clipPath, 'evenodd');

    ctx.fillStyle = design.bgColor || '#FAF6F0';
    ctx.fillRect(-10, -10, geo.widthMm + 20, geo.heightMm + 20);

    const artLayers = design.artLayers || [];
    if (artLayers.length > 0) {
      const sortedLayers = [...artLayers].sort((a, b) => a.zIndex - b.zIndex);
      for (const layer of sortedLayers) {
        const img = getCachedImage(layer.url);
        if (img) {
          drawArtLayerOnContext(ctx, img, layer, geo.widthMm, geo.heightMm);
        }
      }
    } else {
      const patternImg = patternImgRef.current;
      if (patternImg && patternImg.complete && patternImg.naturalWidth > 0) {
        const legacyLayer: ArtLayer = {
          id: 'legacy_pattern',
          name: 'Estampa',
          url: design.customPatternImageUrl || '',
          x: design.imgOffsetX,
          y: design.imgOffsetY,
          scale: design.imgScale,
          rotation: design.imgRotation,
          flipH: design.imgFlipH,
          opacity: 1.0,
          blendMode: 'normal',
          fadeEdge: 'none',
          fadeAmount: 0,
          visible: true,
          zIndex: 0
        };
        drawArtLayerOnContext(ctx, patternImg, legacyLayer, geo.widthMm, geo.heightMm);
      } else {
        ctx.fillStyle = design.primaryColor || '#5A5A40';
        ctx.globalAlpha = 0.08;
        ctx.font = 'bold 12mm sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Papelaria Mestra', geo.widthMm / 2, geo.heightMm / 2);
        ctx.globalAlpha = 1.0;
      }
    }
    ctx.restore();

    // Glue flaps
    for (const g of geo.glue) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(g.x, g.y, g.w, g.h);
      ctx.strokeStyle = '#E5E1D8';
      ctx.lineWidth = 0.2;
      ctx.strokeRect(g.x, g.y, g.w, g.h);
      ctx.fillStyle = '#8A8578';
      ctx.font = '3mm sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('COLA', g.x + g.w / 2, g.y + g.h / 2);
    }

    ctx.restore(); // end mold transform

    // Text Layers
    for (const layer of design.textLayers) {
      ctx.save();
      ctx.translate(layer.x, layer.y);
      ctx.rotate((layer.rotation * Math.PI) / 180);

      const sizeMm = layer.fontSize * 0.352778;
      const fontStyle = `${layer.italic ? 'italic ' : ''}${layer.bold ? 'bold ' : ''}${sizeMm}mm ${layer.fontFamily}`;
      ctx.font = fontStyle;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (layer.stroke) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = (layer.strokeWidth || 1.5) * 0.352778;
        ctx.lineJoin = 'round';
        ctx.strokeText(layer.text, 0, 0);
      }

      ctx.fillStyle = layer.fill;
      ctx.fillText(layer.text, 0, 0);
      ctx.restore();
    }

    ctx.restore();
    return { canvas, layout, geo };
  };

  // Helper to extract a material texture for a specific panel bounding box from full sheet
  const createPanelTexture = (
    sheetCanvas: HTMLCanvasElement,
    layout: any,
    panel: { x: number; y: number; w: number; h: number } | undefined,
    fallbackLabel?: string
  ): THREE.CanvasTexture => {
    const cropCanvas = document.createElement('canvas');
    cropCanvas.width = 512;
    cropCanvas.height = 512;
    const ctx = cropCanvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (panel && sheetCanvas) {
      const pxPerMm = sheetCanvas.width / layout.paperW;

      const srcX = (layout.offsetX + panel.x * layout.scale) * pxPerMm;
      const srcY = (layout.offsetY + panel.y * layout.scale) * pxPerMm;
      const srcW = Math.max(1, panel.w * layout.scale * pxPerMm);
      const srcH = Math.max(1, panel.h * layout.scale * pxPerMm);

      if (layout.rotated) {
        // When the paper layout is rotated 90deg clockwise to fit on sheet,
        // un-rotate the extracted panel texture by -90deg (-PI/2) so the 3D model face shows upright artwork
        ctx.save();
        ctx.translate(256, 256);
        ctx.rotate(-Math.PI / 2);
        ctx.drawImage(sheetCanvas, srcX, srcY, srcW, srcH, -256, -256, 512, 512);
        ctx.restore();
      } else {
        ctx.drawImage(sheetCanvas, srcX, srcY, srcW, srcH, 0, 0, 512, 512);
      }
    } else {
      ctx.fillStyle = design.bgColor || '#FAF6F0';
      ctx.fillRect(0, 0, 512, 512);
      if (fallbackLabel) {
        ctx.fillStyle = design.primaryColor || '#5A5A40';
        ctx.font = 'bold 36px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(fallbackLabel, 256, 256);
      }
    }

    const texture = new THREE.CanvasTexture(cropCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  };

  // 2. Initialize Three.js WebGL Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 420;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f0ece1');
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 1000);
    camera.position.set(0, 0, 380);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.3);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.4);
    dirLight1.position.set(120, 180, 200);
    dirLight1.castShadow = true;
    dirLight1.shadow.mapSize.width = 1024;
    dirLight1.shadow.mapSize.height = 1024;
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xffedd5, 0.7);
    dirLight2.position.set(-120, -80, -100);
    scene.add(dirLight2);

    // Studio Shadow Ground Plane
    const shadowPlaneGeo = new THREE.PlaneGeometry(350, 350);
    const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.15 });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -60;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // Group for the 3D Model
    const boxGroup = new THREE.Group();
    scene.add(boxGroup);
    boxGroupRef.current = boxGroup;

    // Animation Loop
    const animate = () => {
      animFrameRef.current = requestAnimationFrame(animate);

      if (boxGroupRef.current) {
        if (autoRotate) {
          rotRef.current.y += 0.8;
          if (onRotateChange) onRotateChange(rotRef.current.x, rotRef.current.y);
        }
        boxGroupRef.current.rotation.x = THREE.MathUtils.degToRad(rotRef.current.x);
        boxGroupRef.current.rotation.y = THREE.MathUtils.degToRad(rotRef.current.y);
      }

      if (cameraRef.current) {
        cameraRef.current.position.z = 380 / zoom;
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const newW = container.clientWidth;
      const newH = container.clientHeight;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      renderer.dispose();
    };
  }, []);

  // 3. Rebuild 3D Geometry and textures whenever design, foldProgress, or boxType changes
  useEffect(() => {
    if (!boxGroupRef.current || !sceneRef.current) return;

    const group = boxGroupRef.current;
    // Clear old children meshes and dispose GPU textures
    while (group.children.length > 0) {
      const child = group.children[0] as THREE.Mesh;
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach((m: any) => {
            if (m.map) m.map.dispose();
            m.dispose();
          });
        } else {
          const mat = child.material as any;
          if (mat.map) mat.map.dispose();
          mat.dispose();
        }
      }
      group.remove(child);
    }

    const { canvas: sheetCanvas, layout, geo } = renderSheetCanvas();

    const getPanel = (keywords: string[]) => {
      if (!geo?.panels) return null;
      for (const kw of keywords) {
        const found = geo.panels.find(
          (p: any) =>
            p &&
            ((p.id && p.id.toLowerCase() === kw) ||
              (p.name && p.name.toLowerCase().includes(kw)))
        );
        if (found) return found;
      }
      return geo.panels.find((p: any) =>
        p &&
        keywords.some(
          (kw) =>
            (p.id && p.id.toLowerCase().includes(kw)) ||
            (p.name && p.name.toLowerCase().includes(kw))
        )
      );
    };

    // Extract textures for each panel face
    const pFront = getPanel(['front', 'frente', 'corpo', 'face-1']);
    const pBack = getPanel(['back', 'verso', 'traseiro', 'face-3']);
    const pLeft = getPanel(['side-left', 'side-l', 'esq', 'face-2', 'twist-left']);
    const pRight = getPanel(['side-right', 'side-r', 'dir', 'face-4', 'twist-right']);
    const pTop = getPanel(['handle', 'top', 'tampa', 'pinch', 'lock', 'heart', 'band', 'aba']);
    const pBottom = getPanel(['bot', 'fundo', 'base']);

    const texFront = createPanelTexture(sheetCanvas, layout, pFront, 'Frente');
    const texBack = createPanelTexture(sheetCanvas, layout, pBack || pFront, 'Verso');
    const texLeft = createPanelTexture(sheetCanvas, layout, pLeft || pFront, 'Esq.');
    const texRight = createPanelTexture(sheetCanvas, layout, pRight || pFront, 'Dir.');
    const texTop = createPanelTexture(sheetCanvas, layout, pTop || pFront, 'Topo');
    const texBottom = createPanelTexture(sheetCanvas, layout, pBottom, 'Fundo');

    const createMat = (texture: THREE.CanvasTexture) =>
      new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.35,
        metalness: 0.05,
        side: THREE.DoubleSide
      });

    const matFront = createMat(texFront);
    const matBack = createMat(texBack);
    const matLeft = createMat(texLeft);
    const matRight = createMat(texRight);
    const matTop = createMat(texTop);
    const matBottom = createMat(texBottom);

    const fp = foldProgress; // 0 = flat, 1 = fully folded
    const boxType = design.boxType;

    // -------------------------------------------------------------
    // BUILD 3D GEOMETRY SPECIFIC TO SELECTED BOX TYPE
    // -------------------------------------------------------------
    if (boxType === 'caixa-alca') {
      // CAIXA MALETINHA COM ALÇA
      const W = 75,
        H = 80,
        D = 50,
        handleH = 35;
      const foldAngle = (Math.PI / 2) * fp;

      // Base Body Box
      const bodyGeo = new THREE.BoxGeometry(W, H, D);
      const bodyMaterials = [
        matRight, // +X
        matLeft, // -X
        matTop, // +Y
        matBottom, // -Y
        matFront, // +Z
        matBack // -Z
      ];
      const bodyMesh = new THREE.Mesh(bodyGeo, bodyMaterials);
      bodyMesh.castShadow = true;
      group.add(bodyMesh);

      // Handle Top Arched Panels (Front & Back Top Extension)
      const topShape = new THREE.Shape();
      topShape.moveTo(-W / 2, 0);
      topShape.lineTo(-W / 2, handleH * 0.7);
      topShape.quadraticCurveTo(0, handleH + 10, W / 2, handleH * 0.7);
      topShape.lineTo(W / 2, 0);
      topShape.closePath();

      // Handle Hole Cutout
      const holePath = new THREE.Path();
      holePath.absellipse(0, handleH * 0.5, 14, 7, 0, Math.PI * 2, true, 0);
      topShape.holes.push(holePath);

      const handleGeo = new THREE.ShapeGeometry(topShape);
      const handleMeshFront = new THREE.Mesh(handleGeo, matFront);
      handleMeshFront.position.set(0, H / 2, D / 2);
      handleMeshFront.rotation.x = -foldAngle * 0.3;
      group.add(handleMeshFront);

      const handleMeshBack = new THREE.Mesh(handleGeo, matBack);
      handleMeshBack.position.set(0, H / 2, -D / 2);
      handleMeshBack.rotation.y = Math.PI;
      handleMeshBack.rotation.x = -foldAngle * 0.3;
      group.add(handleMeshBack);
    } else if (boxType === 'caixa-milk') {
      // CAIXA MILK DE LEITE
      const S = 65,
        H = 90,
        roofH = 38;

      // Body Box
      const bodyGeo = new THREE.BoxGeometry(S, H, S);
      const bodyMaterials = [matRight, matLeft, matTop, matBottom, matFront, matBack];
      const bodyMesh = new THREE.Mesh(bodyGeo, bodyMaterials);
      group.add(bodyMesh);

      // Gable Roof Front (Pinch Top)
      const roofFrontShape = new THREE.Shape();
      roofFrontShape.moveTo(-S / 2, 0);
      roofFrontShape.lineTo(-S / 2, roofH * 0.8);
      roofFrontShape.lineTo(-S / 2 + 5, roofH);
      roofFrontShape.lineTo(S / 2 - 5, roofH);
      roofFrontShape.lineTo(S / 2, roofH * 0.8);
      roofFrontShape.lineTo(S / 2, 0);
      roofFrontShape.closePath();

      // Hole for Ribbon
      const holeLeft = new THREE.Path();
      holeLeft.absarc(-15, roofH * 0.75, 3, 0, Math.PI * 2, true);
      roofFrontShape.holes.push(holeLeft);

      const holeRight = new THREE.Path();
      holeRight.absarc(15, roofH * 0.75, 3, 0, Math.PI * 2, true);
      roofFrontShape.holes.push(holeRight);

      const roofGeo = new THREE.ShapeGeometry(roofFrontShape);

      // Front roof panel angled inward
      const roofFront = new THREE.Mesh(roofGeo, matFront);
      roofFront.position.set(0, H / 2, S / 2);
      roofFront.rotation.x = THREE.MathUtils.degToRad(-25 * fp);
      group.add(roofFront);

      // Back roof panel angled inward
      const roofBack = new THREE.Mesh(roofGeo, matBack);
      roofBack.position.set(0, H / 2, -S / 2);
      roofBack.rotation.y = Math.PI;
      roofBack.rotation.x = THREE.MathUtils.degToRad(-25 * fp);
      group.add(roofBack);

      // Left & Right triangular creased roof panels
      const triShape = new THREE.Shape();
      triShape.moveTo(-S / 2, 0);
      triShape.lineTo(0, roofH);
      triShape.lineTo(S / 2, 0);
      triShape.closePath();

      const triGeo = new THREE.ShapeGeometry(triShape);
      const triLeft = new THREE.Mesh(triGeo, matLeft);
      triLeft.position.set(-S / 2, H / 2, 0);
      triLeft.rotation.y = -Math.PI / 2;
      triLeft.rotation.x = THREE.MathUtils.degToRad(30 * fp);
      group.add(triLeft);

      const triRight = new THREE.Mesh(triGeo, matRight);
      triRight.position.set(S / 2, H / 2, 0);
      triRight.rotation.y = Math.PI / 2;
      triRight.rotation.x = THREE.MathUtils.degToRad(30 * fp);
      group.add(triRight);
    } else if (boxType === 'caixa-piramide') {
      // CAIXA PIRÂMIDE (CONE TREE)
      const S = 68,
        H = 140;

      // Create 4-sided pyramid cone
      const pyrGeo = new THREE.ConeGeometry(S * 0.72, H, 4, 1);
      pyrGeo.rotateY(Math.PI / 4); // align flat faces with X/Z axes

      // Materials for 4 faces
      const pyrMaterials = [matFront, matRight, matBack, matLeft];
      const pyrMesh = new THREE.Mesh(pyrGeo, pyrMaterials);
      pyrMesh.position.y = H / 2 - 10;
      pyrMesh.castShadow = true;
      group.add(pyrMesh);

      // Square Base
      const baseGeo = new THREE.PlaneGeometry(S, S);
      const baseMesh = new THREE.Mesh(baseGeo, matBottom);
      baseMesh.rotation.x = Math.PI / 2;
      baseMesh.position.y = -10;
      group.add(baseMesh);
    } else if (boxType === 'caixa-sushi') {
      // CAIXA SUSHI COM ALÇA / LOCK TAB
      const baseW = 65,
        baseD = 50,
        topW = 48,
        topD = 38,
        H = 75;

      const bodyGeo = new THREE.CylinderGeometry(
        topW * 0.6,
        baseW * 0.6,
        H,
        4
      );
      bodyGeo.rotateY(Math.PI / 4);

      const bodyMaterials = [matFront, matRight, matBack, matLeft];
      const bodyMesh = new THREE.Mesh(bodyGeo, bodyMaterials);
      bodyMesh.castShadow = true;
      group.add(bodyMesh);

      // Top Lock Flap
      const lockGeo = new THREE.BoxGeometry(topW * 0.8, 15 * fp, topD * 0.8);
      const lockMesh = new THREE.Mesh(lockGeo, matTop);
      lockMesh.position.y = H / 2 + 7.5 * fp;
      group.add(lockMesh);
    } else if (boxType === 'caixa-bala') {
      // CAIXA BALA (CANDY BOX WITH BOW-TIE PINCH ENDS)
      const bodyW = 75,
        bodyH = 55,
        bodyD = 55,
        neckW = 25,
        neckH = 30,
        flareW = 35;

      // Center Box Body
      const bodyGeo = new THREE.BoxGeometry(bodyW, bodyH, bodyD);
      const bodyMaterials = [matTop, matBottom, matTop, matBottom, matFront, matBack];
      const bodyMesh = new THREE.Mesh(bodyGeo, bodyMaterials);
      group.add(bodyMesh);

      // Left Pinched Neck & Flared End
      const neckGeo = new THREE.CylinderGeometry(neckH / 2, bodyH / 2, neckW, 4);
      neckGeo.rotateZ(Math.PI / 2);

      const neckLeft = new THREE.Mesh(neckGeo, matLeft);
      neckLeft.position.set(-bodyW / 2 - neckW / 2, 0, 0);
      group.add(neckLeft);

      const flareLeftGeo = new THREE.CylinderGeometry(bodyH / 2 + 5, neckH / 2, flareW, 4);
      flareLeftGeo.rotateZ(Math.PI / 2);
      const flareLeft = new THREE.Mesh(flareLeftGeo, matLeft);
      flareLeft.position.set(-bodyW / 2 - neckW - flareW / 2, 0, 0);
      group.add(flareLeft);

      // Right Pinched Neck & Flared End
      const neckRight = new THREE.Mesh(neckGeo, matRight);
      neckRight.position.set(bodyW / 2 + neckW / 2, 0, 0);
      group.add(neckRight);

      const flareRightGeo = new THREE.CylinderGeometry(bodyH / 2 + 5, neckH / 2, flareW, 4);
      flareRightGeo.rotateZ(-Math.PI / 2);
      const flareRight = new THREE.Mesh(flareRightGeo, matRight);
      flareRight.position.set(bodyW / 2 + neckW + flareW / 2, 0, 0);
      group.add(flareRight);
    } else if (boxType === 'caixa-bis-duplo') {
      // PORTA BIS DUPLO (SLEEVE OPEN BOX WITH FINGER NOTCH)
      const W = 62,
        H = 45,
        D = 42;

      const sleeveShape = new THREE.Shape();
      sleeveShape.moveTo(-W / 2, -H / 2);
      sleeveShape.lineTo(W / 2, -H / 2);
      sleeveShape.lineTo(W / 2, H / 2);
      // Finger Notch on top edge
      sleeveShape.lineTo(12, H / 2);
      sleeveShape.absarc(0, H / 2, 12, 0, Math.PI, true);
      sleeveShape.lineTo(-W / 2, H / 2);
      sleeveShape.closePath();

      const frontGeo = new THREE.ShapeGeometry(sleeveShape);
      const frontMesh = new THREE.Mesh(frontGeo, matFront);
      frontMesh.position.z = D / 2;
      group.add(frontMesh);

      const backMesh = new THREE.Mesh(frontGeo, matBack);
      backMesh.position.z = -D / 2;
      backMesh.rotation.y = Math.PI;
      group.add(backMesh);

      // Side & Bottom Plates
      const sideGeo = new THREE.PlaneGeometry(D, H);

      const leftMesh = new THREE.Mesh(sideGeo, matLeft);
      leftMesh.position.set(-W / 2, 0, 0);
      leftMesh.rotation.y = -Math.PI / 2;
      group.add(leftMesh);

      const rightMesh = new THREE.Mesh(sideGeo, matRight);
      rightMesh.position.set(W / 2, 0, 0);
      rightMesh.rotation.y = Math.PI / 2;
      group.add(rightMesh);

      const botGeo = new THREE.PlaneGeometry(W, D);
      const botMesh = new THREE.Mesh(botGeo, matBottom);
      botMesh.position.set(0, -H / 2, 0);
      botMesh.rotation.x = Math.PI / 2;
      group.add(botMesh);
    } else if (boxType === 'caixa-cubo') {
      // CAIXA CUBO COM TAMPA E ALÇA
      const S = 65;

      const cubeGeo = new THREE.BoxGeometry(S, S, S);
      const cubeMaterials = [matRight, matLeft, matTop, matBottom, matFront, matBack];
      const cubeMesh = new THREE.Mesh(cubeGeo, cubeMaterials);
      group.add(cubeMesh);

      // Top Handle Clip
      const handleGeo = new THREE.BoxGeometry(32, 18 * fp, 4);
      const handleMesh = new THREE.Mesh(handleGeo, matTop);
      handleMesh.position.set(0, S / 2 + 9 * fp, 0);
      group.add(handleMesh);
    } else if (boxType === 'caixa-coracao') {
      // CAIXA CORAÇÃO
      const heartShape = new THREE.Shape();
      const x = 0,
        y = 0;
      heartShape.moveTo(x + 25, y + 25);
      heartShape.bezierCurveTo(x + 25, y + 25, x + 20, y, x, y);
      heartShape.bezierCurveTo(x - 30, y, x - 30, y + 35, x - 30, y + 35);
      heartShape.bezierCurveTo(x - 30, y + 55, x - 10, y + 77, x + 25, y + 95);
      heartShape.bezierCurveTo(x + 60, y + 77, x + 80, y + 55, x + 80, y + 35);
      heartShape.bezierCurveTo(x + 80, y + 35, x + 80, y, x + 50, y);
      heartShape.bezierCurveTo(x + 35, y, x + 25, y + 25, x + 25, y + 25);

      const extrudeSettings = {
        depth: 45,
        bevelEnabled: true,
        bevelSegments: 2,
        steps: 1,
        bevelSize: 2,
        bevelThickness: 2
      };

      const heartGeo = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
      heartGeo.center();
      heartGeo.rotateX(Math.PI);

      const heartMesh = new THREE.Mesh(heartGeo, [matFront, matLeft]);
      heartMesh.castShadow = true;
      group.add(heartMesh);
    } else if (boxType === 'caixa-canudo') {
      // CAIXA CANUDO WITH STRAW
      const S = 58,
        H = 100,
        roofH = 25;

      const bodyGeo = new THREE.BoxGeometry(S, H, S);
      const bodyMaterials = [matRight, matLeft, matTop, matBottom, matFront, matBack];
      const bodyMesh = new THREE.Mesh(bodyGeo, bodyMaterials);
      group.add(bodyMesh);

      // Top Pinch Roof
      const roofShape = new THREE.Shape();
      roofShape.moveTo(-S / 2, 0);
      roofShape.lineTo(-S / 2, roofH);
      roofShape.lineTo(S / 2, roofH);
      roofShape.lineTo(S / 2, 0);
      roofShape.closePath();

      const roofGeo = new THREE.ShapeGeometry(roofShape);
      const roofFront = new THREE.Mesh(roofGeo, matFront);
      roofFront.position.set(0, H / 2, S / 2);
      roofFront.rotation.x = THREE.MathUtils.degToRad(-15 * fp);
      group.add(roofFront);

      const roofBack = new THREE.Mesh(roofGeo, matBack);
      roofBack.position.set(0, H / 2, -S / 2);
      roofBack.rotation.y = Math.PI;
      roofBack.rotation.x = THREE.MathUtils.degToRad(-15 * fp);
      group.add(roofBack);

      // 3D Paper Straw
      const strawGeo = new THREE.CylinderGeometry(3.5, 3.5, 75, 16);
      const strawMat = new THREE.MeshStandardMaterial({
        color: 0xee4466,
        roughness: 0.3,
        metalness: 0.1
      });
      const strawMesh = new THREE.Mesh(strawGeo, strawMat);
      strawMesh.position.set(0, H / 2 + 25, 0);
      strawMesh.castShadow = true;
      group.add(strawMesh);
    } else if (boxType === 'caixa-maleta-redonda') {
      // MALETA REDONDA
      const W = 80,
        H = 55,
        D = 48,
        archH = 40;

      const bodyGeo = new THREE.BoxGeometry(W, H, D);
      const bodyMaterials = [matRight, matLeft, matTop, matBottom, matFront, matBack];
      const bodyMesh = new THREE.Mesh(bodyGeo, bodyMaterials);
      group.add(bodyMesh);

      // Semicircular Top Arch with Handle
      const archShape = new THREE.Shape();
      archShape.moveTo(-W / 2, 0);
      archShape.absarc(0, 0, W / 2, Math.PI, 0, true);
      archShape.closePath();

      const hole = new THREE.Path();
      hole.absellipse(0, archH * 0.4, 15, 7, 0, Math.PI * 2, true, 0);
      archShape.holes.push(hole);

      const archGeo = new THREE.ShapeGeometry(archShape);
      const archFront = new THREE.Mesh(archGeo, matFront);
      archFront.position.set(0, H / 2, D / 2);
      group.add(archFront);

      const archBack = new THREE.Mesh(archGeo, matBack);
      archBack.position.set(0, H / 2, -D / 2);
      archBack.rotation.y = Math.PI;
      group.add(archBack);
    } else if (boxType === 'caixa-escalope-docinho') {
      // FORMINHA ESCALOPE DOCINHO
      const S = 35,
        H = 26;

      // Base square
      const baseGeo = new THREE.PlaneGeometry(S, S);
      const baseMesh = new THREE.Mesh(baseGeo, matBottom);
      baseMesh.rotation.x = -Math.PI / 2;
      group.add(baseMesh);

      // 4 Petals angled outward
      const petalShape = new THREE.Shape();
      petalShape.moveTo(-S / 2, 0);
      petalShape.lineTo(-S / 2 - 2, H);
      petalShape.quadraticCurveTo(0, H + 4, S / 2 + 2, H);
      petalShape.lineTo(S / 2, 0);
      petalShape.closePath();

      const petalGeo = new THREE.ShapeGeometry(petalShape);
      const angle = THREE.MathUtils.degToRad(35 * fp);

      const petalFront = new THREE.Mesh(petalGeo, matFront);
      petalFront.position.set(0, 0, S / 2);
      petalFront.rotation.x = angle;
      group.add(petalFront);

      const petalBack = new THREE.Mesh(petalGeo, matBack);
      petalBack.position.set(0, 0, -S / 2);
      petalBack.rotation.y = Math.PI;
      petalBack.rotation.x = angle;
      group.add(petalBack);

      const petalRight = new THREE.Mesh(petalGeo, matRight);
      petalRight.position.set(S / 2, 0, 0);
      petalRight.rotation.y = Math.PI / 2;
      petalRight.rotation.x = angle;
      group.add(petalRight);

      const petalLeft = new THREE.Mesh(petalGeo, matLeft);
      petalLeft.position.set(-S / 2, 0, 0);
      petalLeft.rotation.y = -Math.PI / 2;
      petalLeft.rotation.x = angle;
      group.add(petalLeft);

      // Brigadeiro sweet ball in the center!
      const sweetGeo = new THREE.SphereGeometry(12, 16, 16);
      const sweetMat = new THREE.MeshStandardMaterial({ color: 0x3d2314, roughness: 0.8 });
      const sweetMesh = new THREE.Mesh(sweetGeo, sweetMat);
      sweetMesh.position.set(0, 10, 0);
      group.add(sweetMesh);
    } else if (boxType === 'topo-de-bolo-3d') {
      // TOPO DE BOLO 3D EM 3 CAMADAS COM FITA BANANA E HASTES DE SUPORTE
      const W = 140, H = 160;

      // Layer 1: Base Fundo Lamicote
      const baseGeo = new THREE.PlaneGeometry(W, H);
      const baseMesh = new THREE.Mesh(baseGeo, matBack);
      baseMesh.position.set(0, 20, 0);
      group.add(baseMesh);

      // Fita Banana Spacers (Layer 1 -> Layer 2)
      const spacerGeo = new THREE.BoxGeometry(10, 10, 6);
      const spacerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
      
      const sp1 = new THREE.Mesh(spacerGeo, spacerMat);
      sp1.position.set(-W/3, 20 + H/3, 3);
      group.add(sp1);
      const sp2 = new THREE.Mesh(spacerGeo, spacerMat);
      sp2.position.set(W/3, 20 + H/3, 3);
      group.add(sp2);

      // Layer 2: Moldura Intermediaria (6mm forward)
      const midGeo = new THREE.PlaneGeometry(W * 0.85, H * 0.75);
      const midMesh = new THREE.Mesh(midGeo, matLeft);
      midMesh.position.set(0, 20, 6);
      group.add(midMesh);

      // Fita Banana Spacers (Layer 2 -> Layer 3)
      const sp3 = new THREE.Mesh(spacerGeo, spacerMat);
      sp3.position.set(0, 20, 9);
      group.add(sp3);

      // Layer 3: Destaque Frontal Nome 3D (12mm forward)
      const frontGeo = new THREE.PlaneGeometry(W * 0.7, H * 0.35);
      const frontMesh = new THREE.Mesh(frontGeo, matFront);
      frontMesh.position.set(0, 15, 12);
      group.add(frontMesh);

      // Support Acrylic/Paper Sticks
      const stickGeo = new THREE.CylinderGeometry(2.5, 2.5, 130, 16);
      const stickMat = new THREE.MeshStandardMaterial({ color: 0xdddddd, transparent: true, opacity: 0.85, roughness: 0.1 });

      const stickLeft = new THREE.Mesh(stickGeo, stickMat);
      stickLeft.position.set(-35, -45, -2);
      group.add(stickLeft);

      const stickRight = new THREE.Mesh(stickGeo, stickMat);
      stickRight.position.set(35, -45, -2);
      group.add(stickRight);

    } else if (boxType === 'capa-caderno-a5') {
      // CAPA DURA CADERNO A5 COM WIRE-O E BLOCO DE FOLHAS
      const W = 110, H = 150, coverThick = 3, pagesThick = 12;

      // Front Hardcover
      const coverGeo = new THREE.BoxGeometry(W, H, coverThick);
      const frontCover = new THREE.Mesh(coverGeo, matFront);
      frontCover.position.set(W/2 + 5, 0, pagesThick/2 + coverThick/2);
      group.add(frontCover);

      // Back Hardcover
      const backCover = new THREE.Mesh(coverGeo, matBack);
      backCover.position.set(W/2 + 5, 0, -pagesThick/2 - coverThick/2);
      group.add(backCover);

      // Inner Paper Block
      const pagesGeo = new THREE.BoxGeometry(W - 2, H - 4, pagesThick);
      const pagesMat = new THREE.MeshStandardMaterial({ color: 0xfffef9, roughness: 0.9 });
      const pagesMesh = new THREE.Mesh(pagesGeo, pagesMat);
      pagesMesh.position.set(W/2 + 4, 0, 0);
      group.add(pagesMesh);

      // Metallic Wire-O Spiral Rings along left spine
      const ringMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.85, roughness: 0.2 });
      for (let y = -H/2 + 10; y <= H/2 - 10; y += 12) {
        const ringGeo = new THREE.TorusGeometry(8, 1.8, 8, 24);
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.position.set(0, y, 0);
        ringMesh.rotation.y = Math.PI / 2;
        group.add(ringMesh);
      }

    } else if (boxType === 'calendario-mesa') {
      // CALENDÁRIO DE MESA TENDA A5
      const W = 140, H = 100, baseD = 50;

      // Triangular Tent Stand
      const tentShape = new THREE.Shape();
      tentShape.moveTo(-baseD/2, 0);
      tentShape.lineTo(baseD/2, 0);
      tentShape.lineTo(0, H);
      tentShape.closePath();

      const tentExtrude = new THREE.ExtrudeGeometry(tentShape, { depth: W, bevelEnabled: false });
      tentExtrude.center();
      tentExtrude.rotateY(Math.PI / 2);

      const tentMesh = new THREE.Mesh(tentExtrude, [matFront, matBack]);
      group.add(tentMesh);

      // Wire-O Rings on Top
      const ringMat = new THREE.MeshStandardMaterial({ color: 0xc0c0c0, metalness: 0.9, roughness: 0.2 });
      for (let x = -W/2 + 15; x <= W/2 - 15; x += 15) {
        const ringGeo = new THREE.TorusGeometry(5, 1.2, 8, 16);
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.position.set(x, H/2 - 2, 0);
        group.add(ringMesh);
      }

    } else if (boxType === 'tag-produto') {
      // TAG DE PRODUTO COM CORDÃO DE SISAL
      const W = 65, H = 110, thick = 2;

      const tagGeo = new THREE.BoxGeometry(W, H, thick);
      const tagMesh = new THREE.Mesh(tagGeo, [matLeft, matRight, matTop, matBottom, matFront, matBack]);
      group.add(tagMesh);

      // Top Hole
      const holeRingGeo = new THREE.TorusGeometry(4, 0.8, 8, 16);
      const holeRingMat = new THREE.MeshStandardMaterial({ color: 0xb0a080, roughness: 0.5 });
      const holeRing = new THREE.Mesh(holeRingGeo, holeRingMat);
      holeRing.position.set(0, H/2 - 12, thick/2 + 0.1);
      group.add(holeRing);

      // Hanging Twine String
      const twineCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, H/2 - 12, 0),
        new THREE.Vector3(0, H/2 + 20, 0),
        new THREE.Vector3(15, H/2 + 45, -5),
        new THREE.Vector3(0, H/2 + 70, 0)
      ]);
      const twineGeo = new THREE.TubeGeometry(twineCurve, 20, 1.2, 8, false);
      const twineMat = new THREE.MeshStandardMaterial({ color: 0xc2a679, roughness: 0.9 });
      const twineMesh = new THREE.Mesh(twineGeo, twineMat);
      group.add(twineMesh);

    } else if (boxType === 'cartao-agradecimento') {
      // CARTÃO DE AGRADECIMENTO UNBOXING FLOATING
      const W = 110, H = 150;
      const cardGeo = new THREE.PlaneGeometry(W, H);
      const cardMesh = new THREE.Mesh(cardGeo, matFront);
      cardMesh.castShadow = true;
      group.add(cardMesh);

    } else if (boxType === 'adesivo-lacre') {
      // ADESIVO LACRE CIRCULAR COM BRILHO
      const r = 45;
      const stickerGeo = new THREE.CylinderGeometry(r, r, 1.5, 32);
      const stickerMat = new THREE.MeshStandardMaterial({
        map: texFront,
        roughness: 0.15,
        metalness: 0.1,
        side: THREE.DoubleSide
      });
      const stickerMesh = new THREE.Mesh(stickerGeo, stickerMat);
      stickerMesh.rotation.x = Math.PI / 2;
      group.add(stickerMesh);

    } else if (boxType === 'mascara-especial-foil') {
      // MÁSCARA TÉCNICA COM EFEITO SHIMMER FOIL DOURADO
      const W = 120, H = 170;
      const baseGeo = new THREE.PlaneGeometry(W, H);
      const baseMesh = new THREE.Mesh(baseGeo, matFront);
      group.add(baseMesh);

      // Gold Foil Metallic Accent
      const foilMat = new THREE.MeshStandardMaterial({
        color: 0xd4af37,
        metalness: 0.95,
        roughness: 0.1,
        transparent: true,
        opacity: 0.85
      });
      const foilOverlay = new THREE.Mesh(baseGeo, foilMat);
      foilOverlay.position.z = 0.5;
      group.add(foilOverlay);

    } else if (boxType === 'convite-digital-916') {
      // SMARTPHONE 3D COM CONVITE DIGITAL 9:16 NA TELA
      const phoneW = 75, phoneH = 150, phoneThick = 7;

      // Glass & Metallic Body
      const bodyGeo = new THREE.BoxGeometry(phoneW, phoneH, phoneThick);
      const bodyMat = new THREE.MeshStandardMaterial({
        color: 0x1f1f1f,
        metalness: 0.9,
        roughness: 0.2
      });
      const phoneBody = new THREE.Mesh(bodyGeo, bodyMat);
      group.add(phoneBody);

      // Screen Glass
      const screenW = phoneW - 6, screenH = phoneH - 10;
      const screenGeo = new THREE.PlaneGeometry(screenW, screenH);
      const screenMat = new THREE.MeshStandardMaterial({
        map: texFront,
        roughness: 0.1,
        metalness: 0.05
      });
      const screenMesh = new THREE.Mesh(screenGeo, screenMat);
      screenMesh.position.z = phoneThick / 2 + 0.1;
      group.add(screenMesh);

      // Camera Bump
      const camGeo = new THREE.CylinderGeometry(5, 5, 2, 16);
      const camMat = new THREE.MeshStandardMaterial({ color: 0x050505, metalness: 0.9 });
      const camMesh = new THREE.Mesh(camGeo, camMat);
      camMesh.rotation.x = Math.PI / 2;
      camMesh.position.set(-18, phoneH / 2 - 12, -phoneThick / 2 - 1);
      group.add(camMesh);

    } else {
      // FALLBACK GENERIC BOX
      const W = 70,
        H = 80,
        D = 50;
      const boxGeo = new THREE.BoxGeometry(W, H, D);
      const boxMaterials = [matRight, matLeft, matTop, matBottom, matFront, matBack];
      const boxMesh = new THREE.Mesh(boxGeo, boxMaterials);
      group.add(boxMesh);
    }
  }, [design, foldProgress, patternImgLoaded]);

  // Mouse / Touch handlers for 3D rotation dragging
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    const deltaX = e.clientX - lastMousePosRef.current.x;
    const deltaY = e.clientY - lastMousePosRef.current.y;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };

    rotRef.current.y += deltaX * 0.8;
    rotRef.current.x += deltaY * 0.8;
    rotRef.current.x = Math.max(-85, Math.min(85, rotRef.current.x));

    if (onRotateChange) {
      onRotateChange(rotRef.current.x, rotRef.current.y);
    }
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  return (
    <div
      ref={mountRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      className="w-full h-full cursor-grab active:cursor-grabbing select-none"
      title="Arraste com o mouse para girar o modelo 3D em 360°"
    />
  );
};
