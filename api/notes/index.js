import { database, isUuid, requireLogin, send, cleanMemo, publicMemo } from '../../lib/auth.js';
import { snapshot, audit } from '../../lib/backup.js';

// GET /api/notes: 로그인한 사용자의 메모 목록 / POST /api/notes: 메모 추가 {id?, title, body} -> {id}
export default async function handler(request, response) {
  if (request.method !== 'GET' && request.method !== 'POST') {
    response.setHeader('Allow', 'GET, POST');
    return send(response, 405, { error: 'METHOD_NOT_ALLOWED' });
  }
  const login = await requireLogin(request, response);
  if (!login) return undefined;
  const supabase = database();
  if (request.method === 'GET') {
    const { data, error } = await supabase.from('vault_memos')
      .select('id, title, body').eq('owner_id', login.userId).order('created_at');
    if (error) return send(response, 502, { error: 'MEMOS_UNAVAILABLE' });
    return send(response, 200, data.map(publicMemo));
  }
  const memo = cleanMemo(request.body);
  const id = request.body?.id;
  if (!memo || (id !== undefined && !isUuid(id))) return send(response, 400, { error: 'INVALID_MEMO' });
  const row = { ...memo, owner_id: login.userId, ...(id ? { id } : {}) };
  const { data, error } = await supabase.from('vault_memos').insert(row).select('id, owner_id, title, body').single();
  if (error) return send(response, error.code === '23505' ? 409 : 502, { error: 'MEMO_NOT_SAVED' });
  await snapshot(supabase, data);
  await audit(supabase, 'create', data.id, login.userId, null);
  return send(response, 201, { id: data.id });
}
