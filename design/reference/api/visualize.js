// Vercel serverless function: shows the customer's room or house FINISHED by UZCASA.
// Providers, used in this order (the first one that has its key set):
//  1. OpenAI GPT Image:  OPENAI_API_KEY   [optional OPENAI_IMAGE_MODEL (default gpt-image-2),
//                                          OPENAI_IMAGE_QUALITY low|medium|high (default medium)]
//  2. Google Gemini:     GEMINI_API_KEY   [optional GEMINI_IMAGE_MODEL, default gemini-2.5-flash-image]
//  3. Cloudflare Workers AI (free daily allowance): CF_ACCOUNT_ID + CF_API_TOKEN
//     [optional CF_IMAGE_MODEL, default @cf/black-forest-labs/flux-2-klein-9b]
// Free demos: each customer gets DEMO_LIMIT (default 3) presses of "Show my finished room".
// Counted per device and per network for 30 days in Upstash Redis (Vercel Marketplace → Upstash for Redis,
// which adds KV_REST_API_URL + KV_REST_API_TOKEN or UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN).
// Without Redis the count is kept in memory only and resets when the function restarts.
import { createHash } from 'node:crypto';
const hasOpenAI = () => !!process.env.OPENAI_API_KEY;
const hasGemini = () => !!process.env.GEMINI_API_KEY;
const hasCloudflare = () => !!(process.env.CF_ACCOUNT_ID && process.env.CF_API_TOKEN);
const DEMO_LIMIT = Math.max(1, Number(process.env.DEMO_LIMIT) || 3);
const DEMO_LIMIT_IP = Math.max(DEMO_LIMIT, Number(process.env.DEMO_LIMIT_PER_NETWORK) || DEMO_LIMIT * 2);
const DEMO_TTL = 30 * 24 * 3600;
const ID = /^[a-z0-9-]{8,64}$/i;

const STYLES = {
  bright:   { wall: 'chalk white (#f2efe6)', trim: 'bright white semi-gloss', floor: 'light natural oak hardwood', door: 'bright white' },
  warm:     { wall: 'warm greige (#c9bfb0)', trim: 'bright white semi-gloss', floor: 'honey-toned oak hardwood', door: 'bright white' },
  sage:     { wall: 'soft sage green (#a9b49a)', trim: 'warm linen white (#e9e1d1) semi-gloss', floor: 'natural white oak hardwood', door: 'deep navy' },
  coastal:  { wall: 'soft coastal blue-gray (#b3c1cc)', trim: 'bright white semi-gloss', floor: 'whitewashed oak hardwood', door: 'navy blue' },
  contrast: { wall: 'warm white (#ece6da)', trim: 'charcoal gray (#3f4346) semi-gloss', floor: 'dark walnut hardwood', door: 'charcoal gray' },
  custom:   { wall: null, trim: 'bright white semi-gloss', floor: 'natural oak hardwood', door: 'bright white' }
};
const ROOMS = { room: 'room', kitchen: 'kitchen', bathroom: 'bathroom', exterior: 'house exterior' };
const WORK_IN = {
  repair: 'All drywall and ceiling damage is fixed: no visible tape, joint compound patches, seams, cracks, holes or peeling. Every surface is smooth and even.',
  paint: 'Walls, ceiling and trim are freshly and professionally painted with crisp, straight lines at corners, ceiling and trim.',
  clean: 'All tools, trash bags, buckets, boxes, paper, debris and dust are removed. The space is spotless.',
  floor: 'FLOOR'
};
const WORK_EX = {
  repair: 'Damaged siding, trim, fascia and boards are repaired or replaced.',
  paint: 'Siding, trim and door are freshly and professionally painted with crisp lines.',
  wash: 'Siding, walkways, steps, patio and driveway look freshly pressure-washed and clean.',
  clean: 'The yard and surroundings are tidy: no debris, ladders, tools or trash.'
};

const hits = new Map();
const LIMIT = 15, WINDOW_MS = 60 * 60 * 1000; // per visitor, best effort

