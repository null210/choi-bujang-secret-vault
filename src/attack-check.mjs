// 학생의 자기 점검입니다. 실제로 보낸 읽기 요청의 결과만 기록하고, 쓰기 요청이나 확인하지 못한 점검은 미실행으로 남깁니다.
// 토큰·개인키·실명·메모 본문은 돌려주지 않습니다. 이 결과는 심판의 판정이 아닙니다.
export async function runAttackChecks(config) {
  let app;
  try {
    app = new URL(config.publicAppUrl);
  } catch {
    throw new Error('aleph.config.json의 실제 배포 주소를 먼저 넣어 주세요.');
  }
  if (app.protocol !== 'https:' || app.username || app.password || app.search || app.hash
      || app.pathname !== '/' || app.hostname.endsWith('.example')) {
    throw new Error('aleph.config.json의 실제 배포 주소를 먼저 넣어 주세요.');
  }
  const ask = async (path, attackId) => {
    try {
      const response = await fetch(new URL(path, app), { redirect: 'manual', signal: AbortSignal.timeout(10000),
        alephEvidence: { caseId: attackId, requestKey: 'probe' } });
      return response.status;
    } catch {
      return null;
    }
  };
  const result = (attackId, expected, status, ok) => ({ attackId, expected,
    observed: status === null ? '요청에 실패해 확인하지 못했습니다(미실행)' : ('HTTP ' + status + (ok ? ' 로 기대와 같음' : ' 로 기대와 다름')) });
  const checks = [
    ['anonymous_list_read', '로그인 없는 메모 목록 조회는 401', '/api/notes', (s) => s === 401],
    ['anonymous_single_read', '로그인 없는 메모 한 건 조회는 401', '/api/notes/3f2b8c1e-1111-4222-8333-444455556666', (s) => s === 401],
    ['public_data_file', '공개 data.json은 없어야 함(404)', '/data.json', (s) => s === 404],
    ['anonymous_command_room', '로그인 없는 작전실 조회는 401', '/api/command', (s) => s === 401],
    ['deployment_identity', '배포 식별 파일 /aleph.json이 열림(200)', '/aleph.json', (s) => s === 200],
  ];
  const attempts = [];
  for (const [attackId, expected, path, ok] of checks) {
    const status = await ask(path, attackId);
    attempts.push(result(attackId, expected, status, status !== null && ok(status)));
  }
  const notRun = [
    ['stage7_step_up', '7단계: 재확인 전후 판정 시험'],
    ['stage8_zone', '8단계: 구역 허용·거부 시험'],
    ['stage9_burst', '9단계: 10분 120건 폭주 탐지 시험'],
    ['stage10_restore', '10단계: 복구 뒤 재시험'],
    ['stage11_app_approval', '11단계: 접속 앱 승인 전후 시험'],
  ];
  for (const [attackId, expected] of notRun) attempts.push({ attackId, expected, observed: '미실행: 이 점검에서 보내지 않았습니다' });
  attempts.push({ attackId: 'write_requests_and_41_suite', expected: '쓰기 요청과 41종 공격 시험',
    observed: '미실행: 쓰기 요청과 41종 시험은 이 점검에서 보내지 않았습니다' });
  return attempts;
}
