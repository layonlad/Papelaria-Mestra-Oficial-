import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

/**
 * Interface para as configurações do Firebase vindas do firebase-applet-config.json
 */
export interface FirebaseAppletConfig {
  projectId: string;
  appId: string;
  apiKey: string;
  authDomain: string;
  firestoreDatabaseId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  measurementId?: string;
  oAuthClientId?: string;
  recaptchaSiteKey?: string;
}

const config: FirebaseAppletConfig = firebaseConfig as FirebaseAppletConfig;

// Inicialização segura da aplicação Firebase (singleton pattern)
export const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(config);

// Inicialização do Firestore utilizando o ID de banco específico quando configurado
export const db: Firestore = config.firestoreDatabaseId
  ? getFirestore(app, config.firestoreDatabaseId)
  : getFirestore(app);

// Inicialização do Firebase Auth
export const auth: Auth = getAuth(app);

// Log informativo de inicialização bem-sucedida do Firebase
console.log(
  `[Firebase Init] Conectado ao projeto "${config.projectId}" (Database ID: "${
    config.firestoreDatabaseId || '(default)'
  }")`
);

export { config as firebaseConfig };
export default app;
