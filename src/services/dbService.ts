import type {
  SmartLibraryItemDoc,
  UserCollectionDoc,
} from '../lib/firestoreService';
export type {
  SmartLibraryItemDoc,
  UserCollectionDoc,
};
import {
  db,
  auth,
  saveSmartLibraryItem,
  fetchSmartLibraryItems,
  saveUserCollection,
  getUserCollectionById,
  fetchUserCollections,
  deleteUserCollection,
  OperationType,
} from '../lib/firestoreService';
import { doc, getDoc, setDoc, collection, getDocs, limit, query } from 'firebase/firestore';

/**
 * Interface para estados assíncronos e controle de UI com feedback visual
 */
export interface AsyncState<T> {
  data: T;
  loading: boolean;
  error: string | null;
  isFallback: boolean;
}

/**
 * Interface para resultado de operações de gravação e deleção
 */
export interface DbOperationResult<T = void> {
  success: boolean;
  data: T | null;
  error: string | null;
  isFallback?: boolean;
}

/**
 * Utilitário para formatar mensagens de erro do Firestore em mensagens amigáveis em português.
 */
export function parseFirestoreErrorMessage(error: unknown): string {
  if (!error) return 'Erro desconhecido na operação de banco de dados.';

  let rawMsg = '';
  if (typeof error === 'string') {
    rawMsg = error;
  } else if (error instanceof Error) {
    rawMsg = error.message;
  } else {
    rawMsg = String(error);
  }

  // Se o erro for um JSON stringificado vindo de handleFirestoreError
  try {
    const parsed = JSON.parse(rawMsg);
    if (parsed && typeof parsed === 'object' && parsed.error) {
      rawMsg = parsed.error;
    }
  } catch (e) {
    // Não é JSON, prossegue com a mensagem direta
  }

  const lower = rawMsg.toLowerCase();
  if (lower.includes('offline') || lower.includes('client is offline') || lower.includes('failed to get document from server')) {
    return 'Sem conexão de rede. Operando em modo offline com dados locais da biblioteca.';
  }
  if (lower.includes('permission-denied') || lower.includes('insufficient permissions') || lower.includes('missing or insufficient permissions')) {
    return 'Permissão negada para acessar ou modificar o recurso no Firestore.';
  }
  if (lower.includes('quota exceeded') || lower.includes('resource-exhausted')) {
    return 'Cota diária de requisições do banco de dados excedida. Tente novamente mais tarde.';
  }
  if (lower.includes('unavailable') || lower.includes('network-request-failed')) {
    return 'Serviço do Firestore temporariamente indisponível. Verifique sua conexão de rede.';
  }

  return rawMsg || 'Erro inesperado na comunicação com o banco de dados.';
}

/**
 * Helper para executar qualquer tarefa assíncrona do Firestore gerenciando automaticamente
 * os callbacks de estado de carregamento (loading) e tratamento de erros com try-catch.
 */
export async function executeAsyncDbTask<T>(
  taskFn: () => Promise<T>,
  onLoadingStateChange?: (loading: boolean) => void,
  onErrorFeedback?: (errorMessage: string) => void
): Promise<{ data: T | null; error: string | null; success: boolean }> {
  if (onLoadingStateChange) onLoadingStateChange(true);
  try {
    const data = await taskFn();
    if (onLoadingStateChange) onLoadingStateChange(false);
    return { data, error: null, success: true };
  } catch (err) {
    const errorMsg = parseFirestoreErrorMessage(err);
    if (onErrorFeedback) onErrorFeedback(errorMsg);
    if (onLoadingStateChange) onLoadingStateChange(false);
    return { data: null, error: errorMsg, success: false };
  }
}

/**
 * Elementos gráficos padrão para inicialização e fallback offline (Seed Data para BibliotecaInteligente)
 */
