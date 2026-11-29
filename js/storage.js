/**
 * Lapisan persistensi permanen untuk portofolio (localStorage, IndexedDB, & Server API).
 * Berjalan mulus baik saat dijalankan melalui Express server maupun sebagai file statis.
 */

import { mergeCertificationsList } from './logic.js';

const LEGACY_CV_KEYS = [
  'roihan_portfolio_cv_v1',
  'roihan_portfolio_cv_v2',
  'roihan_portfolio_cv_v3',
  'roihan_portfolio_cv_v4',
  'roihan_portfolio_cv_v5',
  'roihan_portfolio_cv_v6',
  'roihan_portfolio_cv_v7',
  'roihan_portfolio_cv_v8',
  'roihan_portfolio_cv_v9',
];

export const PERMANENT_CERT_IMAGE_MAP_KEY =
  'roihan_portfolio_cert_images_permanent_v1';

const IDB_NAME = 'roihan_portfolio_permanent_db';
const IDB_STORE = 'portfolio_store';
const IDB_VERSION = 1;

export function compressCertificateImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) {
        reject(new Error('Berkas gambar kosong.'));
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(rawDataUrl);
      img.onload = () => {
        try {
          const MAX_DIM = 1600;
          let { width, height } = img;
          if (width > MAX_DIM || height > MAX_DIM) {
            const ratio = Math.min(MAX_DIM / width, MAX_DIM / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawDataUrl);
            return;
          }
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          const compressed = canvas.toDataURL('image/jpeg', 0.86);
          resolve(compressed.length < rawDataUrl.length ? compressed : rawDataUrl);
        } catch {
          resolve(rawDataUrl);
        }
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function extractCertImageMap(certifications) {
  const map = {};
  for (const cert of certifications || []) {
    if (cert && cert.id && cert.imageUrl && cert.imageUrl.trim()) {
      map[cert.id] = cert.imageUrl;
    }
  }
  return map;
}

export function loadLocalCertImageMap() {
  const combined = {};
  try {
    const rawMap = localStorage.getItem(PERMANENT_CERT_IMAGE_MAP_KEY);
    if (rawMap) {
      Object.assign(combined, JSON.parse(rawMap));
    }
  } catch {
    // ignore
  }

  for (const key of LEGACY_CV_KEYS) {
    try {
      const rawCv = localStorage.getItem(key);
      if (!rawCv) continue;
      const parsed = JSON.parse(rawCv);
      if (parsed && Array.isArray(parsed.certifications)) {
        for (const c of parsed.certifications) {
          if (c && c.id && c.imageUrl) {
            combined[c.id] = c.imageUrl;
          }
        }
      }
    } catch {
      // ignore
    }
  }
  return combined;
}

export function loadAllLegacyLocalCertifications() {
  const result = [];
  for (const key of LEGACY_CV_KEYS) {
    try {
      const rawCv = localStorage.getItem(key);
      if (!rawCv) continue;
      const parsed = JSON.parse(rawCv);
      if (parsed && Array.isArray(parsed.certifications)) {
        result.push(parsed.certifications);
      }
    } catch {
      // ignore
    }
  }
  return result;
}

export function saveCertImageMapToLocal(certifications) {
  const map = extractCertImageMap(certifications);
  try {
    localStorage.setItem(PERMANENT_CERT_IMAGE_MAP_KEY, JSON.stringify(map));
  } catch {
    // IndexedDB + Server menangani penyimpanan besar
  }
}

function openPermanentIdb() {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveBundleToIndexedDb(bundle) {
  const db = await openPermanentIdb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(bundle, 'latest_bundle');
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function loadBundleFromIndexedDb() {
  const db = await openPermanentIdb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const getReq = store.get('latest_bundle');
      getReq.onsuccess = () => resolve(getReq.result || null);
      getReq.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function fetchServerPortfolioBundle() {
  try {
    const resp = await fetch('/api/portfolio-state', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    return data.state || null;
  } catch {
    return null;
  }
}

export async function persistBundleToServer(bundle) {
  try {
    const resp = await fetch('/api/portfolio-state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bundle),
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    return data.state || null;
  } catch {
    return null;
  }
}

export function buildMergedCvData(initialCv, localCv, idbBundle, serverBundle) {
  const legacyCertLists = loadAllLegacyLocalCertifications();
  const localMap = loadLocalCertImageMap();

  const mergedCerts = mergeCertificationsList(
    initialCv.certifications,
    [
      ...legacyCertLists,
      idbBundle?.cvData?.certifications,
      serverBundle?.cvData?.certifications,
      localCv?.certifications,
    ],
    [idbBundle?.certImageMap, serverBundle?.certImageMap, localMap]
  );

  const base = localCv || idbBundle?.cvData || serverBundle?.cvData || initialCv;
  return {
    ...initialCv,
    ...base,
    aboutBio: initialCv.aboutBio,
    keyMetrics: initialCv.keyMetrics,
    experiences: initialCv.experiences,
    education: initialCv.education,
    skills: initialCv.skills,
    phone: base.phone || initialCv.phone,
    email: base.email || initialCv.email,
    socials: initialCv.socials,
    certifications: mergedCerts,
  };
}
