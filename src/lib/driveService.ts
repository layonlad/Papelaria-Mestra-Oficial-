export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  thumbnailLink?: string;
  webContentLink?: string;
  webViewLink?: string;
  iconLink?: string;
  size?: string;
  createdTime?: string;
  modifiedTime?: string;
  parents?: string[];
  blobUrl?: string;
}

export interface DriveFolder {
  id: string;
  name: string;
  createdTime?: string;
}

const DRIVE_API_URL = 'https://www.googleapis.com/drive/v3/files';

/**
 * Searches for a folder named "artes papelaria" (or specified name) in the user's Drive.
 */
export async function findRootFolder(accessToken: string, folderName = 'artes papelaria'): Promise<DriveFolder | null> {
  const query = `mimeType='application/vnd.google-apps.folder' and name='${folderName}' and trashed=false`;
  const url = `${DRIVE_API_URL}?q=${encodeURIComponent(query)}&fields=files(id,name,createdTime)&pageSize=10`;

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData?.error?.message || 'Falha ao buscar pasta no Google Drive.');
  }

  const data = await response.json();
  if (data.files && data.files.length > 0) {
    return data.files[0];
  }
  return null;
}

/**
 * Creates a folder named "artes papelaria" in the root of Google Drive.
 */
export async function createFolder(accessToken: string, folderName = 'artes papelaria', parentFolderId?: string): Promise<DriveFolder> {
  const metadata: any = {
    name: folderName,
    mimeType: 'application/vnd.google-apps.folder',
  };
  if (parentFolderId) {
    metadata.parents = [parentFolderId];
  }

  const response = await fetch(DRIVE_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(metadata),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData?.error?.message || 'Falha ao criar pasta no Google Drive.');
  }

  return await response.json();
}

/**
 * Lists subfolders inside a parent folder ID.
 */
export async function listSubfolders(accessToken: string, parentFolderId: string): Promise<DriveFolder[]> {
  const query = `'${parentFolderId}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`;
  const url = `${DRIVE_API_URL}?q=${encodeURIComponent(query)}&fields=files(id,name,createdTime)&orderBy=name&pageSize=100`;

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData?.error?.message || 'Falha ao listar subpastas.');
  }

  const data = await response.json();
  return data.files || [];
}

/**
 * Lists image files inside a folder (or across subfolders if requested).
 */
export async function listImageFiles(accessToken: string, folderId: string): Promise<DriveFile[]> {
  const query = `'${folderId}' in parents and (mimeType contains 'image/' or name contains '.png' or name contains '.jpg' or name contains '.jpeg' or name contains '.svg' or name contains '.webp') and trashed=false`;
  const url = `${DRIVE_API_URL}?q=${encodeURIComponent(query)}&fields=files(id,name,mimeType,thumbnailLink,webContentLink,webViewLink,iconLink,size,createdTime,modifiedTime)&orderBy=name&pageSize=100`;

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData?.error?.message || 'Falha ao listar arquivos de imagem.');
  }

  const data = await response.json();
  return data.files || [];
}

/**
 * Searches for image files matching a name query across all folders or within a folder.
 */
export async function searchImageFilesByName(
  accessToken: string,
  searchName: string,
  parentFolderId?: string
): Promise<DriveFile[]> {
  let query = `name contains '${searchName.replace(/'/g, "\\'")}' and (mimeType contains 'image/' or name contains '.png' or name contains '.jpg' or name contains '.jpeg' or name contains '.svg' or name contains '.webp') and trashed=false`;
  if (parentFolderId) {
    query = `'${parentFolderId}' in parents and ` + query;
  }

  const url = `${DRIVE_API_URL}?q=${encodeURIComponent(query)}&fields=files(id,name,mimeType,thumbnailLink,webContentLink,webViewLink,iconLink,size,createdTime)&orderBy=name&pageSize=100`;

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData?.error?.message || 'Falha ao pesquisar imagens no Drive.');
  }

  const data = await response.json();
  return data.files || [];
}

/**
 * Downloads a file content as a Blob and generates a local Blob Object URL.
 */
export async function downloadFileAsBlobUrl(accessToken: string, fileId: string): Promise<string> {
  const url = `${DRIVE_API_URL}/${fileId}?alt=media`;

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    throw new Error('Erro ao baixar arquivo do Google Drive.');
  }

  const blob = await response.blob();
  return URL.createObjectURL(blob);
}

/**
 * Uploads a file (File object) directly to a Google Drive folder.
 */
export async function uploadFileToDrive(
  accessToken: string,
  folderId: string,
  file: File
): Promise<DriveFile> {
  const metadata = {
    name: file.name,
    parents: [folderId],
    mimeType: file.type || 'image/png',
  };

  const formData = new FormData();
  formData.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  formData.append('file', file);

  const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,thumbnailLink,webContentLink,webViewLink', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData?.error?.message || 'Falha ao fazer upload da imagem para o Google Drive.');
  }

  return await response.json();
}

