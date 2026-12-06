import Link from 'next/link';
import { getAdminState } from '@/lib/admin';
import { listFacilities } from '@/lib/facilities';
import AdminFacilities from '@/features/admin/AdminFacilities';

export const dynamic = 'force-dynamic';
export const metadata = { title: '管理 | Pocket Jiminy', robots: { index: false } };

export default async function AdminPage() {
  const { session, admin } = await getAdminState();
  if (!session) {
    return (
      <main className="admin-page" style={{ padding: 24 }}>
        <p>管理画面を使うにはログインしてください。</p>
        <Link href="/auth">ログイン</Link>
      </main>
    );
  }
  if (!admin) {
    return (
      <main className="admin-page" style={{ padding: 24 }}>
        <p>このページを表示する権限がありません。</p>
      </main>
    );
  }

  let facilities = [];
  let loadError = null;
  try {
    facilities = await listFacilities({ includeClosed: true });
  } catch (err) {
    console.error('admin listFacilities error:', err);
    loadError = '施設一覧の取得に失敗しました（facilities テーブルが未作成の可能性があります）';
  }

  return (
    <main className="admin-page" style={{ padding: 24, maxWidth: 1100, margin: '0 auto' }}>
      <h1>施設マスタ管理</h1>
      {loadError && <p style={{ color: '#c00' }}>{loadError}</p>}
      <AdminFacilities initialFacilities={facilities} />
    </main>
  );
}
