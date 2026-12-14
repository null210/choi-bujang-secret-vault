import { database, isUuid, requireLogin, send } from '../lib/auth.js';
import { hashMemo, audit } from '../lib/backup.js';

// POST /api/restore  본문 {id} (또는 ?id=): 검증한 사본에서 메모 한 건만 복원합니다.
// 사본의 해시와 소유자를 대조하고, 다른 메모와 감사 기록은 건드리지 않습니다.
export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return send(response, 405, { error: 'METHOD_NOT_ALLOWED' });
  }
  const login = await requireLogin(request, response);
  if (!login) return undefined;
  const id = request.body?.id ?? request.query?.id;
  if (!isUuid(id)) return send(response, 400, { error: 'INVALID_ID' });
  const supabase = database();
  const { data: copy, error } = await supabase.from('vault_memo_backups')
    .select('memo_id, owner_id, title, body, content_sha256')
    .eq('memo_id', id).order('backup_id', { ascending: false }).limit(1).maybeSingle();
  if (error) return send(response, 502, { error: 'BACKUP_UNAVAILABLE' });
  if (!copy || copy.owner_id !== login.userId) return send(response, 404, { error: 'NOT_FOUND' });
  const row = { id: copy.memo_id, owner_id: copy.owner_id, title: copy.title, body: copy.body };
  if (hashMemo(row) !== copy.content_sha256) {
    await audit(supabase, 'restore_refused', id, login.userId, 'hash_mismatch');
    return send(response, 409, { error: 'BACKUP_HASH_MISMATCH' });
  }
  const { error: writeError } = await supabase.from('vault_memos')
    .upsert({ ...row, updated_at: new Date().toISOString() }, { onConflict: 'id' });
  if (writeError) return send(response, 502, { error: 'RESTORE_FAILED' });
  await audit(supabase, 'restore', id, login.userId, copy.content_sha256);
  return send(response, 200, { id, restored: true, ownerId: copy.owner_id, owner_id: copy.owner_id,
    contentSha256: copy.content_sha256, content_sha256: copy.content_sha256 });
}
