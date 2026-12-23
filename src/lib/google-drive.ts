// Semua file (audio, PDF, Word, PPT) disimpan ke Drive milik masing-masing user
// agar biaya server tetap Rp 0. Saat diputar/dibaca, diambil sebagai Blob URL
// sehingga user TIDAK PERLU membuka tab Google Drive.

export async function getOrCreateAppFolder(accessToken: string, folderName = 'temanku.liah Backup') {
  const query = encodeURIComponent(
    `name='${folderName}' and mimeType='application/vnd.google-apps.folder' and trashed=false`
  );
  const searchRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name)`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const searchData = await searchRes.json();
  if (searchData.files?.length > 0) return searchData.files[0].id as string;

  const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: folderName, mimeType: 'application/vnd.google-apps.folder' }),
  });
  const folder = await createRes.json();
  return folder.id as string;
}

export async function uploadResumableToDrive(
  accessToken: string,
  fileBlob: Blob,
  fileName: string,
  parentFolderId: string
) {
  const initRes = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'X-Upload-Content-Type': fileBlob.type,
        'X-Upload-Content-Length': String(fileBlob.size),
      },
      body: JSON.stringify({ name: fileName, parents: [parentFolderId] }),
    }
  );
  const uploadUrl = initRes.headers.get('Location');
  if (!uploadUrl) throw new Error('Gagal membuat sesi upload Google Drive');

  const uploadRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': fileBlob.type },
    body: fileBlob,
  });
  return (await uploadRes.json()) as { id: string; webViewLink: string };
}

export async function fetchDriveFileAsBlobUrl(accessToken: string, fileId: string): Promise<string> {
  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error('Gagal memuat file dari Drive');
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}
