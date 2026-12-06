import { NextResponse } from 'next/server';
import { MissingApiKeyError } from './ai/gemini.js';

/** Parses JSON body with a zod schema. Returns { data } or { response } on failure. */
export async function parseBody(request, schema) {
  let body;
  try {
    body = await request.json();
  } catch {
    return { response: NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 }) };
  }
  const result = schema.safeParse(body);
  if (!result.success) {
    return {
      response: NextResponse.json(
        { error: 'Invalid request', issues: result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`) },
        { status: 400 },
      ),
    };
  }
  return { data: result.data };
}

/** Standard error response for route handlers. */
export function errorResponse(err, fallback, label) {
  console.error(`${label} error:`, err);
  const status = 500;
  const message = err instanceof MissingApiKeyError ? err.message : (err?.message || fallback);
  return NextResponse.json({ error: message }, { status });
}
