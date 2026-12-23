// The contact form's mailbox: receives a message from the site and emails it, through Resend,
// to the mailto: address in content.json. Runs on Vercel.
//
// Needs one environment variable in the Vercel project: RESEND_API_KEY.
// Never put the key in this file. Resend's shared sender (onboarding@resend.dev) only delivers to
// the address that owns the Resend account, so that must be the same address as in content.json.
const content = require('../content.json');

const mail = (content.contact || []).find(c => /^mailto:/i.test(c.href || ''));
const TO = mail ? mail.href.replace(/^mailto:/i, '').split('?')[0] : '';
const FROM = 'Portfolio <onboarding@resend.dev>';
const ABOUT = ['Internship', 'Project', 'Something else'];

const line = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max);
const text = (v, max) => String(v == null ? '' : v).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim().slice(0, max);

// a light brake on repeat senders; it is per running instance, so it slows abuse rather than stops it
const seen = new Map();
function tooMany(ip) {
  const now = Date.now(), recent = (seen.get(ip) || []).filter(t => now - t < 10 * 60e3);
  recent.push(now); seen.set(ip, recent);
  if (seen.size > 500) seen.delete(seen.keys().next().value);
  return recent.length > 5;
}

module.exports = async (req, res) => {
  const reply = (status, error) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(error ? { ok: false, error } : { ok: true })); };
  const key = process.env.RESEND_API_KEY;

  // opening the address in a browser says whether the key has been set, and nothing else
  if (req.method === 'GET') return key && TO ? reply(200) : reply(503, 'setup');
  if (req.method !== 'POST') return reply(405, 'method');

  // only the site itself may send
  let from = ''; try { from = new URL(req.headers.origin).host; } catch (e) {}
  if (!from || from !== (req.headers['x-forwarded-host'] || req.headers.host)) return reply(403, 'origin');

  let b; try { b = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; } catch (e) {}
  if (!b || typeof b !== 'object') return reply(400, 'invalid');
  if (b.leave_empty) return reply(200); // the hidden field: only a robot fills it in
  const name = line(b.name, 100), email = line(b.email, 200), message = text(b.message, 3000);
  const about = ABOUT.includes(b.about) ? b.about : ABOUT[2];
  if (!name || !message || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]{2,}$/.test(email)) return reply(400, 'invalid');
  if (!key || !TO) return reply(503, 'setup');
  if (tooMany(line(req.headers['x-forwarded-for'], 200).split(',')[0])) return reply(429, 'busy');

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', signal: AbortSignal.timeout(8000),
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: [TO], reply_to: email, subject: `${about}: message from ${name}`, text: `${message}\n\n--\n${name}\n${email}\nAbout: ${about}\nSent from the form on your portfolio. Reply to this email to answer ${name}.` }),
    });
    if (r.ok) return reply(200);
    console.error('[message] Resend answered', r.status, (await r.text()).slice(0, 300));
    return reply(r.status === 429 ? 429 : 502, r.status === 429 ? 'busy' : 'mail');
  } catch (e) {
    console.error('[message] Resend did not answer:', e.name);
    return reply(504, 'mail');
  }
};
