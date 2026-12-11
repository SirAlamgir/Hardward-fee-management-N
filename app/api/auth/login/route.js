import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { json, route, body } from '@/lib/server/http';
import { COOKIE, cookieOptions, rateLimit, signToken } from '@/lib/server/auth';

const loginSchema = z.object({ username: z.string().trim().min(1), password: z.string().min(1) });

export const POST = route(
  async (req) => {
    const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';
    if (!rateLimit(ip)) return json({ message: 'Bohat zyada koshishein. 15 minute baad dobara try karein.' }, 429);

    const { username, password } = loginSchema.parse(await body(req));
    const adminUser = (process.env.ADMIN_USERNAME || '').toLowerCase();
    const hash = process.env.ADMIN_PASSWORD_HASH || '';
    const ok = adminUser && username.toLowerCase() === adminUser && hash && (await bcrypt.compare(password, hash));
    if (!ok) {
      await new Promise((r) => setTimeout(r, 600)); // brute-force ko slow karne ke liye
      return json({ message: 'Username ya password galat hai.' }, 401);
    }

    const user = { username: adminUser, role: 'Admin' };
    const res = json({ user });
    const secure = req.nextUrl.protocol === 'https:' || req.headers.get('x-forwarded-proto') === 'https';
    res.cookies.set(COOKIE, await signToken(user), cookieOptions(secure));
    return res;
  },
  { auth: false, db: false }
);
