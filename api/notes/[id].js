import { database, isUuid, requireLogin, send, cleanMemo, publicMemo } from '../../lib/auth.js';

// GET·PUT·DELETE /api/notes/:id
// 4단계: 검증한 사용자(login.userId)가 메모 owner_id와 같을 때만 허용합니다.
// 남의 메모는 존재 여부를 알려 주지 않도록 없는 메모와 똑같이 404로 거부합니다.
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
    const { data, error } = await table.select('id, title, body')
      .eq('id', id).eq('owner_id', login.userId).maybeSingle();
    if (error) return send(response, 502, { error: 'MEMOS_UNAVAILABLE' });
    return data ? send(response, 200, publicMemo(data)) : send(response, 404, { error: 'NOT_FOUND' });
  }
  if (request.method === 'PUT') {
    const memo = cleanMemo(request.body);
    if (!memo) return send(response, 400, { error: 'INVALID_MEMO' });
    const { data, error } = await table.update({ ...memo, updated_at: new Date().toISOString() })
      .eq('id', id).eq('owner_id', login.userId).select('id, title, body').maybeSingle();
    if (error) return send(response, 502, { error: 'MEMO_NOT_SAVED' });
    return data ? send(response, 200, publicMemo(data)) : send(response, 404, { error: 'NOT_FOUND' });
  }
  const { data, error } = await table.delete()
    .eq('id', id).eq('owner_id', login.userId).select('id').maybeSingle();
  if (error) return send(response, 502, { error: 'MEMO_NOT_DELETED' });
  return data ? send(response, 200, { id: data.id }) : send(response, 404, { error: 'NOT_FOUND' });
}
