import { json, route } from '@/lib/server/http';

export const GET = route(async (req, { user }) => json({ user: { username: user.username, role: user.role } }), { db: false });
