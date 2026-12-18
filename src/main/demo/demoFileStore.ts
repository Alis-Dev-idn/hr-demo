export interface DemoStoredFile {
  fileId: string;
  fileName: string;
  mimeType: string;
  size: number;
  dataUrl: string;
  createdAt: number;
}

const DB_NAME = 'hr_demo_files_v1';
const DB_VERSION = 1;
const STORE_NAME = 'files';

const fileCache = new Map<string, DemoStoredFile>();
let hydrationPromise: Promise<void> | null = null;

function openFilesDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB tidak tersedia'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'fileId' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Gagal membuka IndexedDB'));
  });
}

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca file sebagai Data URL'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('Gagal membaca file'));
    reader.readAsDataURL(blob);
  });
}

export function ensureDemoFilesHydrated(): Promise<void> {
  if (hydrationPromise) return hydrationPromise;
  hydrationPromise = (async () => {
    try {
      const db = await openFilesDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();
        req.onsuccess = () => {
          const items = (req.result ?? []) as DemoStoredFile[];
          for (const item of items) {
            if (item?.fileId) {
              fileCache.set(item.fileId, item);
            }
          }
          resolve();
        };
        req.onerror = () => reject(req.error);
      });
      db.close();
    } catch {
      // Fallback aman ke memory cache bila IndexedDB diblokir browser
    }
  })();
  return hydrationPromise;
}

export async function saveDemoFile(
  file: Blob,
  fallbackName = 'file',
): Promise<DemoStoredFile> {
  await ensureDemoFilesHydrated();
  const dataUrl = await readBlobAsDataUrl(file);
  const fileName = file instanceof File && file.name ? file.name : fallbackName;
  const mimeType = file.type || 'application/octet-stream';
  const record: DemoStoredFile = {
    fileId: `file_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    fileName,
    mimeType,
    size: file.size,
    dataUrl,
    createdAt: Date.now(),
  };

  fileCache.set(record.fileId, record);

  try {
    const db = await openFilesDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Tetap tersimpan di memory cache pada sesi aktif
  }

  return record;
}

export function getDemoFileRecord(fileId: string): DemoStoredFile | undefined {
  return fileCache.get(fileId);
}

export function getDemoFileUrl(fileId?: string | null): string | null {
  if (!fileId) return null;
  return fileCache.get(fileId)?.dataUrl ?? null;
}

export function deleteDemoFile(fileId: string): void {
  fileCache.delete(fileId);
  void (async () => {
    try {
      const db = await openFilesDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(fileId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    } catch {
      // Abaikan error pembersihan IndexedDB
    }
  })();
}
