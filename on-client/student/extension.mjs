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

const KIND_LABEL = { access: '접속', xdr: 'XDR 경보' };
const ACCESS_LABEL = { allowed: '허용됨', denied: '거부됨', unknown: '확인 불가' };

function describe(map, value) {
  const key = typeof value === 'string' && Object.prototype.hasOwnProperty.call(map, value) ? value : 'unknown';
  return map[key] + '(' + (typeof value === 'string' && value ? value : 'unknown') + ')';
}

function valid(item) {
  return item && typeof item === 'object' && typeof item.id === 'string' && item.state && typeof item.state === 'object';
}

function field(label, id, options, onChange) {
  const wrap = node('label', undefined, 'events-filter');
  wrap.append(node('span', label));
  const select = document.createElement('select');
  select.setAttribute('aria-label', label);
  select.append(Object.assign(node('option', '전체(all)'), { value: 'all' }));
  for (const value of options) select.append(Object.assign(node('option', value), { value }));
  select.addEventListener('change', onChange);
  wrap.append(select);
  return { wrap, select };
}

// 접속 기록과 XDR 경보 목록. 받은 배열 안에서만 걸러 보여 주고, 새 입력마다 목록과 상세를 모두 새로 만듭니다.
function renderEvents(input) {
  const { status, mode, data, error } = input ?? {};
  const root = node('section', undefined, 'student-events-view');
  root.setAttribute('aria-label', '접속 기록과 XDR 경보');
  if (MODE_LABEL[mode]) root.append(node('p', MODE_LABEL[mode], 'events-mode'));
  if (status === 'loading') { root.append(node('p', '기록을 불러오는 중', 'events-loading')); return root; }
  if (status === 'error') {
    root.append(node('p', '기록을 불러오지 못했습니다: ' + (error?.message ?? '확인 불가'), 'events-error'));
    return root;
  }
  if (status !== 'ok' || !Array.isArray(data) || !data.every(valid)) {
    root.append(node('p', '확인 불가: 기록 형식을 확인할 수 없어 목록을 표시하지 않습니다.', 'events-unknown'));
    return root;
  }
  if (data.length === 0) { root.append(node('p', '표시할 기록이 없습니다', 'events-empty')); return root; }

  const items = data.slice().sort((a, b) => (Date.parse(b.at) || 0) - (Date.parse(a.at) || 0) || String(b.at).localeCompare(String(a.at)));
  const uniq = (pick) => [...new Set(items.map(pick).filter((v) => typeof v === 'string' && v))];
  const filters = { kind: 'all', app: 'all', access: 'all' };
  let selected = null;
  const list = node('ul', undefined, 'events-list');
  const count = node('p', undefined, 'events-count');
  const detail = node('div', undefined, 'events-detail-area');

  function drawDetail(item) {
    detail.replaceChildren();
    if (!item) return;
    const box = node('section', undefined, 'events-detail');
    box.setAttribute('data-student-event-detail', item.id);
    box.append(node('h3', '기록 상세: ' + item.id));
    const dl = node('dl');
    row(dl, '사건 ID', item.id);
    row(dl, '앱', item.appId ? String(item.appId) : '앱을 확인할 수 없음(appId 없음)');
    row(dl, '근거(evidence)', (item.evidence ?? []).map((e) => e.id + ': ' + e.text).join(' / ') || '없음');
    row(dl, '규칙(rules)', (item.rules ?? []).map((r) => r.id + ': ' + r.text).join(' / ') || '없음');
    row(dl, '접근 상태(access)', describe(ACCESS_LABEL, item.state.access), item.state.access !== 'allowed');
    row(dl, '세션 상태(session)', describe(SESSION_LABEL, item.state.session), item.state.session !== 'active');
    row(dl, '기기 상태(device)', describe(DEVICE_LABEL, item.state.device), item.state.device !== 'compliant');
    box.append(dl);
    detail.append(box);
  }

  function draw() {
    list.replaceChildren();
    const shown = items.filter((i) => (filters.kind === 'all' || i.kind === filters.kind)
      && (filters.app === 'all' || i.appId === filters.app)
      && (filters.access === 'all' || i.state.access === filters.access));
    count.textContent = '표시 ' + shown.length + '건 / 전체 ' + items.length + '건';
    if (!shown.length) list.append(node('li', '조건에 맞는 기록이 없습니다', 'events-none'));
    for (const item of shown) {
      const li = node('li', undefined, 'events-row');
      li.setAttribute('data-student-event-id', item.id);
      li.append(node('span', item.id + ' · ' + item.at + ' · ' + (KIND_LABEL[item.kind] ?? '확인 불가') + '(' + item.kind + ') · '
        + (item.appId ? item.appId : '앱을 확인할 수 없음') + ' · ' + item.summary + ' '));
      const button = node('button', item.id + ' 상세');
      button.type = 'button';
      button.setAttribute('aria-label', item.id + ' 상세');
      button.addEventListener('click', () => { selected = item; drawDetail(selected); });
      li.append(button);
      list.append(li);
    }
    if (selected && !shown.includes(selected)) { selected = null; drawDetail(null); }
  }

  const bar = node('div', undefined, 'events-filters');
  const kindF = field('기록 종류', 'kind', uniq((i) => i.kind), () => { filters.kind = kindF.select.value; draw(); });
  const appF = field('업무 앱', 'app', uniq((i) => i.appId), () => { filters.app = appF.select.value; draw(); });
  const accF = field('접속 상태', 'access', uniq((i) => i.state.access), () => { filters.access = accF.select.value; draw(); });
  bar.append(kindF.wrap, appF.wrap, accF.wrap);
  root.append(bar, count, list, detail);
  draw();
  return root;
}

export function createStudentView() {
  return {
    renderIdentity,
    renderDecision,
    renderEvents,
    renderStatus() { return '학생 구현 대기: 기기·세션·알림과 연결 점검 상태를 구분하세요.'; },
    renderVulnerabilities() { return '학생 구현 대기: 정확한 설치 버전·OSV 출처·조회 시각·부분 결과·조회 실패를 구분하세요.'; },
    renderAiConnection() { return '학생 구현 대기: 모델 응답 점검과 실제 사건 설명을 구분하고 AI 오류·취소·수동 복구를 안내하세요.'; },
    renderExplanation() { return '학생 구현 대기: 선택한 사건의 근거·규칙·현재 상태와 AI 설명을 연결하세요. 제안은 자동 실행하지 않습니다.'; },
    renderAction() { return '학생 구현 대기: 현재 사건·조치·실제 대상·사람 확인·ACK와 원천 효과·unknown을 구분하세요.'; },
  };
}