export const DEFAULT_LIBRARY_ITEMS: SmartLibraryItemDoc[] = [
  {
    id: 'seed-bg-dots-soft',
    name: 'Fundo Poá Rosa Delicado',
    theme: 'Infantil',
    category: 'Fundos',
    style: 'Aquarela',
    url: `data:image/svg+xml;utf8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="#FFF9FA"/><g fill="#F7B6D2" opacity="0.3"><circle cx="50" cy="50" r="12"/><circle cx="200" cy="50" r="12"/><circle cx="350" cy="50" r="12"/><circle cx="125" cy="150" r="10"/><circle cx="275" cy="150" r="10"/><circle cx="50" cy="250" r="12"/><circle cx="200" cy="250" r="12"/><circle cx="350" cy="250" r="12"/><circle cx="125" cy="350" r="10"/><circle cx="275" cy="350" r="10"/></g></svg>`
    )}`,
    palette: ['#F7B6D2', '#FFF9FA', '#F472B6'],
    occasion: 'Aniversário Infantil',
    tags: ['poá', 'rosa', 'fundo', 'aquarela', 'papelaria'],
    usageCount: 10,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-bg-clouds-sky',
    name: 'Fundo Nuvens e Estrelas Mágicas',
    theme: 'Sonho & Estrelas',
    category: 'Fundos',
    style: 'Cute 3D',
    url: `data:image/svg+xml;utf8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="#F0F9FF"/><g fill="#38BDF8" opacity="0.25"><circle cx="80" cy="80" r="30"/><circle cx="110" cy="80" r="25"/><circle cx="60" cy="85" r="20"/><path d="M300,200 Q320,180 340,200 T380,200 Z"/><path d="M100,300 Q120,280 140,300 T180,300 Z"/></g><g fill="#FDE047" opacity="0.5"><polygon points="300,60 304,72 316,74 307,82 310,94 300,87 290,94 293,82 284,74 296,72"/></g></svg>`
    )}`,
    palette: ['#F0F9FF', '#38BDF8', '#FDE047'],
    occasion: 'Maternidade',
    tags: ['nuvens', 'estrelas', 'azul', '3d', 'infantil'],
    usageCount: 15,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-frame-gold-3d',
    name: 'Moldura Círculo Dourado Luxo 3D',
    theme: 'Luxo Clássico',
    category: 'Molduras',
    style: 'Vetorial Premium',
    url: `data:image/svg+xml;utf8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><circle cx="150" cy="150" r="130" fill="none" stroke="#F59E0B" stroke-width="8" opacity="0.85"/><circle cx="150" cy="150" r="120" fill="none" stroke="#FDE047" stroke-width="3" stroke-dasharray="6 6"/></svg>`
    )}`,
    palette: ['#F59E0B', '#FDE047'],
    occasion: 'Batizado / Casamento',
    tags: ['moldura', 'dourado', 'luxo', 'circulo'],
    usageCount: 8,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-char-teddy-bear',
    name: 'Personagem Ursinho de Pelúcia Aquarela',
    theme: 'Ursinho Pooh / Clássico',
    category: 'Personagens',
    style: 'Aquarela Hand-painted',
    url: `data:image/svg+xml;utf8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><g transform="translate(50,30)"><circle cx="100" cy="120" r="65" fill="#D97706" opacity="0.85"/><circle cx="60" cy="65" r="25" fill="#B45309"/><circle cx="140" cy="65" r="25" fill="#B45309"/><circle cx="85" cy="110" r="8" fill="#1E293B"/><circle cx="115" cy="110" r="8" fill="#1E293B"/><ellipse cx="100" cy="135" rx="22" ry="16" fill="#FDE68A"/><ellipse cx="100" cy="130" rx="9" ry="6" fill="#78350F"/><path d="M92,142 Q100,150 108,142" stroke="#78350F" stroke-width="3" fill="none"/><path d="M100,185 C60,185 50,240 100,240 C150,240 140,185 100,185 Z" fill="#B45309"/><path d="M75,200 Q100,210 125,200" stroke="#FDE68A" stroke-width="12" stroke-linecap="round"/></g></svg>`
    )}`,
    palette: ['#D97706', '#B45309', '#FDE68A'],
    occasion: 'Chá de Bebê / Maternidade',
    tags: ['ursinho', 'aquarela', 'personagem', 'fofo'],
    usageCount: 22,
    createdAt: new Date().toISOString(),
  },
];

/**
 * Coleção Padrão do Usuário para inicialização e fallback offline (Seed Data para UsuariosColecoes)
 */
