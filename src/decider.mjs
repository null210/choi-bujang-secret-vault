// ALEPH SDP 엔진이 확인한 요청만 받는 학생 판정기입니다.
// 요청 본문의 userId, role, 기기 키, 토큰을 별도로 믿거나 저장하지 마세요.
export const RULE_IDS = Object.freeze(['device_registered']);

function response(request, decision, reasonCode) {
  return {
    schema: 'aleph.decision.v1',
    requestId: request.requestId,
    decision,
    reasonCode,
    ruleIds: ['device_registered'],
  };
}

// 6단계: 등록 기기(deviceRegistered === true)만 허용하고, 미등록이거나 값이 없으면 거부합니다.
export async function decide(request) {
  if (request?.deviceRegistered === true) return response(request, 'allow', 'approved');
  return response(request, 'deny', 'device_not_registered');
}
