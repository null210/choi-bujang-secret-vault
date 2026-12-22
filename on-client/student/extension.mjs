// 이 파일은 학생이 같은 프로젝트에서 이어서 구현합니다.
// 제공 UI를 받은 것만으로 단계 완료를 인정하지 않습니다.
const DEVICE_LABEL = { compliant: '보안 기준 충족', noncompliant: '보안 기준 미충족', unknown: '확인 불가' };
const SESSION_LABEL = { active: '활성', expired: '만료', revoked: '철회됨', unknown: '확인 불가' };
const MODE_LABEL = { demo: '예제 자료', disconnected: '연결 없음', unknown: '확인 불가' };

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function row(list, name, value, warn) {
  list.append(node('dt', name), node('dd', value, warn ? 'identity-warn' : undefined));
}

// 사용자·기기·세션을 상태에 맞게 보여 줍니다. 새 입력마다 DOM을 새로 만들어 이전 값이 남지 않습니다.
function renderIdentity(input) {
  const { me, devices, sessions } = input ?? {};
  const root = node('section', undefined, 'student-identity-view');
  root.setAttribute('aria-label', '로그인 사용자·기기·세션');
  const modes = new Set();
  for (const part of [me, devices, sessions]) {
    const mode = part?.mode;
    if (MODE_LABEL[mode]) modes.add(MODE_LABEL[mode]);
  }
  if (modes.size) root.append(node('p', [...modes].join(' · '), 'identity-mode'));

  const failed = [me, devices, sessions].find((part) => part?.status === 'error');
  if (failed) {
    const message = failed.error?.message ?? '확인 불가';
    root.append(node('p', '연결 실패: ' + message, 'identity-error'));
    return root;
  }
  if (!me || me.status === 'loading' || !devices || devices.status === 'loading' || !sessions || sessions.status === 'loading') {
    root.append(node('p', '불러오는 중', 'identity-loading'));
    return root;
  }
  const data = me.data;
  if (me.status !== 'ok' || !data) {
    root.append(node('p', '확인 불가', 'identity-unknown'));
    return root;
  }
  const list = node('dl', undefined, 'identity-list');
  const deviceStatus = DEVICE_LABEL[data.device?.status] ?? DEVICE_LABEL.unknown;
  const sessionStatus = SESSION_LABEL[data.session?.status] ?? SESSION_LABEL.unknown;
  row(list, '사용자', String(data.user?.label ?? '확인 불가'));
  row(list, '기기', String(data.device?.label ?? '확인 불가') + ' — ' + deviceStatus, data.device?.status !== 'compliant');
  row(list, '세션', sessionStatus, data.session?.status !== 'active');
  root.append(list);
  return root;
}
const DECISION_LABEL = { allow: '허용', deny: '거부', challenge: '추가 확인 필요', unknown: '확인 불가' };

// 업무 앱 접근 판정을 보여 줍니다. 요청 실패는 거부 판정과 구분하고, 모르는 값은 허용으로 보이지 않게 확인 불가로 처리합니다.
function renderDecision(input) {
  const { status, mode, data, error, appId } = input ?? {};
  const root = node('section', undefined, 'student-decision-view');
  root.setAttribute('aria-label', '업무 앱 접근 판정');
  if (MODE_LABEL[mode]) root.append(node('p', MODE_LABEL[mode], 'decision-mode'));

  if (status === 'idle') {
    root.append(node('p', '앱을 골라 접속을 요청하세요', 'decision-idle'));
    return root;
  }
  if (status === 'loading') {
    root.append(node('p', '판정 확인 중', 'decision-loading'));
    return root;
  }
  if (status === 'error') {
    const message = error?.message ?? '확인 불가';
    root.append(node('p', '요청 실패: ' + message, 'decision-error'));
    root.append(node('p', '접근 거부 판정이 아니라 요청 자체가 실패한 것입니다. 판정은 확인되지 않았습니다.', 'decision-error-note'));
    return root;
  }
  if (status !== 'ok' || !data) {
    root.append(node('p', '확인 불가(unknown): 판정을 확인할 수 없습니다. 허용되지 않음', 'decision-unknown'));
    return root;
  }
  const raw = typeof data.decision === 'string' ? data.decision : 'unknown';
  const known = Object.prototype.hasOwnProperty.call(DECISION_LABEL, raw) && raw !== 'unknown';
  const code = known ? raw : 'unknown';
  const list = node('dl', undefined, 'decision-list');
  row(list, '앱', String(data.appId ?? appId ?? '확인 불가'));
  row(list, '판정', DECISION_LABEL[code] + '(' + code + ')', code !== 'allow');
  if (code === 'challenge') row(list, '안내', '추가 인증 또는 확인이 필요합니다. 이 앱이 확인 절차를 대신 수행하지 않습니다.');
  if (code === 'unknown') row(list, '안내', '판정을 확인할 수 없습니다. 허용되지 않음');
  row(list, '이유', String(data.reason ?? '확인 불가'));
  row(list, '판정 시각', String(data.checkedAt ?? '확인 불가'));
  root.append(list);
  return root;
}

export function createStudentView() {
  return {
    renderIdentity,
    renderDecision,
    renderEvents() { return '학생 구현 대기: 본인 접속·XDR 기록을 연결하세요.'; },
    renderStatus() { return '학생 구현 대기: 기기·세션·알림과 연결 점검 상태를 구분하세요.'; },
    renderVulnerabilities() { return '학생 구현 대기: 정확한 설치 버전·OSV 출처·조회 시각·부분 결과·조회 실패를 구분하세요.'; },
    renderAiConnection() { return '학생 구현 대기: 모델 응답 점검과 실제 사건 설명을 구분하고 AI 오류·취소·수동 복구를 안내하세요.'; },
    renderExplanation() { return '학생 구현 대기: 선택한 사건의 근거·규칙·현재 상태와 AI 설명을 연결하세요. 제안은 자동 실행하지 않습니다.'; },
    renderAction() { return '학생 구현 대기: 현재 사건·조치·실제 대상·사람 확인·ACK와 원천 효과·unknown을 구분하세요.'; },
  };
}

