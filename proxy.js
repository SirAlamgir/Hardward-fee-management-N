import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

// Har page se pehle login check (server par) -> bagair login koi page nahi khulta, aur flash bhi nahi hota.
async function valid(token) {
  if (!token || !process.env.JWT_SECRET) return false;
  try {
    await jwtVerify(token, new TextEncoder().encode(process.env.JWT_SECRET), { algorithms: ['HS256'] });
    return true;
  } catch {
    return false;
  }
}

export async function proxy(req) {
  const { pathname, search } = req.nextUrl;
  const ok = await valid(req.cookies.get('token')?.value);
  const isLogin = pathname === '/login';

  if (!ok && !isLogin) {
    const url = new URL('/login', req.url);
    if (pathname !== '/') url.searchParams.set('next', pathname + search);
    return NextResponse.redirect(url);
  }
  if (ok && isLogin) return NextResponse.redirect(new URL('/', req.url));
  return NextResponse.next();
}

export const config = {
  // API routes apna check khud karte hain; static files ko chhor dein
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|manifest.webmanifest|.*\\.(?:png|jpg|jpeg|svg|webp|ico|js|css|txt|woff2?)$).*)'],
};
