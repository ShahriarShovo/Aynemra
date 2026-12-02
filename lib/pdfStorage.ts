// lib/pdfStorage.ts
// Native IndexedDB helper to store and retrieve generated PDF Blobs
// across external payment gateway redirects (aamarPay) and free exports.

const DB_NAME = 'aynemra_payment_store';
const STORE_NAME = 'pending_cv_pdf';
const MAX_CACHE_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours

interface StoredPdfEntry {
  blob: Blob;
  templateSlug: string;
  timestamp: number;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      return reject(new Error('IndexedDB not supported in this environment'));
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function savePendingPdf(blob: Blob, templateSlug: string): Promise<void> {
  try {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const entry: StoredPdfEntry = { blob, templateSlug, timestamp: Date.now() };
      tx.objectStore(STORE_NAME).put(entry, 'active_pdf');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (e) {
    console.warn('[pdfStorage] Failed to save pending PDF:', e);
  }
}

export async function getPendingPdf(): Promise<{ blob: Blob; templateSlug: string; timestamp?: number } | null> {
  try {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get('active_pdf');
      req.onsuccess = () => {
        const result = req.result as StoredPdfEntry | undefined;
        if (!result || !result.blob) {
          resolve(null);
          return;
        }
        // Discard stale cache entries older than 24h
        if (result.timestamp && Date.now() - result.timestamp > MAX_CACHE_AGE_MS) {
          resolve(null);
          return;
        }
        resolve(result);
      };
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.warn('[pdfStorage] Failed to retrieve pending PDF:', e);
    return null;
  }
}

export async function clearPendingPdf(): Promise<void> {
  try {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete('active_pdf');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore cleanup failure
  }
}
