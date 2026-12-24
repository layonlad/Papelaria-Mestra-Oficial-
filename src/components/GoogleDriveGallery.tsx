import React, { useState, useEffect, useRef } from 'react';
import {
  initAuth,
  googleSignIn,
  getAccessToken,
  logoutUser
} from '../lib/firebaseAuth';
import {
  findRootFolder,
  createFolder,
  listSubfolders,
  listImageFiles,
  searchImageFilesByName,
  downloadFileAsBlobUrl,
  uploadFileToDrive,
  DriveFile,
  DriveFolder
} from '../lib/driveService';
import {
  Folder,
  FolderPlus,
  Image as ImageIcon,
  Search,
  Download,
  UploadCloud,
  RefreshCw,
  LogOut,
  ChevronRight,
  ExternalLink,
  Eye,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  FileImage,
  X,
  Layers,
  ArrowLeft,
  HardDrive
} from 'lucide-react';
import { User } from 'firebase/auth';

interface GoogleDriveGalleryProps {
  onApplyImageToDesign?: (imageUrl: string, fileName: string) => void;
}

export const GoogleDriveGallery: React.FC<GoogleDriveGalleryProps> = ({ onApplyImageToDesign }) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState<boolean>(true);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);

  // Folder navigation state
  const [rootFolder, setRootFolder] = useState<DriveFolder | null>(null);
  const [currentFolder, setCurrentFolder] = useState<DriveFolder | null>(null);
  const [folderHistory, setFolderHistory] = useState<DriveFolder[]>([]);

  // Folder and file lists
  const [subfolders, setSubfolders] = useState<DriveFolder[]>([]);
  const [imageFiles, setImageFiles] = useState<DriveFile[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearching, setIsSearching] = useState<boolean>(false);

  // New folder & upload state
  const [newFolderName, setNewFolderName] = useState<string>('');
  const [showNewFolderModal, setShowNewFolderModal] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Selected file preview modal
  const [selectedFile, setSelectedFile] = useState<DriveFile | null>(null);
  const [fileBlobUrl, setFileBlobUrl] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);

  // Notification feedback
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Initialize Auth state
  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, token) => {
        setUser(currentUser);
        setAccessToken(token);
        setNeedsAuth(false);
      },
      () => {
        setUser(null);
        setAccessToken(null);
        setNeedsAuth(true);
      }
    );
    return () => unsubscribe();
  }, []);

  // Fetch "artes papelaria" root folder once token is available
  useEffect(() => {
    if (accessToken) {
      loadRootDriveFolder(accessToken);
    }
  }, [accessToken]);

  const loadRootDriveFolder = async (token: string) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const found = await findRootFolder(token, 'artes papelaria');
      if (found) {
        setRootFolder(found);
        setCurrentFolder(found);
        setFolderHistory([found]);
        await loadFolderContents(token, found.id);
      } else {
        setRootFolder(null);
        setCurrentFolder(null);
        setSubfolders([]);
        setImageFiles([]);
      }
    } catch (err: any) {
      console.error('Erro ao buscar pasta no Drive:', err);
      setErrorMessage(err.message || 'Ocorreu um erro ao conectar com o Google Drive.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadFolderContents = async (token: string, folderId: string) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [folders, files] = await Promise.all([
        listSubfolders(token, folderId),
        listImageFiles(token, folderId)
      ]);
      setSubfolders(folders);
      setImageFiles(files);
    } catch (err: any) {
      console.error('Erro ao carregar conteúdo da pasta:', err);
      setErrorMessage(err.message || 'Erro ao carregar artes da pasta.');
    } finally {
      setIsLoading(false);
    }
  };

  // Login click handler
  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setErrorMessage(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setAccessToken(result.accessToken);
        setNeedsAuth(false);
        showToast('Autenticado com sucesso com sua conta do Google!', 'success');
      }
    } catch (err: any) {
      if (err?.code !== 'auth/popup-closed-by-user' && err?.code !== 'auth/cancelled-popup-request') {
        console.error('Falha no login:', err);
        setErrorMessage(err.message || 'Falha ao realizar login no Google.');
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Logout click handler
  const handleLogout = async () => {
    await logoutUser();
    setUser(null);
    setAccessToken(null);
    setNeedsAuth(true);
    setRootFolder(null);
    setCurrentFolder(null);
    setFolderHistory([]);
    setSubfolders([]);
    setImageFiles([]);
    showToast('Desconectado do Google Drive.');
  };

  // Create root folder "artes papelaria"
  const handleCreateRootFolder = async () => {
    if (!accessToken) return;
    setIsLoading(true);
    try {
      const created = await createFolder(accessToken, 'artes papelaria');
      setRootFolder(created);
      setCurrentFolder(created);
      setFolderHistory([created]);
      await loadFolderContents(accessToken, created.id);
      showToast('Pasta "artes papelaria" criada com sucesso no seu Google Drive!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Erro ao criar pasta "artes papelaria".', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Create custom subfolder inside current folder
  const handleCreateSubfolder = async () => {
    if (!accessToken || !currentFolder || !newFolderName.trim()) return;
    setIsLoading(true);
    try {
      await createFolder(accessToken, newFolderName.trim(), currentFolder.id);
      setNewFolderName('');
      setShowNewFolderModal(false);
      await loadFolderContents(accessToken, currentFolder.id);
      showToast(`Subpasta "${newFolderName}" criada com sucesso!`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Erro ao criar subpasta.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Open a subfolder
  const handleOpenFolder = async (folder: DriveFolder) => {
    if (!accessToken) return;
    const newHistory = [...folderHistory, folder];
    setFolderHistory(newHistory);
    setCurrentFolder(folder);
    setSearchQuery('');
    await loadFolderContents(accessToken, folder.id);
  };

  // Navigate up in breadcrumb history
  const handleNavigateToHistoryStep = async (index: number) => {
    if (!accessToken) return;
    const targetFolder = folderHistory[index];
    const newHistory = folderHistory.slice(0, index + 1);
    setFolderHistory(newHistory);
    setCurrentFolder(targetFolder);
    setSearchQuery('');
    await loadFolderContents(accessToken, targetFolder.id);
  };

  // Real-time Search by Name
  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken || !searchQuery.trim()) {
      if (currentFolder) loadFolderContents(accessToken!, currentFolder.id);
      return;
    }

    setIsSearching(true);
    setErrorMessage(null);
    try {
      // Search within "artes papelaria" root or current folder
      const parentId = currentFolder ? currentFolder.id : rootFolder?.id;
      const results = await searchImageFilesByName(accessToken, searchQuery.trim(), parentId);
      setImageFiles(results);
      if (results.length === 0) {
        showToast(`Nenhuma arte encontrada com o nome "${searchQuery}".`, 'error');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Erro na pesquisa por nome.');
    } finally {
      setIsSearching(false);
    }
  };

  // File upload to current Drive folder
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !accessToken || !currentFolder) return;

    setIsUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        await uploadFileToDrive(accessToken, currentFolder.id, files[i]);
      }
      showToast(`${files.length} arquivo(s) enviado(s) para o Google Drive com sucesso!`, 'success');
      await loadFolderContents(accessToken, currentFolder.id);
    } catch (err: any) {
      showToast(err.message || 'Erro ao enviar arquivo para o Drive.', 'error');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Open File Preview Modal
  const handleSelectFile = async (file: DriveFile) => {
    setSelectedFile(file);
    setFileBlobUrl(null);
    if (!accessToken) return;

    try {
      const blobUrl = await downloadFileAsBlobUrl(accessToken, file.id);
      setFileBlobUrl(blobUrl);
    } catch (err) {
      console.error('Erro ao carregar preview do arquivo:', err);
    }
  };

  // Download high-resolution file to user's computer
  const handleDownloadFile = async (file: DriveFile) => {
    if (!accessToken) return;
    setIsDownloading(true);
    try {
      const url = await downloadFileAsBlobUrl(accessToken, file.id);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast(`Download de "${file.name}" iniciado!`, 'success');
    } catch (err: any) {
      showToast('Erro ao realizar download do arquivo.', 'error');
    } finally {
      setIsDownloading(false);
    }
  };

  // Apply Image to active Design Editor
  const handleApplyToDesign = async (file: DriveFile) => {
    if (!accessToken) return;
    try {
      let url = fileBlobUrl;
      if (!url) {
        url = await downloadFileAsBlobUrl(accessToken, file.id);
      }
      if (onApplyImageToDesign) {
        onApplyImageToDesign(url, file.name);
        showToast(`Arte "${file.name}" aplicada ao seu projeto atual!`, 'success');
      } else {
        // Fallback copy link to clipboard
        navigator.clipboard.writeText(url);
        showToast(`Link da arte "${file.name}" copiado para a área de transferência!`, 'success');
      }
      setSelectedFile(null);
    } catch (err) {
      showToast('Erro ao aplicar imagem ao projeto.', 'error');
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl shadow-2xl border backdrop-blur-md flex items-center space-x-3 text-xs font-semibold animate-in slide-in-from-bottom-5 duration-300 ${
            notification.type === 'success'
              ? 'bg-emerald-950/90 text-emerald-200 border-emerald-500/40'
              : 'bg-rose-950/90 text-rose-200 border-rose-500/40'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-stone-900 via-stone-850 to-stone-900 border border-stone-800 p-6 rounded-3xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 blur-3xl rounded-full pointer-events-none" />

        <div className="flex items-center space-x-4 relative z-10">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <HardDrive className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Google Workspace
              </span>
              <span className="text-xs text-stone-400">Pasta: artes papelaria</span>
            </div>
            <h1 className="text-2xl font-serif font-bold text-stone-100 mt-1">
              Biblioteca de Artes no Google Drive
            </h1>
            <p className="text-xs text-stone-400 max-w-xl">
              Conecte sua conta do Google Drive para acessar automaticamente suas estampas, fundos e artes salvas na pasta <strong className="text-stone-200">artes papelaria</strong> e subpastas.
            </p>
          </div>
        </div>

        {/* User Account Status */}
        <div className="relative z-10 shrink-0">
          {user ? (
            <div className="flex items-center space-x-3 bg-stone-800/90 p-2.5 px-4 rounded-2xl border border-stone-700">
              {user.photoURL ? (
                <img src={user.photoURL} alt={user.displayName || ''} className="w-8 h-8 rounded-full border border-amber-400" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-300 font-bold flex items-center justify-center text-xs">
                  {user.displayName?.[0] || 'U'}
                </div>
              )}
              <div className="text-left">
                <span className="block text-xs font-bold text-stone-200">{user.displayName || 'Usuário Google'}</span>
                <span className="block text-[10px] text-stone-400">{user.email}</span>
              </div>
              <button
                onClick={handleLogout}
                title="Desconectar"
                className="p-2 text-stone-400 hover:text-rose-400 rounded-xl hover:bg-stone-700 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="text-right">
              <span className="text-[11px] text-stone-400 block mb-1">Acesso seguro com permissão</span>
            </div>
          )}
        </div>
      </div>

      {/* Authentication Required View */}
      {needsAuth ? (
        <div className="bg-stone-900 border border-stone-800 rounded-3xl p-8 text-center space-y-6 max-w-2xl mx-auto my-12 shadow-2xl">
          <div className="w-16 h-16 bg-amber-500/10 text-amber-400 rounded-3xl flex items-center justify-center mx-auto border border-amber-500/20">
            <HardDrive className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-serif font-bold text-stone-100">
              Vincular ao Google Drive
            </h2>
            <p className="text-xs text-stone-400 max-w-md mx-auto leading-relaxed">
              Para visualizar e baixar suas artes salvas na pasta <strong className="text-stone-200">artes papelaria</strong>, clique no botão oficial abaixo para autorizar a conexão de leitura e acesso de arquivos do Google Drive.
            </p>
          </div>

          {/* Official Google Sign-in Button */}
          <div className="pt-2 flex justify-center">
            <button
              onClick={handleGoogleLogin}
              disabled={isLoggingIn}
              className="gsi-material-button cursor-pointer transition-transform hover:scale-105 active:scale-95"
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #747775',
                borderRadius: '12px',
                padding: '10px 20px',
                display: 'inline-flex',
                alignItems: 'center',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
              }}
            >
              <div className="gsi-material-button-state" />
              <div className="gsi-material-button-content-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div className="gsi-material-button-icon" style={{ width: '22px', height: '22px' }}>
                  <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block' }}>
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                    <path fill="none" d="M0 0h48v48H0z" />
                  </svg>
                </div>
                <span className="gsi-material-button-contents" style={{ color: '#1f1f1f', fontWeight: 600, fontSize: '14px' }}>
                  {isLoggingIn ? 'Conectando ao Google...' : 'Entrar com Google'}
                </span>
              </div>
            </button>
          </div>

          <div className="pt-4 border-t border-stone-800 text-[11px] text-stone-500 flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Acesso direto à pasta "artes papelaria" com permissão concedida pelo usuário.</span>
          </div>
        </div>
      ) : (
        /* Authenticated Main Gallery Interface */
        <div className="space-y-6">
          
          {/* Root Folder Not Found Banner */}
          {!isLoading && !rootFolder && (
            <div className="bg-amber-950/30 border border-amber-500/30 p-6 rounded-3xl text-center space-y-4">
              <div className="w-12 h-12 bg-amber-500/10 text-amber-400 rounded-2xl flex items-center justify-center mx-auto border border-amber-500/20">
                <FolderPlus className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-serif font-bold text-amber-200">
                  Pasta "artes papelaria" não foi encontrada no seu Google Drive
                </h3>
                <p className="text-xs text-stone-300 max-w-md mx-auto">
                  Deseja criar a pasta raiz <strong className="text-amber-300">artes papelaria</strong> agora? Assim você poderá organizar suas subpastas de artes e estampas facilmente.
                </p>
              </div>

              <div className="pt-2 flex justify-center gap-3">
                <button
                  onClick={handleCreateRootFolder}
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 transition flex items-center space-x-2 cursor-pointer"
                >
                  <FolderPlus className="w-4 h-4" />
                  <span>Criar Pasta "artes papelaria" no Drive</span>
                </button>
                <button
                  onClick={() => accessToken && loadRootDriveFolder(accessToken)}
                  className="px-4 py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-300 font-semibold text-xs rounded-xl border border-stone-700 transition flex items-center space-x-2 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Verificar Novamente</span>
                </button>
              </div>
            </div>
          )}

          {/* Navigation & Controls Bar */}
          {rootFolder && (
            <div className="bg-stone-900 p-4 rounded-2xl border border-stone-800 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 shadow-lg">
              
              {/* Breadcrumb Navigation */}
              <div className="flex items-center space-x-2 text-xs font-semibold overflow-x-auto py-1">
                <button
                  onClick={() => handleNavigateToHistoryStep(0)}
                  className="flex items-center space-x-1.5 text-amber-400 hover:text-amber-300 shrink-0 cursor-pointer"
                >
                  <HardDrive className="w-4 h-4" />
                  <span>artes papelaria</span>
                </button>

                {folderHistory.slice(1).map((folder, idx) => (
                  <React.Fragment key={folder.id}>
                    <ChevronRight className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                    <button
                      onClick={() => handleNavigateToHistoryStep(idx + 1)}
                      className={`hover:text-amber-300 shrink-0 cursor-pointer ${
                        idx + 1 === folderHistory.length - 1
                          ? 'text-stone-100 font-bold'
                          : 'text-stone-400'
                      }`}
                    >
                      {folder.name}
                    </button>
                  </React.Fragment>
                ))}
              </div>

              {/* Action Buttons: New Folder, Upload File, Refresh */}
              <div className="flex items-center space-x-2 shrink-0">
                <button
                  onClick={() => setShowNewFolderModal(true)}
                  className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold rounded-xl border border-stone-700 transition flex items-center space-x-1.5 cursor-pointer"
                  title="Criar Subpasta"
                >
                  <FolderPlus className="w-3.5 h-3.5 text-amber-400" />
                  <span>Nova Subpasta</span>
                </button>

                {/* Upload Button */}
                <label className="px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-semibold rounded-xl border border-amber-500/30 transition flex items-center space-x-1.5 cursor-pointer">
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>{isUploading ? 'Enviando...' : 'Enviar Arte'}</span>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    multiple
                    accept="image/*"
                    className="hidden"
                  />
                </label>

                <button
                  onClick={() => accessToken && currentFolder && loadFolderContents(accessToken, currentFolder.id)}
                  disabled={isLoading}
                  className="p-2 text-stone-400 hover:text-white bg-stone-800 hover:bg-stone-700 rounded-xl border border-stone-700 transition cursor-pointer"
                  title="Atualizar pasta"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-amber-400' : ''}`} />
                </button>
              </div>

            </div>
          )}

          {/* Search Box */}
          {rootFolder && (
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Pesquisar artes por nome (ex: borboleta, floral, balão, safari, sereia...)"
                className="w-full bg-stone-900 border border-stone-800 rounded-2xl pl-11 pr-24 py-3 text-xs text-stone-100 focus:outline-none focus:border-amber-400 transition"
              />
              <button
                type="submit"
                disabled={isSearching}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs rounded-xl transition cursor-pointer"
              >
                {isSearching ? 'Buscando...' : 'Buscar'}
              </button>
            </form>
          )}

          {/* Error Banner */}
          {errorMessage && (
            <div className="p-4 bg-rose-950/40 border border-rose-500/30 rounded-2xl text-rose-300 text-xs flex items-center space-x-3">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Subfolders Grid */}
          {subfolders.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center space-x-2 text-xs font-semibold text-stone-400 uppercase tracking-wider">
                <Folder className="w-4 h-4 text-amber-400" />
                <span>Subpastas de Artes ({subfolders.length})</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {subfolders.map((folder) => (
                  <button
                    key={folder.id}
                    onClick={() => handleOpenFolder(folder)}
                    className="p-4 bg-stone-850 hover:bg-stone-800 border border-stone-750 hover:border-amber-500/50 rounded-2xl transition text-left flex items-center space-x-3 group cursor-pointer shadow"
                  >
                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0 group-hover:scale-110 transition-transform">
                      <Folder className="w-5 h-5" />
                    </div>
                    <div className="overflow-hidden">
                      <span className="block text-xs font-bold text-stone-200 group-hover:text-amber-300 transition-colors truncate">
                        {folder.name}
                      </span>
                      <span className="block text-[10px] text-stone-400">Abrir subpasta</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Image Files Grid */}
          {imageFiles.length > 0 ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-stone-400 uppercase tracking-wider">
                <div className="flex items-center space-x-2">
                  <ImageIcon className="w-4 h-4 text-amber-400" />
                  <span>Arquivos de Imagem ({imageFiles.length})</span>
                </div>
                <span className="text-[11px] text-stone-500 lowercase">clique para visualizar e baixar</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {imageFiles.map((file) => (
                  <div
                    key={file.id}
                    className="group bg-stone-900 border border-stone-800 rounded-2xl overflow-hidden hover:border-amber-500/50 transition-all duration-300 shadow flex flex-col justify-between"
                  >
                    {/* Thumbnail View */}
                    <div
                      onClick={() => handleSelectFile(file)}
                      className="relative aspect-square bg-stone-950 overflow-hidden cursor-pointer flex items-center justify-center"
                    >
                      {file.thumbnailLink ? (
                        <img
                          src={file.thumbnailLink.replace('=s220', '=s400')}
                          alt={file.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center text-stone-600 p-4">
                          <FileImage className="w-8 h-8 mb-1 text-stone-500" />
                          <span className="text-[10px] text-stone-500">Imagem Drive</span>
                        </div>
                      )}

                      {/* Hover Overlay Buttons */}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectFile(file);
                          }}
                          className="p-2 bg-stone-900/90 hover:bg-amber-500 text-stone-200 hover:text-stone-950 rounded-xl transition cursor-pointer border border-stone-700"
                          title="Ver em tamanho real"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownloadFile(file);
                          }}
                          className="p-2 bg-amber-500 text-stone-950 rounded-xl font-bold transition cursor-pointer shadow"
                          title="Baixar Arquivo"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* File Info Footer */}
                    <div className="p-3 bg-stone-900 border-t border-stone-800/80 space-y-1">
                      <span className="block text-xs font-bold text-stone-200 truncate group-hover:text-amber-300 transition-colors" title={file.name}>
                        {file.name}
                      </span>

                      <div className="flex items-center justify-between text-[10px] text-stone-400">
                        <span className="uppercase font-mono bg-stone-800 px-1.5 py-0.5 rounded text-amber-400 border border-stone-700">
                          {file.name.split('.').pop() || 'IMG'}
                        </span>

                        {onApplyImageToDesign && (
                          <button
                            onClick={() => handleApplyToDesign(file)}
                            className="text-amber-400 hover:text-amber-300 font-semibold cursor-pointer"
                          >
                            Usar no Projeto
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            rootFolder && !isLoading && (
              <div className="bg-stone-900 border border-stone-800 p-8 rounded-3xl text-center space-y-3 text-stone-400">
                <ImageIcon className="w-8 h-8 text-stone-600 mx-auto" />
                <p className="text-xs">
                  {searchQuery
                    ? `Nenhum arquivo encontrado com o termo "${searchQuery}".`
                    : 'Esta pasta ainda não possui arquivos de imagem.'}
                </p>
              </div>
            )
          )}

        </div>
      )}

      {/* Modal: Create New Subfolder */}
      {showNewFolderModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-stone-700 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <h3 className="text-base font-serif font-bold text-stone-100 flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-amber-400" />
                <span>Nova Subpasta no Google Drive</span>
              </h3>
              <button
                onClick={() => setShowNewFolderModal(false)}
                className="p-1 text-stone-400 hover:text-white rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-stone-300 block">
                Nome da Subpasta (ex: Jardin Encantado, Caixas Milk, Fundos Floral)
              </label>
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Digite o nome da pasta..."
                className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-xs text-stone-100 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setShowNewFolderModal(false)}
                className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateSubfolder}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded-xl cursor-pointer shadow"
              >
                Criar Subpasta
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Full File Preview & Download */}
      {selectedFile && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-stone-900 border border-stone-700 rounded-3xl max-w-2xl w-full p-6 space-y-5 shadow-2xl relative text-stone-100">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <h3 className="font-serif font-bold text-lg text-stone-100 truncate pr-4">
                {selectedFile.name}
              </h3>
              <button
                onClick={() => setSelectedFile(null)}
                className="p-2 text-stone-400 hover:text-white rounded-xl hover:bg-stone-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Image Full Preview */}
            <div className="relative aspect-4/3 bg-stone-950 rounded-2xl overflow-hidden border border-stone-800 flex items-center justify-center">
              {fileBlobUrl ? (
                <img
                  src={fileBlobUrl}
                  alt={selectedFile.name}
                  referrerPolicy="no-referrer"
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-stone-400 space-y-2">
                  <RefreshCw className="w-6 h-6 animate-spin text-amber-400" />
                  <span className="text-xs">Baixando imagem do Google Drive...</span>
                </div>
              )}
            </div>

            {/* Actions Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                onClick={() => setSelectedFile(null)}
                className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold rounded-xl cursor-pointer"
              >
                Fechar
              </button>

              <div className="flex items-center space-x-2">
                {onApplyImageToDesign && (
                  <button
                    onClick={() => handleApplyToDesign(selectedFile)}
                    className="px-4 py-2.5 bg-stone-800 hover:bg-stone-700 text-amber-400 border border-amber-500/30 text-xs font-bold rounded-xl cursor-pointer"
                  >
                    Aplicar no Projeto
                  </button>
                )}

                <button
                  onClick={() => handleDownloadFile(selectedFile)}
                  disabled={isDownloading}
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded-xl shadow-lg shadow-amber-500/20 transition flex items-center space-x-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{isDownloading ? 'Baixando...' : 'Baixar Imagem'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
