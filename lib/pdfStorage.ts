// lib/pdfStorage.ts
// Native IndexedDB helper to store and retrieve generated PDF Blobs
// across external payment gateway redirects (aamarPay).

const DB_NAME = 'aynemra_payment_store';
const STORE_NAME = 'pending_cv_pdf';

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

export async function savePendingPdf(
  blob: Blob,
  templateSlug: string
): Promise<void> {
  const db = await openDb();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');

    tx.objectStore(STORE_NAME).put(
      {
        blob,
        templateSlug,
        timestamp: Date.now(),
      },
      'active_pdf'
    );

    tx.oncomplete = () => {
      db.close();
      resolve();
    };

    tx.onerror = () => {
      const error = tx.error || new Error('PDF storage failed');
      db.close();
      reject(error);
    };

    tx.onabort = () => {
      const error = tx.error || new Error('PDF storage transaction aborted');
      db.close();
      reject(error);
    };
  });
}

export async function getPendingPdf(): Promise<{ blob: Blob; templateSlug: string } | null> {
  try {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get('active_pdf');
      req.onsuccess = () => resolve(req.result || null);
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

