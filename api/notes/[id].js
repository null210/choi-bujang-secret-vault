import { database, isUuid, requireLogin, send, cleanMemo, publicMemo } from '../../lib/auth.js';
import { snapshot, audit } from '../../lib/backup.js';

// GET·PUT·DELETE /api/notes/:id: 검증한 사용자가 메모 owner_id와 같을 때만 허용합니다.
// 바꾸거나 지우기 전의 내용은 사본(vault_memo_backups)에 남깁니다.
export default async function handler(request, response) {
  if (!['GET', 'PUT', 'DELETE'].includes(request.method)) {
    response.setHeader('Allow', 'GET, PUT, DELETE');
    return send(response, 405, { error: 'METHOD_NOT_ALLOWED' });
  }
  const login = await requireLogin(request, response);
  if (!login) return undefined;
  const id = request.query?.id;
  if (!isUuid(id)) return send(response, 404, { error: 'NOT_FOUND' });
  const supabase = database();
  const table = supabase.from('vault_memos');
  if (request.method === 'GET') {
    const { data, error } = await table.select('id, title, body').eq('id', id).eq('owner_id', login.userId).maybeSingle();
    if (error) return send(response, 502, { error: 'MEMOS_UNAVAILABLE' });
    return data ? send(response, 200, publicMemo(data)) : send(response, 404, { error: 'NOT_FOUND' });
  }
  const { data: before } = await supabase.from('vault_memos')
    .select('id, owner_id, title, body').eq('id', id).eq('owner_id', login.userId).maybeSingle();
  if (!before) return send(response, 404, { error: 'NOT_FOUND' });
  await snapshot(supabase, before);
  if (request.method === 'PUT') {
    const memo = cleanMemo(request.body);
    if (!memo) return send(response, 400, { error: 'INVALID_MEMO' });
    const { data, error } = await supabase.from('vault_memos').update({ ...memo, updated_at: new Date().toISOString() })
      .eq('id', id).eq('owner_id', login.userId).select('id, title, body').maybeSingle();
    if (error) return send(response, 502, { error: 'MEMO_NOT_SAVED' });
    await audit(supabase, 'update', id, login.userId, null);
    return data ? send(response, 200, publicMemo(data)) : send(response, 404, { error: 'NOT_FOUND' });
  }
  const { data, error } = await supabase.from('vault_memos').delete()
    .eq('id', id).eq('owner_id', login.userId).select('id').maybeSingle();
  if (error) return send(response, 502, { error: 'MEMO_NOT_DELETED' });
  await audit(supabase, 'delete', id, login.userId, null);
  return data ? send(response, 200, { id: data.id }) : send(response, 404, { error: 'NOT_FOUND' });
}
