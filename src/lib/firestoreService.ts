import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  limit,
  deleteDoc,
  getDocFromServer,
} from 'firebase/firestore';
import { db, auth } from './firebase';

export { db, auth };


// Validation Connection to Firestore on startup
async function validateFirestoreConnection() {
  try {
    await getDocFromServer(doc(db, 'BibliotecaInteligente', '_test_conn_'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('[Firestore] Verifique a configuração de rede do Firebase.');
    }
  }
}
validateFirestoreConnection();

// Structured Firestore Error Handler as specified in Skill
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  };
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const currentUser = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid || null,
      email: currentUser?.email || null,
      emailVerified: currentUser?.emailVerified || null,
      isAnonymous: currentUser?.isAnonymous || null,
    },
    operationType,
    path,
  };
  console.error('[Firestore Error Detail]:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface SmartLibraryItemDoc {
  id: string;
  name: string;
  theme: string;
  category: string;
  url: string;
  palette?: string[];
  style?: string;
  occasion?: string;
  tags?: string[];
  usageCount?: number;
  createdAt: string;
}

export interface UserCollectionDoc {
  id: string;
  userId?: string;
  theme: string;
  childName: string;
  childAge: string;
  palette: string[];
  fonts?: string[];
  style?: string;
  identity?: Record<string, any>;
  items: any[];
  createdAt: string;
  updatedAt: string;
}

// ==========================================
// MÓDULO 3 — BIBLIOTECA INTELIGENTE (FIRESTORE)
// ==========================================

/**
 * Salva ou atualiza um elemento gráfico na 'BibliotecaInteligente' do Firestore.
 */
export async function saveSmartLibraryItem(item: SmartLibraryItemDoc): Promise<void> {
  const path = `BibliotecaInteligente/${item.id}`;
  try {
    const payload = {
      ...item,
      usageCount: item.usageCount || 1,
      createdAt: item.createdAt || new Date().toISOString(),
    };

    // Grava tanto na coleção 'BibliotecaInteligente' quanto no alias 'smart_library_items'
    await setDoc(doc(db, 'BibliotecaInteligente', item.id), payload, { merge: true });
    await setDoc(doc(db, 'smart_library_items', item.id), payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Busca elementos na 'BibliotecaInteligente' filtrando por tema ou categoria.
 */
export async function fetchSmartLibraryItems(
  themeFilter?: string,
  categoryFilter?: string,
  limitCount: number = 50
): Promise<SmartLibraryItemDoc[]> {
  const path = 'BibliotecaInteligente';
  try {
    const collRef = collection(db, 'BibliotecaInteligente');
    let q = query(collRef, limit(limitCount));

    if (themeFilter && categoryFilter) {
      q = query(collRef, where('theme', '==', themeFilter), where('category', '==', categoryFilter), limit(limitCount));
    } else if (themeFilter) {
      q = query(collRef, where('theme', '==', themeFilter), limit(limitCount));
    } else if (categoryFilter) {
      q = query(collRef, where('category', '==', categoryFilter), limit(limitCount));
    }

    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      // Fallback para smart_library_items se estiver vazio
      const fallbackColl = collection(db, 'smart_library_items');
      const fallbackSnap = await getDocs(query(fallbackColl, limit(limitCount)));
      return fallbackSnap.docs.map((docSnap) => docSnap.data() as SmartLibraryItemDoc);
    }
    return snapshot.docs.map((docSnap) => docSnap.data() as SmartLibraryItemDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ==========================================
// CONFIGURAÇÕES DE COLEÇÃO DOS USUÁRIOS (FIRESTORE)
// ==========================================

/**
 * Salva uma coleção completa de papelaria na coleção 'UsuariosColecoes' no Firestore.
 */
export async function saveUserCollection(coll: UserCollectionDoc): Promise<string> {
  const collId = coll.id || `coll_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const path = `UsuariosColecoes/${collId}`;
  try {
    const payload: UserCollectionDoc = {
      ...coll,
      id: collId,
      createdAt: coll.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Grava tanto na coleção 'UsuariosColecoes' quanto no alias 'user_collections'
    await setDoc(doc(db, 'UsuariosColecoes', collId), payload, { merge: true });
    await setDoc(doc(db, 'user_collections', collId), payload, { merge: true });
    return collId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Carrega uma coleção específica de papelaria da coleção 'UsuariosColecoes' pelo seu ID.
 */
export async function getUserCollectionById(collectionId: string): Promise<UserCollectionDoc | null> {
  const path = `UsuariosColecoes/${collectionId}`;
  try {
    const docRef = doc(db, 'UsuariosColecoes', collectionId);
    let snap = await getDoc(docRef);
    if (!snap.exists()) {
      snap = await getDoc(doc(db, 'user_collections', collectionId));
    }
    if (snap.exists()) {
      return snap.data() as UserCollectionDoc;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Lista todas as coleções salvas da coleção 'UsuariosColecoes' pelo usuário/ateliê.
 */
export async function fetchUserCollections(userId?: string): Promise<UserCollectionDoc[]> {
  const path = 'UsuariosColecoes';
  try {
    const collRef = collection(db, 'UsuariosColecoes');
    let q = query(collRef, limit(30));

    if (userId) {
      q = query(collRef, where('userId', '==', userId), limit(30));
    }

    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      // Fallback para user_collections se necessário
      const fallbackColl = collection(db, 'user_collections');
      const fallbackSnap = await getDocs(query(fallbackColl, limit(30)));
      return fallbackSnap.docs.map((docSnap) => docSnap.data() as UserCollectionDoc);
    }
    return snapshot.docs.map((docSnap) => docSnap.data() as UserCollectionDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Exclui uma coleção do usuário no Firestore.
 */
export async function deleteUserCollection(collectionId: string): Promise<void> {
  const path = `UsuariosColecoes/${collectionId}`;
  try {
    await deleteDoc(doc(db, 'UsuariosColecoes', collectionId));
    await deleteDoc(doc(db, 'user_collections', collectionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
