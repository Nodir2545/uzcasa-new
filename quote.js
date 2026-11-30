// Vercel serverless function: emails a quote request (with the customer's photo and chosen design) to UZCASA.
// Needs: RESEND_API_KEY (resend.com). Optional: QUOTE_TO_EMAIL (default uzcasa8@gmail.com),
// QUOTE_FROM_EMAIL (default "UZCASA Website <onboarding@resend.dev>"; use your own domain once verified in Resend).

const hits = new Map();
const LIMIT = 6, WINDOW_MS = 60 * 60 * 1000;
const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, n);
const html = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  const key = process.env.RESEND_API_KEY;
  if (!key) return res.status(503).json({ error: 'Online requests are not switched on yet.' });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < WINDOW_MS);
  if (list.length >= LIMIT) return res.status(429).json({ error: 'Too many requests. Please call us instead.' });
  list.push(now); hits.set(ip, list);

  const b = typeof req.body === 'string' ? safeJson(req.body) : (req.body || {});
  if (b.botcheck) return res.status(200).json({ ok: true });
  const f = {
    name: clean(b.name, 100), email: clean(b.email, 200), phone: clean(b.phone, 40),
    town: clean(b.town, 80), service: clean(b.service, 80), message: clean(b.message, 4000)
  };
  const okMail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email), okPhone = f.phone.replace(/\D/g, '').length >= 7;
  if (!f.name || (!okMail && !okPhone)) return res.status(400).json({ error: 'Name and a phone number or email are required.' });

  const attachments = (Array.isArray(b.images) ? b.images : []).slice(0, 3).flatMap(img => {
    const m = typeof img?.data === 'string' && img.data.match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
    if (!m || img.data.length > 1_800_000) return [];
    const name = clean(img.filename, 60).replace(/[^\w.-]/g, '') || `photo.${m[1] === 'jpeg' ? 'jpg' : m[1]}`;
    return [{ filename: name, content: m[2] }];
  });

  const media = (Array.isArray(b.media) ? b.media : []).slice(0, 10).flatMap(m => {
    try {
      const u = new URL(String(m?.url || ''));
      if (u.protocol !== 'https:' || !/\.public\.blob\.vercel-storage\.com$/.test(u.hostname)) return [];
      return [{ url: u.href, name: clean(m.name, 120) || 'file', video: /^video\//.test(String(m.type || '')), size: Number(m.size) || 0 }];
    } catch { return []; }
  });
  const mb = n => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';

  const rows = [['Name', f.name], ['Phone', f.phone || '-'], ['Email', f.email || '-'], ['Town', f.town || '-'], ['Service', f.service || '-']];
  const text = rows.map(r => `${r[0]}: ${r[1]}`).join('\n') + `\n\n${f.message}\n\nAttached images: ${attachments.length}` +
    (media.length ? `\n\nCustomer photos and videos:\n${media.map(m => `- ${m.name} (${mb(m.size)}): ${m.url}`).join('\n')}` : '');
  const body = `<h2>New quote request</h2><table>${rows.map(r => `<tr><td><b>${r[0]}</b></td><td>${html(r[1])}</td></tr>`).join('')}</table>
    <p style="white-space:pre-wrap">${html(f.message)}</p><p>Attached images: ${attachments.length}</p>` +
    (media.length ? `<h3>Customer photos and videos (${media.length})</h3>` + media.map(m => m.video
      ? `<p>▶ <a href="${html(m.url)}">${html(m.name)}</a> (${mb(m.size)})</p>`
      : `<p><a href="${html(m.url)}"><img src="${html(m.url)}" alt="${html(m.name)}" width="280" style="border-radius:8px"></a><br>${html(m.name)}</p>`).join('') : '');

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        from: process.env.QUOTE_FROM_EMAIL || 'UZCASA Website <onboarding@resend.dev>',
        to: [process.env.QUOTE_TO_EMAIL || 'uzcasa8@gmail.com'],
        ...(okMail ? { reply_to: f.email } : {}),
        subject: `New quote request: ${f.service || 'General'} (${f.name})`,
        text, html: body, attachments
      })
    });
    if (!r.ok) {
      console.error('Resend error', r.status, (await r.text()).slice(0, 500));
      return res.status(502).json({ error: 'Could not send right now.' });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Could not send right now.' });
  }
}

function safeJson(s) { try { return JSON.parse(s); } catch { return {}; } }
