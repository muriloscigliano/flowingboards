import type { APIRoute } from 'astro';

import { clearAdminSession } from '../../../lib/auth';

export const POST: APIRoute = async ({ cookies }) => {
  clearAdminSession(cookies);
  return Response.json({ ok: true });
};
