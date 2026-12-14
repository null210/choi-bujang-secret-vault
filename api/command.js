import { database, requireLogin, send } from '../lib/auth.js';
import { RULE_IDS } from '../src/decider.mjs';
import config from '../aleph.config.json' with { type: 'json' };

// 탈환 작전실: 판정기 규칙·탐지 기준·회수 상태·복구 버전의 요약을 서버가 실제로 읽어 돌려줍니다.
// 가상 메모 본문은 돌려주지 않습니다. 확인하지 못한 항목은 'not_run'으로 둡니다.
export default async function handler(request, response) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return send(response, 405, { error: 'METHOD_NOT_ALLOWED' });
  }
  const login = await requireLogin(request, response);
  if (!login) return undefined;
  const supabase = database();
  const count = async (table) => {
    const { count: n, error } = await supabase.from(table).select('*', { count: 'exact', head: true });
    return error ? null : n;
  };
  const [backups, audits] = await Promise.all([count('vault_memo_backups'), count('vault_audit')]);
  return send(response, 200, {
    checkedAt: new Date().toISOString(),
    step: config.step,
    decider: { ruleIds: [...RULE_IDS] },
    detection: { rule: 'burst_read', windowMinutes: 10, limit: 120, action: 'propose_revocation', executedBy: 'ALEPH SDP 반 엔진' },
    revocation: { status: 'proposal_only', note: '회수 제안만 만들고 집행은 제공 엔진이 합니다.' },
    recovery: { restoreRoute: config.restoreRoute, backups, audits },
    attackSuite: { total: 41, executed: 'not_run', note: '41종 시험은 이 화면에서 실행하지 않았고 통과로 표시하지 않습니다.' },
  });
}
