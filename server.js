import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, 'data');
const CERT_FILES_DIR = path.join(DATA_DIR, 'cert-files');
const PUBLIC_CERT_DIR = path.join(__dirname, 'public', 'assets', 'certificates');
const STATE_FILE = path.join(DATA_DIR, 'portfolio-state.json');

function ensureDirectories() {
  for (const dir of [DATA_DIR, CERT_FILES_DIR, PUBLIC_CERT_DIR]) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
}

function readStoredState() {
  ensureDirectories();
  if (!fs.existsSync(STATE_FILE)) {
    return {};
  }
  try {
    const raw = fs.readFileSync(STATE_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function saveDataUrlToDisk(certId, dataUrl) {
  ensureDirectories();
  const match = /^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/.exec(dataUrl);
  if (!match) {
    return dataUrl;
  }
  const rawExt = match[1].toLowerCase();
  const ext = rawExt === 'jpeg' ? 'jpg' : rawExt === 'svg+xml' ? 'svg' : rawExt;
  const base64Data = match[2];
  const safeId = certId.replace(/[^a-zA-Z0-9_-]/g, '_');
  const filename = `${safeId}.${ext}`;

  const buffer = Buffer.from(base64Data, 'base64');
  fs.writeFileSync(path.join(CERT_FILES_DIR, filename), buffer);
  fs.writeFileSync(path.join(PUBLIC_CERT_DIR, filename), buffer);

  return `/assets/certificates/${filename}?v=${Date.now()}`;
}

async function startServer() {
  ensureDirectories();
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '50mb' }));

  app.use(
    '/assets/certificates',
    express.static(CERT_FILES_DIR, {
      maxAge: '365d',
      fallthrough: true,
    })
  );
  app.use(
    '/assets/certificates',
    express.static(PUBLIC_CERT_DIR, {
      maxAge: '365d',
    })
  );

  app.get('/api/portfolio-state', (_req, res) => {
    const state = readStoredState();
    res.json({
      ok: true,
      state,
    });
  });

  app.post('/api/portfolio-state', (req, res) => {
    try {
      const existing = readStoredState();
      const incoming = req.body || {};
      const certImageMap = {
        ...(existing.certImageMap || {}),
        ...(incoming.certImageMap || {}),
      };

      const cvData = incoming.cvData || existing.cvData;
      if (cvData && Array.isArray(cvData.certifications)) {
        cvData.certifications = cvData.certifications.map((cert) => {
          let img = cert.imageUrl;
          if (img && img.startsWith('data:image/')) {
            const permanentUrl = saveDataUrlToDisk(cert.id, img);
            certImageMap[cert.id] = permanentUrl;
            img = permanentUrl;
          } else if (img) {
            certImageMap[cert.id] = img;
          } else if (img === undefined && cert.id in certImageMap && incoming.certImageMap) {
            if (!incoming.certImageMap[cert.id]) {
              delete certImageMap[cert.id];
            }
          }
          return {
            ...cert,
            imageUrl: img || certImageMap[cert.id] || undefined,
          };
        });
      }

      const nextState = {
        cvData: cvData ?? existing.cvData,
        projects: incoming.projects ?? existing.projects,
        blogPosts: incoming.blogPosts ?? existing.blogPosts,
        submissions: incoming.submissions ?? existing.submissions,
        certImageMap,
        updatedAt: new Date().toISOString(),
      };

      fs.writeFileSync(STATE_FILE, JSON.stringify(nextState, null, 2), 'utf-8');

      res.json({
        ok: true,
        state: nextState,
      });
    } catch (err) {
      console.error('Error persisting portfolio state:', err);
      res.status(500).json({
        ok: false,
        error: 'Gagal menyimpan data permanen ke server.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