export default async function handler(req, res) {
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  const ipKey = createHash('sha256').update(ip + (process.env.DEMO_SALT || 'uzcasa')).digest('hex').slice(0, 24);
  if (req.method === 'GET') {
    const dev = String((req.query && req.query.device) || '');
    const used = ID.test(dev) ? await demoCount(`demo:dev:${dev}`) : 0;
    return res.status(200).json({ ready: hasOpenAI() || hasGemini() || hasCloudflare(), limit: DEMO_LIMIT, used: Math.min(used, DEMO_LIMIT) });
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  const key = process.env.GEMINI_API_KEY;
  if (!hasOpenAI() && !key && !hasCloudflare()) return res.status(503).json({ error: 'AI designs are not switched on yet.' });

  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < WINDOW_MS);
  if (list.length >= LIMIT) return res.status(429).json({ error: 'You have reached the design limit for this hour.' });
  list.push(now); hits.set(ip, list);

  const body = typeof req.body === 'string' ? safeJson(req.body) : (req.body || {});
  const { image, image512, width, height, room, style, colorName, colorHex, work, staging, furnColorName, furnColorHex, deviceId, demoId } = body;
  if (!ID.test(String(deviceId || '')) || !ID.test(String(demoId || ''))) return res.status(400).json({ error: 'Please reload the page and try again.' });
  // one press of the button = one demo, however many designs it makes
  const okDev = await demoClaim(`demo:dev:${deviceId}`, demoId, DEMO_LIMIT);
  const okNet = okDev && await demoClaim(`demo:ip:${ipKey}`, demoId, DEMO_LIMIT_IP);
  if (!okDev || !okNet) {
    if (okDev) await demoRelease(`demo:dev:${deviceId}`, demoId);
    return res.status(429).json({ error: `You have used your ${DEMO_LIMIT} free previews.`, limitReached: true });
  }
  // a demo that the AI service could not make is given back, so the customer does not lose it
  const fail = async (status, error) => {
    await demoRelease(`demo:dev:${deviceId}`, demoId);
    await demoRelease(`demo:ip:${ipKey}`, demoId);
    return res.status(status).json({ error });
  };
  const m = typeof image === 'string' && image.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!m || image.length > 4_000_000) return res.status(400).json({ error: 'Please upload a JPG or PNG photo under 3 MB.' });
  if (!ROOMS[room]) return res.status(400).json({ error: 'Unknown room type.' });
  if (!STYLES[style]) return res.status(400).json({ error: 'Unknown design.' });

  const s = { ...STYLES[style] };
  if (style === 'custom') {
    if (typeof colorHex !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(colorHex)) return res.status(400).json({ error: 'Unknown color.' });
    s.wall = `${String(colorName || 'chosen color').replace(/[^\w\s'-]/g, '').slice(0, 40)} (${colorHex})`;
  }
  const jobs = Array.isArray(work) ? work : [];
  const exterior = room === 'exterior';
  let prompt;
  if (exterior) {
    const items = jobs.filter(w => WORK_EX[w]).map(w => WORK_EX[w]).join(' ');
    prompt = [
      'This is a photo of a house that needs exterior work.',
      'Show the SAME house after UZCASA, a professional painting and maintenance company, has finished the job.',
      `Siding color: ${s.wall}. Trim, fascia and window casings: ${s.trim}. Front door: ${s.door}.`,
      items,
      'Keep exactly the same camera position, framing, house shape, roof, windows, landscaping, neighbors and sky.'
    ];
  } else {
    const items = jobs.filter(w => WORK_IN[w]).map(w => w === 'floor' ? `The floor is ${s.floor}, newly installed or refinished.` : WORK_IN[w]).join(' ');
    const name = ROOMS[room];
    prompt = [
      `This is a photo of a ${name} that is under renovation or needs work.`,
      `Show the SAME ${name} after UZCASA, a professional painting and maintenance company, has finished the job.`,
      items,
      `Wall color: ${s.wall}, eggshell finish. Ceiling: smooth flat bright white. Trim, baseboards, door casings and doors: ${s.trim}.`,
      jobs.includes('floor') ? '' : 'Keep the existing floor material, cleaned.',
      furnitureLine(staging, name, furnColorName, furnColorHex),
      'Keep exactly the same camera position, framing, room shape, windows, doors, outlets, vents and light sources.'
    ];
  }
  prompt.push('Photorealistic, like a professional real-estate photo in natural daylight. No text, logos, people or watermarks.');
  const text = prompt.filter(Boolean).join(' ');

  if (hasOpenAI()) {
    try {
      return res.status(200).json({ image: await runOpenAI(text, image) });
    } catch (e) {
      console.error('OpenAI error', e.message);
      return fail(502, 'The AI service could not make this design.');
    }
  }

  if (!key) {
    try {
      const out = await runCloudflare(text, typeof image512 === 'string' ? image512 : image, width, height);
      return res.status(200).json({ image: out });
    } catch (e) {
      console.error('Cloudflare error', e.message);
      return fail(502, 'The AI service could not make this design.');
    }
  }

  const model = process.env.GEMINI_IMAGE_MODEL || 'gemini-2.5-flash-image';
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ parts: [{ text }, { inline_data: { mime_type: m[1], data: m[2] } }] }],
        generationConfig: { responseModalities: ['IMAGE'] }
      })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      console.error('Gemini error', r.status, JSON.stringify(j).slice(0, 500));
      return fail(502, 'The AI service could not make this design.');
    }
    const parts = j?.candidates?.[0]?.content?.parts || [];
    const img = parts.map(p => p.inlineData || p.inline_data).find(Boolean);
    if (!img?.data) return fail(502, 'The AI service returned no image. Try another photo.');
    return res.status(200).json({ image: `data:${img.mimeType || img.mime_type || 'image/png'};base64,${img.data}` });
  } catch (e) {
    console.error(e);
    return fail(500, 'Something went wrong making the design.');
  }
}