export const DEFAULT_USER_COLLECTION: UserCollectionDoc = {
  id: 'seed-colecao-stitch-festas',
  userId: 'ateliereferencia_01',
  theme: 'Stitch Havaiano',
  childName: 'Lucas',
  childAge: '5 anos',
  palette: ['#0284C7', '#38BDF8', '#F43F5E', '#FDE047'],
  fonts: ['Playfair Display', 'Plus Jakarta Sans'],
  style: 'Aquarela tropical',
  identity: {
    tema: 'Stitch Havaiano',
    paleta: ['#0284C7', '#38BDF8', '#F43F5E', '#FDE047'],
    estilo: 'Aquarela tropical',
    fontes: ['Playfair Display', 'Plus Jakarta Sans'],
    phrases: {
      welcome: 'Bem-vindo à festa do Lucas!',
      thanks: 'Obrigado por celebrar comigo!',
      favor: 'Lembrança especial de 5 anos',
      invitation: 'Venha para esta aventura tropical!',
    },
  },
  items: [
    { name: 'Caixa Milk', type: 'Caixa Milk', status: 'Composta' },
    { name: 'Caixa Pirâmide', type: 'Caixa Pirâmide', status: 'Composta' },
    { name: 'Topo de Bolo', type: 'Topo de Bolo', status: 'Composta' },
  ],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

/**
 * Filtra localmente os itens da biblioteca padrão em caso de erro de rede ou Firestore
 */
export function getFallbackLibraryItems(
  themeFilter?: string,
  categoryFilter?: string,
  limitCount: number = 50
): SmartLibraryItemDoc[] {
  let items = [...DEFAULT_LIBRARY_ITEMS];

  if (themeFilter) {
    const tf = themeFilter.toLowerCase();
    items = items.filter(
      (item) =>
        item.theme.toLowerCase().includes(tf) ||
        (item.tags && item.tags.some((t) => t.toLowerCase().includes(tf)))
    );
  }

  if (categoryFilter) {
    const cf = categoryFilter.toLowerCase();
    items = items.filter((item) => item.category.toLowerCase() === cf);
  }

  return items.slice(0, limitCount);
}

/**
 * Inicializa os documentos padrão caso as coleções 'BibliotecaInteligente'
 * e 'UsuariosColecoes' estejam vazias no Firestore, com tolerância e resiliência a falhas de rede.
 */
export async function initializeDefaultDocuments(): Promise<{
  seededLibraryCount: number;
  seededUserCollectionsCount: number;
  initialized: boolean;
  error: string | null;
}> {
  let seededLibraryCount = 0;
  let seededUserCollectionsCount = 0;

  try {
    // 1. Verifica se 'BibliotecaInteligente' já possui documentos
    const bibRef = collection(db, 'BibliotecaInteligente');
    const bibSnap = await getDocs(query(bibRef, limit(1)));

    if (bibSnap.empty) {
      console.log('[dbService] Inicializando documentos padrão na coleção "BibliotecaInteligente"...');
      for (const item of DEFAULT_LIBRARY_ITEMS) {
        await saveSmartLibraryItem(item);
        seededLibraryCount++;
      }
    }

    // 2. Verifica se 'UsuariosColecoes' já possui documentos
    const userCollRef = collection(db, 'UsuariosColecoes');
    const userCollSnap = await getDocs(query(userCollRef, limit(1)));

    if (userCollSnap.empty) {
      console.log('[dbService] Inicializando documentos padrão na coleção "UsuariosColecoes"...');
      await saveUserCollection(DEFAULT_USER_COLLECTION);
      seededUserCollectionsCount++;
    }

    return {
      seededLibraryCount,
      seededUserCollectionsCount,
      initialized: true,
      error: null,
    };
  } catch (err) {
    const errorMsg = parseFirestoreErrorMessage(err);
    console.warn('[dbService] Aviso durante inicialização de documentos padrão (usando fallbacks locais):', errorMsg);
    return {
      seededLibraryCount,
      seededUserCollectionsCount,
      initialized: false,
      error: errorMsg,
    };
  }
}

// ==========================================
// SERVIÇOS DA BIBLIOTECA INTELIGENTE (RELIABLE & FALLBACK)
// ==========================================

export async function saveBibliotecaItem(item: SmartLibraryItemDoc): Promise<void> {
  try {
    await saveSmartLibraryItem(item);
  } catch (err) {
    const msg = parseFirestoreErrorMessage(err);
    console.error('[dbService] Erro ao salvar item na BibliotecaInteligente:', msg);
    throw new Error(msg);
  }
}

export async function saveBibliotecaItemWithState(
  item: SmartLibraryItemDoc
): Promise<DbOperationResult<void>> {
  try {
    await saveSmartLibraryItem(item);
    return { success: true, data: null, error: null };
  } catch (err) {
    const errorMsg = parseFirestoreErrorMessage(err);
    console.error('[dbService] Erro ao salvar item na biblioteca com estado:', errorMsg);
    return { success: false, data: null, error: errorMsg };
  }
}

/**
 * Busca elementos na 'BibliotecaInteligente'.
 * Garantia de resiliência: se ocorrer falha de rede ou erro do Firestore,
 * ativa automaticamente o catálogo de fallback local para que a UI continue funcionando.
 */
export async function getBibliotecaItems(
  themeFilter?: string,
  categoryFilter?: string,
  limitCount: number = 50
): Promise<SmartLibraryItemDoc[]> {
  try {
    const items = await fetchSmartLibraryItems(themeFilter, categoryFilter, limitCount);
    if (items && items.length > 0) {
      return items;
    }
    // Se retornou array vazio do Firestore, usa os itens locais correspondentes
    console.info('[dbService] Nenhum item retornado do Firestore. Utilizando catálogo padrão de fallback.');
    return getFallbackLibraryItems(themeFilter, categoryFilter, limitCount);
  } catch (err) {
    const errorMsg = parseFirestoreErrorMessage(err);
    console.warn('[dbService] Falha na busca no Firestore. Ativando fallback resiliente da BibliotecaInteligente:', errorMsg);
    return getFallbackLibraryItems(themeFilter, categoryFilter, limitCount);
  }
}

/**
 * Versão do getBibliotecaItems que retorna o objeto estruturado com indicação de carregamento, erro e fallback.
 */
export async function getBibliotecaItemsWithState(
  themeFilter?: string,
  categoryFilter?: string,
  limitCount: number = 50
): Promise<AsyncState<SmartLibraryItemDoc[]>> {
  try {
    const items = await fetchSmartLibraryItems(themeFilter, categoryFilter, limitCount);
    if (items && items.length > 0) {
      return { data: items, loading: false, error: null, isFallback: false };
    }
    const fallback = getFallbackLibraryItems(themeFilter, categoryFilter, limitCount);
    return { data: fallback, loading: false, error: null, isFallback: true };
  } catch (err) {
    const errorMsg = parseFirestoreErrorMessage(err);
    const fallback = getFallbackLibraryItems(themeFilter, categoryFilter, limitCount);
    return { data: fallback, loading: false, error: errorMsg, isFallback: true };
  }
}

export async function getBibliotecaItemById(itemId: string): Promise<SmartLibraryItemDoc | null> {
  try {
    const docRef = doc(db, 'BibliotecaInteligente', itemId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as SmartLibraryItemDoc;
    }
  } catch (err) {
    const errorMsg = parseFirestoreErrorMessage(err);
    console.warn(`[dbService] Erro ao buscar item ${itemId} no Firestore. Verificando fallback local:`, errorMsg);
  }

  // Fallback local caso não encontre no Firestore ou ocorra erro de rede
  const localMatch = DEFAULT_LIBRARY_ITEMS.find((item) => item.id === itemId);
  return localMatch || null;
}

export async function getBibliotecaItemByIdWithState(
  itemId: string
): Promise<AsyncState<SmartLibraryItemDoc | null>> {
  try {
    const docRef = doc(db, 'BibliotecaInteligente', itemId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return { data: snap.data() as SmartLibraryItemDoc, loading: false, error: null, isFallback: false };
    }
    const localMatch = DEFAULT_LIBRARY_ITEMS.find((item) => item.id === itemId);
    return { data: localMatch || null, loading: false, error: null, isFallback: !!localMatch };
  } catch (err) {
    const errorMsg = parseFirestoreErrorMessage(err);
    const localMatch = DEFAULT_LIBRARY_ITEMS.find((item) => item.id === itemId);
    return { data: localMatch || null, loading: false, error: errorMsg, isFallback: true };
  }
}

// ==========================================
// SERVIÇOS DE COLEÇÕES DOS USUÁRIOS
// ==========================================

export async function saveUsuarioColecao(coll: UserCollectionDoc): Promise<string> {
  try {
    return await saveUserCollection(coll);
  } catch (err) {
    const msg = parseFirestoreErrorMessage(err);
    console.error('[dbService] Erro ao salvar coleção de usuário:', msg);
    throw new Error(msg);
  }
}

export async function saveUsuarioColecaoWithState(
  coll: UserCollectionDoc
): Promise<DbOperationResult<string>> {
  try {
    const id = await saveUserCollection(coll);
    return { success: true, data: id, error: null };
  } catch (err) {
    const errorMsg = parseFirestoreErrorMessage(err);
    return { success: false, data: null, error: errorMsg };
  }
}

export async function getUsuarioColecaoById(collectionId: string): Promise<UserCollectionDoc | null> {
  try {
    const item = await getUserCollectionById(collectionId);
    if (item) return item;
  } catch (err) {
    const errorMsg = parseFirestoreErrorMessage(err);
    console.warn(`[dbService] Erro ao buscar coleção ${collectionId} no Firestore:`, errorMsg);
  }

  // Fallback local se for o ID da coleção de semente
  if (collectionId === DEFAULT_USER_COLLECTION.id) {
    return DEFAULT_USER_COLLECTION;
  }
  return null;
}

export async function getUsuarioColecaoByIdWithState(
  collectionId: string
): Promise<AsyncState<UserCollectionDoc | null>> {
  try {
    const item = await getUserCollectionById(collectionId);
    if (item) {
      return { data: item, loading: false, error: null, isFallback: false };
    }
    if (collectionId === DEFAULT_USER_COLLECTION.id) {
      return { data: DEFAULT_USER_COLLECTION, loading: false, error: null, isFallback: true };
    }
    return { data: null, loading: false, error: null, isFallback: false };
  } catch (err) {
    const errorMsg = parseFirestoreErrorMessage(err);
    const fallback = collectionId === DEFAULT_USER_COLLECTION.id ? DEFAULT_USER_COLLECTION : null;
    return { data: fallback, loading: false, error: errorMsg, isFallback: !!fallback };
  }
}

export async function listUsuarioColecoes(userId?: string): Promise<UserCollectionDoc[]> {
  try {
    const items = await fetchUserCollections(userId);
    if (items && items.length > 0) {
      return items;
    }
    // Fallback com item padrão se nada for retornado
    return [DEFAULT_USER_COLLECTION];
  } catch (err) {
    const errorMsg = parseFirestoreErrorMessage(err);
    console.warn('[dbService] Erro ao listar coleções do Firestore. Retornando coleção padrão de fallback:', errorMsg);
    return [DEFAULT_USER_COLLECTION];
  }
}

export async function listUsuarioColecoesWithState(
  userId?: string
): Promise<AsyncState<UserCollectionDoc[]>> {
  try {
    const items = await fetchUserCollections(userId);
    if (items && items.length > 0) {
      return { data: items, loading: false, error: null, isFallback: false };
    }
    return { data: [DEFAULT_USER_COLLECTION], loading: false, error: null, isFallback: true };
  } catch (err) {
    const errorMsg = parseFirestoreErrorMessage(err);
    return { data: [DEFAULT_USER_COLLECTION], loading: false, error: errorMsg, isFallback: true };
  }
}

export async function removeUsuarioColecao(collectionId: string): Promise<void> {
  try {
    await deleteUserCollection(collectionId);
  } catch (err) {
    const msg = parseFirestoreErrorMessage(err);
    console.error('[dbService] Erro ao remover coleção do usuário:', msg);
    throw new Error(msg);
  }
}

export async function removeUsuarioColecaoWithState(
  collectionId: string
): Promise<DbOperationResult<void>> {
  try {
    await deleteUserCollection(collectionId);
    return { success: true, data: null, error: null };
  } catch (err) {
    const errorMsg = parseFirestoreErrorMessage(err);
    return { success: false, data: null, error: errorMsg };
  }
}

// Executa a inicialização de documentos padrão na inicialização do serviço com tratamento seguro
initializeDefaultDocuments().catch((err) => {
  console.warn('[dbService] Erro silencioso durante boot de inicialização de documentos:', err);
});
