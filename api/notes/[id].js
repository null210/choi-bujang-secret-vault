import { database, isUuid, requireLogin, send, cleanMemo, publicMemo } from '../../lib/auth.js';

// GET·PUT·DELETE /api/notes/:id
// 3단계: 로그인 여부만 검사합니다. 소유자 검사는 4단계에서 추가합니다.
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
    const { data, error } = await table.select('id, title, body').eq('id', id).maybeSingle();
    if (error) return send(response, 502, { error: 'MEMOS_UNAVAILABLE' });
    return data ? send(response, 200, publicMemo(data)) : send(response, 404, { error: 'NOT_FOUND' });
  }
  if (request.method === 'PUT') {
    const memo = cleanMemo(request.body);
    if (!memo) return send(response, 400, { error: 'INVALID_MEMO' });
    const { data, error } = await table.update({ ...memo, updated_at: new Date().toISOString() })
      .eq('id', id).select('id, title, body').maybeSingle();
    if (error) return send(response, 502, { error: 'MEMO_NOT_SAVED' });
    return data ? send(response, 200, publicMemo(data)) : send(response, 404, { error: 'NOT_FOUND' });
  }
  const { data, error } = await table.delete().eq('id', id).select('id').maybeSingle();
  if (error) return send(response, 502, { error: 'MEMO_NOT_DELETED' });
  return data ? send(response, 200, { id: data.id }) : send(response, 404, { error: 'NOT_FOUND' });
}
