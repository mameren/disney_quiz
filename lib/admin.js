import { headers } from 'next/headers';
import { getSession } from './auth.js';

function adminEmails() {
  return (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/** True when the session user's email is listed in ADMIN_EMAILS (case-insensitive). */
export function isAdmin(session) {
  const email = session?.user?.email;
  if (!email) return false;
  return adminEmails().includes(email.toLowerCase());
}

/** Reads the session from incoming request headers and returns { session, admin }. */
export async function getAdminState(reqHeaders) {
  const session = await getSession(reqHeaders ?? (await headers()));
  return { session, admin: isAdmin(session) };
}
