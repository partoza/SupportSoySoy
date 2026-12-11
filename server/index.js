import express from 'express';
import multer from 'multer';
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const IMAGES_DIR = path.join(ROOT_DIR, 'images');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const METADATA_FILE = path.join(DATA_DIR, 'photos.json');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const PORT = Number(process.env.PORT) || 3001;
const VALID_PEOPLE = new Set(['soy', 'nolan']);
const ALLOWED_MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
};
const ALLOWED_EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'];

await fs.mkdir(IMAGES_DIR, { recursive: true });
await fs.mkdir(DATA_DIR, { recursive: true });

async function findLocalPhoto(person) {
  for (const ext of ALLOWED_EXTS) {
    const filename = `${person}${ext}`;
    const fullPath = path.join(IMAGES_DIR, filename);
    try {
      const stat = await fs.stat(fullPath);
      if (stat.isFile()) {
        const updatedAt = Math.round(stat.mtimeMs);
        return {
          filename,
          url: `/images/${filename}?v=${updatedAt}`,
          updatedAt,
        };
      }
    } catch {
      // File with this extension does not exist
    }
  }
  return null;
}

async function getAllLocalPhotos() {
  const [soy, nolan] = await Promise.all([
    findLocalPhoto('soy'),
    findLocalPhoto('nolan'),
  ]);
  const state = { soy, nolan };
  await fs.writeFile(METADATA_FILE, JSON.stringify(state, null, 2), 'utf8');
  return state;
}

async function removeExistingPhotos(person) {
  await Promise.all(
    ALLOWED_EXTS.map(async (ext) => {
      const fullPath = path.join(IMAGES_DIR, `${person}${ext}`);
      try {
        await fs.unlink(fullPath);
      } catch {
        // Ignore missing files
      }
    })
  );
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB
  },
  fileFilter(_req, file, cb) {
    if (ALLOWED_MIME_TO_EXT[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported image format. Please use JPG, PNG, WebP, GIF, or AVIF.'));
    }
  },
});

const app = express();
app.use(express.json());

// Serve locally saved images
app.use(
  '/images',
  express.static(IMAGES_DIR, {
    etag: true,
    setHeaders(res) {
      res.setHeader('Cache-Control', 'no-cache');
    },
  })
);

// List saved local photos
app.get('/api/photos', async (_req, res) => {
  try {
    const photos = await getAllLocalPhotos();
    res.json(photos);
  } catch (err) {
    console.error('Failed to read local photos:', err);
    res.status(500).json({ error: 'Failed to read local photos.' });
  }
});

// Save uploaded image to local disk (images/soy.<ext> or images/nolan.<ext>)
app.post('/api/photos/:person', (req, res) => {
  const { person } = req.params;
  if (!VALID_PEOPLE.has(person)) {
    return res.status(400).json({ error: 'Invalid person. Expected "soy" or "nolan".' });
  }

  upload.single('photo')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Upload failed.' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided.' });
    }

    try {
      const ext = ALLOWED_MIME_TO_EXT[req.file.mimetype] || '.jpg';
      const filename = `${person}${ext}`;
      const targetPath = path.join(IMAGES_DIR, filename);

      await removeExistingPhotos(person);
      await fs.writeFile(targetPath, req.file.buffer);

      const photos = await getAllLocalPhotos();
      return res.json({
        ok: true,
        person,
        photo: photos[person],
        photos,
      });
    } catch (writeErr) {
      console.error('Failed to save local photo:', writeErr);
      return res.status(500).json({ error: 'Failed to save image locally.' });
    }
  });
});

// Delete a locally saved photo
app.delete('/api/photos/:person', async (req, res) => {
  const { person } = req.params;
  if (!VALID_PEOPLE.has(person)) {
    return res.status(400).json({ error: 'Invalid person. Expected "soy" or "nolan".' });
  }

  try {
    await removeExistingPhotos(person);
    const photos = await getAllLocalPhotos();
    return res.json({ ok: true, person, photos });
  } catch (err) {
    console.error('Failed to delete local photo:', err);
    return res.status(500).json({ error: 'Failed to delete local photo.' });
  }
});

// Serve built React app in production
if (fsSync.existsSync(path.join(DIST_DIR, 'index.html'))) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/images/')) {
      return next();
    }
    return res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

function getLanUrls(port) {
  const urls = [];
  const interfaces = os.networkInterfaces();
  for (const entries of Object.values(interfaces)) {
    if (!entries) continue;
    for (const entry of entries) {
      if (entry.family === 'IPv4' && !entry.internal) {
        urls.push(`http://${entry.address}:${port}`);
      }
    }
  }
  return urls;
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\nSupportSoy2 server running locally:`);
  console.log(`  Local:   http://localhost:${PORT}`);
  for (const lan of getLanUrls(PORT)) {
    console.log(`  Network: ${lan}`);
  }
  console.log(`  Images:  ${IMAGES_DIR}\n`);
});
