// ALEPH SDP 엔진이 확인한 요청만 받는 학생 판정기입니다.
// 요청 본문의 userId, role, 기기 키, 토큰을 별도로 믿거나 저장하지 마세요.
export const RULE_IDS = Object.freeze(['device_registered', 'step_up_required', 'resource_zone']);

function response(request, decision, reasonCode, ruleIds) {
  return { schema: 'aleph.decision.v1', requestId: request.requestId, decision, reasonCode, ruleIds };
}

// 7단계: 평소와 다른 신호가 두 개 이상 겹칠 때만 다시 확인(step_up)을 요구합니다.
function riskFactors(request) {
  const signals = request.signals ?? {};
  const factors = [];
  if (signals.region === 'foreign') factors.push('region');
  if (signals.network === 'unusual') factors.push('network');
  if (Number.isInteger(signals.hour) && (signals.hour < 6 || signals.hour >= 23)) factors.push('hour');
  const events = Array.isArray(request.recentEvents) ? request.recentEvents : [];
  if (events.some(e => e?.kind === 'risk_signal' && e.count >= 5)) factors.push('events');
  return factors;
}

// 8단계: 메모 한 건 경로만 허용합니다. 전체 목록과 그 밖의 구역(공지·강사 자료)은 기본 거부입니다.
// 한 건의 주인 비교는 최종 자료 API(api/notes/[id])가 합니다.
const ZONES = Object.freeze({
  'GET /notes/:id': ['GET'],
  'PUT /notes/:id': ['PUT'],
  'DELETE /notes/:id': ['DELETE'],
});
function zoneAllowed(request) {
  const allowed = ZONES[request.route];
  return request.service === 'notes' && Array.isArray(allowed) && allowed.includes(request.method);
}

export async function decide(request) {
  if (request?.deviceRegistered !== true) {
    return response(request, 'deny', 'device_not_registered', ['device_registered']);
  }
  if (!zoneAllowed(request)) {
    return response(request, 'deny', 'resource_not_allowed', ['resource_zone']);
  }
  const verified = request.stepUp?.verified === true;
  if (!verified && riskFactors(request).length >= 2) {
    return response(request, 'step_up', 'step_up_required', ['step_up_required']);
  }
  return response(request, 'allow', 'approved', ['device_registered']);
}