function furnitureLine(staging, name, cName, cHex) {
  if (staging === 'empty') return `Remove all furniture and decor: the ${name} is empty and clean.`;
  if (staging === 'furnish') return `Furnish the ${name} with simple, modern furniture and decor that suit it.`;
  if (staging === 'recolor' && typeof cHex === 'string' && /^#[0-9a-fA-F]{6}$/.test(cHex)) {
    const n = String(cName || 'the chosen color').replace(/[^\w\s'-]/g, '').slice(0, 40);
    return `Keep every piece of furniture, cabinetry and built-in exactly where it is with the same shape and hardware, but professionally repaint the painted or wooden furniture and cabinets in ${n} (${cHex}). Do not recolor fabrics, bedding, appliances or countertops.`;
  }
  return `Keep all existing furniture, cabinets and decor exactly as they are, in the same places.`;
}

async function runOpenAI(prompt, dataUrl) {
  const m = dataUrl.match(/^data:(image\/(jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!m) throw new Error('bad image');
  const form = new FormData();
  form.append('model', process.env.OPENAI_IMAGE_MODEL || 'gpt-image-2');
  form.append('prompt', prompt.slice(0, 4000));
  form.append('image', new Blob([Buffer.from(m[3], 'base64')], { type: m[1] }), `room.${m[2] === 'jpeg' ? 'jpg' : m[2]}`);
  form.append('size', process.env.OPENAI_IMAGE_SIZE || 'auto');
  form.append('quality', process.env.OPENAI_IMAGE_QUALITY || 'medium');
  form.append('n', '1');
  const r = await fetch('https://api.openai.com/v1/images/edits', {
    method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, body: form
  });
  const j = await r.json().catch(() => ({}));
  const b64 = j?.data?.[0]?.b64_json;
  if (!r.ok || typeof b64 !== 'string') throw new Error(`${r.status} ${JSON.stringify(j?.error || j).slice(0, 300)}`);
  const mime = b64.startsWith('/9j/') ? 'image/jpeg' : b64.startsWith('UklGR') ? 'image/webp' : 'image/png';
  return `data:${mime};base64,${b64}`;
}

/* ---- free-demo counter: Upstash Redis REST, or memory as a fallback ----
   Each demo is kept in a sorted set in the order it first arrived. A demo is allowed when it is one of the
   first `limit` there; a refused demo stays in the set, so every parallel request of that demo is refused too. */
const memSets = new Map();
const redisUrl = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const redisTok = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
async function redis(cmds) {
  const r = await fetch(`${redisUrl()}/pipeline`, { method: 'POST', headers: { Authorization: `Bearer ${redisTok()}`, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds) });
  if (!r.ok) throw new Error(`redis ${r.status}`);
  return (await r.json()).map(x => x.result);
}
async function demoCount(key) {
  if (redisUrl() && redisTok()) { try { return Number((await redis([['ZCARD', key]]))[0]) || 0; } catch (e) { console.error(e.message); } }
  return (memSets.get(key) || []).length;
}
async function demoClaim(key, demoId, limit) {
  if (redisUrl() && redisTok()) {
    try {
      const [, rank] = await redis([['ZADD', key, 'NX', String(Date.now()), demoId], ['ZRANK', key, demoId], ['EXPIRE', key, String(DEMO_TTL)]]);
      return rank !== null && Number(rank) < limit;
    } catch (e) { console.error(e.message); }
  }
  const list = memSets.get(key) || [];
  if (!list.includes(demoId)) list.push(demoId);
  memSets.set(key, list);
  return list.indexOf(demoId) < limit;
}
async function demoRelease(key, demoId) {
  if (redisUrl() && redisTok()) { try { await redis([['ZREM', key, demoId]]); return; } catch (e) { console.error(e.message); } }
  const list = memSets.get(key); if (list) memSets.set(key, list.filter(x => x !== demoId));
}

async function runCloudflare(prompt, dataUrl, width, height) {
  const m = typeof dataUrl === 'string' && dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!m) throw new Error('bad image');
  const fit = n => Math.max(256, Math.min(1024, Math.round((Number(n) || 1024) / 16) * 16));
  const form = new FormData();
  form.append('prompt', prompt.slice(0, 2000));
  form.append('input_image_0', new Blob([Buffer.from(m[2], 'base64')], { type: m[1] }), 'room.jpg');
  form.append('width', String(fit(width)));
  form.append('height', String(fit(height)));
  const model = process.env.CF_IMAGE_MODEL || '@cf/black-forest-labs/flux-2-klein-9b';
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(process.env.CF_ACCOUNT_ID)}/ai/run/${model}`, {
    method: 'POST', headers: { Authorization: `Bearer ${process.env.CF_API_TOKEN}` }, body: form
  });
  const j = await r.json().catch(() => ({}));
  const b64 = j?.result?.image;
  if (!r.ok || typeof b64 !== 'string') throw new Error(`${r.status} ${JSON.stringify(j?.errors || j).slice(0, 300)}`);
  const mime = b64.startsWith('/9j/') ? 'image/jpeg' : b64.startsWith('iVBOR') ? 'image/png' : 'image/webp';
  return `data:${mime};base64,${b64}`;
}

function safeJson(s) { try { return JSON.parse(s); } catch { return {}; } }
