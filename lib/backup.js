import { createHash } from 'node:crypto';

// 10단계: 메모 사본(백업)과 감사 기록. 테이블은 서버 전용 키로만 읽고 씁니다.
export const hashMemo = (row) =>
  createHash('sha256').update([row.id, row.owner_id, row.title, row.body].join('\n')).digest('hex');

export async function snapshot(supabase, row) {
  if (!row) return;
  await supabase.from('vault_memo_backups').insert({ memo_id: row.id, owner_id: row.owner_id,
    title: row.title, body: row.body, content_sha256: hashMemo(row) });
}

export async function audit(supabase, action, memoId, actor, detail) {
  await supabase.from('vault_audit').insert({ action, memo_id: memoId ?? null, actor: actor ?? null, detail: detail ?? null });
}
