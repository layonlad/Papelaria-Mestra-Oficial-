/**
 * core/export/dxf.ts
 * Exportador vetorial DXF para plotters de corte.
 */

import { DesignState } from '../../types';
import { bestFit, buildGeometry, buildDxf } from '../geometry';
import { downloadFile } from './svg';

export function exportDxf(design: DesignState) {
  const baseGeo = buildGeometry(design.boxType);
  const { geo, layout } = bestFit(baseGeo, design.paperSize, design.userScale);
  const dxfContent = buildDxf(geo, layout);

  downloadFile(`faca_corte_${design.boxType}_${design.paperSize}.dxf`, dxfContent, 'image/vnd.dxf');
}
