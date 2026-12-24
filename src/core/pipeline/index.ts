import { PipelineInput, PipelineOutput } from './types';
import { executeCreativeDirector } from './module1_CreativeDirector';
import { globalSmartAssetLibrary } from './module2_AssetLibrary';
import { executeCompositionEngine } from './module4_CompositionEngine';

export * from './types';
export * from './module1_CreativeDirector';
export * from './module2_AssetLibrary';
export * from './module3_AssetGenerator';
export * from './module4_CompositionEngine';

/**
 * Main orchestration entry point for the 4-Module Pipeline Architecture
 */
export async function runStationeryPipeline(input: PipelineInput): Promise<PipelineOutput> {
  console.log('[Pipeline 4 Módulos] Iniciando pipeline de geração...');

  // MÓDULO 1: Diretor Criativo AI
  console.log('[Pipeline] Executando MÓDULO 1 — Diretor Criativo AI...');
  const brief = await executeCreativeDirector(input);
  console.log('[Pipeline] Brief do Diretor Criativo sintetizado:', brief.tema);

  // MÓDULO 2 & 3: Biblioteca Inteligente & Gerador de Assets
  const initialAssetCount = globalSmartAssetLibrary.getLibraryCount();

  // MÓDULO 4: Motor de Composição
  console.log('[Pipeline] Executando MÓDULO 4 — Motor de Composição por Templates...');
  const { composedItems, selectedAssets } = await executeCompositionEngine(brief, input.includeEncadernacao);

  const finalAssetCount = globalSmartAssetLibrary.getLibraryCount();
  const assetsGenerated = finalAssetCount - initialAssetCount;

  console.log(
    `[Pipeline] Concluído! ${composedItems.length} itens montados com sucesso. Assets na biblioteca: ${finalAssetCount}`
  );

  return {
    brief,
    libraryStats: {
      assetsFound: initialAssetCount,
      assetsGenerated,
      totalInLibrary: finalAssetCount,
    },
    composedItems,
    selectedAssets,
  };
}
