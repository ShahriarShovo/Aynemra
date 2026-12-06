// lib/pdfStorage.ts
// Durable PDF Blob persistence across payment gateway redirects and free exports.
// Uses IndexedDB as primary store with a bounded sessionStorage Base64 fallback
// for strict Private/Incognito browsers or WebViews where IndexedDB is restricted.

const DB_NAME = 'aynemra_payment_store';
const STORE_NAME = 'pending_cv_pdf';
const FALLBACK_KEY = 'aynemra_pending_pdf_fallback';
const MAX_CACHE_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_SESSION_FALLBACK_BYTES = 3_500_000; // ~3.5MB cap for sessionStorage

export interface StoredPdfEntry {
  blob: Blob;
  templateSlug: string;
  txId?: string;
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

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Failed to serialize PDF blob'));
    };
    reader.onerror = () => reject(reader.error || new Error('FileReader error'));
    reader.readAsDataURL(blob);
  });
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header?.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'application/pdf';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

/**
 * Atomically persists a prepared PDF Blob along with templateSlug & txId.
 * Returns true if persistence succeeded in either IndexedDB or sessionStorage fallback.
 */
export async function savePendingPdf(
  blob: Blob,
  templateSlug: string,
  txId?: string
): Promise<boolean> {
  if (!blob || blob.size === 0) return false;
  const timestamp = Date.now();
  let savedToIdb = false;

  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const entry: StoredPdfEntry = { blob, templateSlug, txId, timestamp };
      tx.objectStore(STORE_NAME).put(entry, 'active_pdf');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'));
    });
    savedToIdb = true;
  } catch (e) {
    console.warn('[pdfStorage] IndexedDB save failed, attempting sessionStorage fallback:', e);
  }

  // Also save small PDFs to sessionStorage as a resilient secondary fallback across redirects
  if (typeof window !== 'undefined' && blob.size <= MAX_SESSION_FALLBACK_BYTES) {
    try {
      const dataUrl = await blobToDataUrl(blob);
      sessionStorage.setItem(
        FALLBACK_KEY,
        JSON.stringify({ dataUrl, templateSlug, txId, timestamp })
      );
      return true;
    } catch {
      // sessionStorage quota exceeded — rely on IndexedDB result
    }
  }

  return savedToIdb;
}

export async function getPendingPdf(expectedSlug?: string): Promise<StoredPdfEntry | null> {
  // 1. Primary: IndexedDB
  try {
    const db = await openDb();
    const idbEntry = await new Promise<StoredPdfEntry | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get('active_pdf');
      req.onsuccess = () => {
        const result = req.result as StoredPdfEntry | undefined;
        if (!result || !result.blob || result.blob.size === 0) {
          resolve(null);
          return;
        }
        if (result.timestamp && Date.now() - result.timestamp > MAX_CACHE_AGE_MS) {
          resolve(null);
          return;
        }
        resolve(result);
      };
      req.onerror = () => reject(req.error);
    });

    if (idbEntry && (!expectedSlug || !idbEntry.templateSlug || idbEntry.templateSlug === expectedSlug)) {
      return idbEntry;
    }
  } catch (e) {
    console.warn('[pdfStorage] IndexedDB read failed, checking fallback:', e);
  }

  // 2. Fallback: sessionStorage Base64 cache
  if (typeof window !== 'undefined') {
    try {
      const raw = sessionStorage.getItem(FALLBACK_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          dataUrl: string;
          templateSlug: string;
          txId?: string;
          timestamp: number;
        };
        if (
          parsed?.dataUrl &&
          (!parsed.timestamp || Date.now() - parsed.timestamp <= MAX_CACHE_AGE_MS) &&
          (!expectedSlug || !parsed.templateSlug || parsed.templateSlug === expectedSlug)
        ) {
          const blob = dataUrlToBlob(parsed.dataUrl);
          if (blob.size > 0) {
            return {
              blob,
              templateSlug: parsed.templateSlug,
              txId: parsed.txId,
              timestamp: parsed.timestamp,
            };
          }
        }
      }
    } catch {
      // Corrupt fallback entry — ignore
    }
  }

  return null;
}

export async function clearPendingPdf(): Promise<void> {
  if (typeof window !== 'undefined') {
    try {
      sessionStorage.removeItem(FALLBACK_KEY);
    } catch {
      // ignore
    }
  }
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete('active_pdf');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore cleanup failure
  }
}
