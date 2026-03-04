import type { APIRoute } from 'astro';

import { authenticateAdmin, setAdminSession } from '../../../lib/auth';

export const POST: APIRoute = async ({ request, cookies }) => {
  const body = (await request.json()) as { email?: string; password?: string };

  if (!body.email || !body.password) {
    return Response.json({ error: 'Email and password are required.' }, { status: 400 });
  }

  const admin = await authenticateAdmin(body.email, body.password);

  if (!admin) {
    return Response.json({ error: 'Invalid credentials.' }, { status: 401 });
  }

  setAdminSession(cookies, admin.email);

  return Response.json({ ok: true, email: admin.email });
};
