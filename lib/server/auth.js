import 'server-only';
import bcrypt from 'bcryptjs';
import { HttpError } from './http';

// Brute-force se bachao: 15 minute mein 10 koshishein (har IP). Serverless par har instance ka apna hisaab hota hai.
const hits = new Map();
function rateLimit(ip, max = 10, windowMs = 15 * 60 * 1000) {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now > h.reset) { hits.set(ip, { count: 1, reset: now + windowMs }); return true; }
  h.count += 1;
  if (hits.size > 5000) for (const [k, v] of hits) if (now > v.reset) hits.delete(k);
  return h.count <= max;
}

// Settings badalne se pehle admin ka username/password check (.env wala)
export async function requireAdmin(req, username, password) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';
  if (!rateLimit(ip)) throw new HttpError(429, 'Bohat zyada koshishein. 15 minute baad dobara try karein.');
  const adminUser = (process.env.ADMIN_USERNAME || '').toLowerCase();
  const hash = process.env.ADMIN_PASSWORD_HASH || '';
  const ok = adminUser && hash && String(username || '').trim().toLowerCase() === adminUser && (await bcrypt.compare(String(password || ''), hash));
  if (!ok) {
    await new Promise((r) => setTimeout(r, 600));
    throw new HttpError(401, 'Admin username ya password galat hai.');
  }
}
