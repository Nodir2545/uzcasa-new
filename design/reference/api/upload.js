// Vercel serverless function: lets the quote form upload customer photos and videos
// straight to Vercel Blob storage (no size limit problems with big phone videos).
// Setup: Vercel → Storage → Create Blob store → connect it to this project
// (that adds BLOB_READ_WRITE_TOKEN automatically).
import { handleUpload } from '@vercel/blob/client';

const hits = new Map();
const LIMIT = 30, WINDOW_MS = 60 * 60 * 1000;
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'video/mp4', 'video/quicktime', 'video/webm', 'video/3gpp'];

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  if (!process.env.BLOB_READ_WRITE_TOKEN) return res.status(503).json({ error: 'Uploads are not switched on yet.' });
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < WINDOW_MS);
  if (list.length >= LIMIT) return res.status(429).json({ error: 'Too many uploads. Please text us your files.' });
  list.push(now); hits.set(ip, list);

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  try {
    const json = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname) => {
        if (!/^quote-uploads\/[a-z0-9]+\/[\w.-]{1,90}$/i.test(pathname)) throw new Error('Invalid file name.');
        return {
          allowedContentTypes: TYPES,
          maximumSizeInBytes: 200 * 1024 * 1024,
          addRandomSuffix: true
        };
      }
    });
    return res.status(200).json(json);
  } catch (e) {
    return res.status(400).json({ error: e.message || 'Upload failed.' });
  }
}
