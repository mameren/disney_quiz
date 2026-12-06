import { NextResponse } from 'next/server';
import { getAdminState } from '@/lib/admin';
import { updateFacility, deleteFacility, updateSchema } from '@/lib/facilities';
import { parseBody, errorResponse } from '@/lib/validation';

async function requireAdmin(request) {
  const { session, admin } = await getAdminState(request.headers);
  if (!admin) return { response: NextResponse.json({ error: 'Forbidden' }, { status: session ? 403 : 401 }) };
  return { session };
}

export async function PATCH(request, { params }) {
  const { session, response: denied } = await requireAdmin(request);
  if (denied) return denied;
  const { id } = await params;
  const { data, response } = await parseBody(request, updateSchema);
  if (response) return response;
  if (Object.keys(data).length === 0) return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
  try {
    const updated = await updateFacility(id, data, session.user.email);
    if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(updated);
  } catch (err) {
    return errorResponse(err, 'Database error', 'facilities');
  }
}

export async function DELETE(request, { params }) {
  const { response: denied } = await requireAdmin(request);
  if (denied) return denied;
  const { id } = await params;
  try {
    const ok = await deleteFacility(id);
    if (!ok) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (err) {
    return errorResponse(err, 'Database error', 'facilities');
  }
}
