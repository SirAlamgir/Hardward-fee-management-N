import { json, route } from '@/lib/server/http';
import { COOKIE } from '@/lib/server/auth';

export const POST = route(
  async () => {
    const res = json({ ok: true });
    res.cookies.set(COOKIE, '', { path: '/', maxAge: 0 });
    return res;
  },
  { auth: false, db: false }
);
