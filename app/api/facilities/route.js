import { NextResponse } from 'next/server';
import { getAdminState } from '@/lib/admin';
import { listFacilities, createFacility, createSchema, PARKS, CATEGORIES } from '@/lib/facilities';
import { parseBody, errorResponse } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const params = request.nextUrl.searchParams;
  const park = params.get('park');
  const category = params.get('category');
  if (park && !PARKS.includes(park)) return NextResponse.json({ error: 'invalid park' }, { status: 400 });
  if (category && !CATEGORIES.includes(category)) return NextResponse.json({ error: 'invalid category' }, { status: 400 });
  const includeClosed = params.get('includeClosed') === '1';
  try {
    if (includeClosed) {
      const { admin } = await getAdminState(request.headers);
      if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    return NextResponse.json(await listFacilities({ park, category, includeClosed }));
  } catch (err) {
    return errorResponse(err, 'Database error', 'facilities');
  }
}

export async function POST(request) {
  const { session, admin } = await getAdminState(request.headers);
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: session ? 403 : 401 });
  const { data, response } = await parseBody(request, createSchema);
  if (response) return response;
  try {
    return NextResponse.json(await createFacility(data, session.user.email), { status: 201 });
  } catch (err) {
    return errorResponse(err, 'Database error', 'facilities');
  }
}
