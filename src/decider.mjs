// ALEPH SDP 엔진이 확인한 요청만 받는 학생 판정기 시작점입니다.
// 6단계부터 규칙을 하나씩 추가합니다. 이 기본 응답은 모든 요청을 거부합니다.
// 요청 본문의 userId, role, 기기 키, 토큰을 별도로 믿거나 저장하지 마세요.
export const RULE_IDS = Object.freeze(['starter.deny']);

// 8단계: 허용된 자원 구역(내 메모 경로)과 동작 조합만 통과시키고 나머지는 기본 거부합니다.
// 소유자 확인은 최종 자료 API(api/notes)에서도 따로 합니다.
const ZONES = Object.freeze({
  'GET /notes': ['GET'], 'POST /notes': ['POST'],
  'GET /notes/:id': ['GET'], 'PUT /notes/:id': ['PUT'], 'DELETE /notes/:id': ['DELETE'],
});
function zoneAllowed(request) {
  const allowed = ZONES[request.route];
  return request.service === 'notes' && Array.isArray(allowed) && allowed.includes(request.method);
}

export async function decide(request) {
  return {
    schema: 'aleph.decision.v1',
    requestId: request.requestId,
    decision: 'deny',
    reasonCode: 'starter_not_ready',
    ruleIds: [RULE_IDS[0]],
  };
}
