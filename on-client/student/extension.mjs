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
    // 연결되지 않은 조치가 넘어온 경우에만 요청을 보내지 않는 비활성 안내 버튼을 둡니다.
    const actions = Array.isArray(item.supportedActions) ? item.supportedActions : [];
    for (const action of actions) {
      const name = typeof action === 'string' ? action : String(action?.id ?? action?.action ?? action?.name ?? '');
      if (!name) continue;
      const button = node('button', name + ' 미지원');
      button.type = 'button';
      button.disabled = true;
      button.setAttribute('aria-label', name + ' 미지원');
      box.append(button, node('p', '아직 지원하지 않는 조치입니다. 조치 실행 연결은 준비 중이며 어떤 요청도 보내지 않습니다.', 'events-action-note'));
    }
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

const RETRY_NOTE = '다시 시도는 위쪽 다시 불러오기 버튼을 직접 누르세요';

function failure(what, part) {
  const message = part?.error?.message ?? '확인 불가';
  const code = String(part?.error?.code ?? '');
  const timeout = /timeout|timed.?out|abort/i.test(code + ' ' + message) || /시간 초과/.test(message);
  return node('p', what + '을(를) 불러오지 못했습니다' + (timeout ? '(시간 초과)' : '') + ': ' + message + '. ' + RETRY_NOTE, 'status-error');
}

// 기기·세션·알림·진단 정보를 보여 줍니다. 자동으로 다시 요청하지 않고, 새 입력이 오면 이전 안내를 모두 지웁니다.
function renderStatus(input) {
  const { devices, sessions, notifications, diagnostics, mode } = input ?? {};
  const root = node('section', undefined, 'student-status-view');
  root.setAttribute('aria-label', '기기·세션·알림·진단 상태');
  if (MODE_LABEL[mode]) root.append(node('p', MODE_LABEL[mode], 'status-mode'));

  const dev = node('section', undefined, 'status-devices');
  dev.append(node('h3', '등록된 기기'));
  if (!devices || devices.status === 'loading') dev.append(node('p', '기기 정보를 불러오는 중'));
  else if (devices.status === 'error') dev.append(failure('기기 목록', devices));
  else if (devices.status !== 'ok' || !Array.isArray(devices.data)) dev.append(node('p', '확인 불가: 기기 목록 형식을 확인할 수 없습니다'));
  else if (!devices.data.length) dev.append(node('p', '등록된 기기가 없습니다'));
  else {
    const ul = node('ul');
    for (const d of devices.data) ul.append(node('li', String(d?.label ?? '확인 불가') + ' · ' + describe(DEVICE_LABEL, d?.status)));
    dev.append(ul);
  }

  const ses = node('section', undefined, 'status-sessions');
  ses.append(node('h3', '현재 연결(세션)'));
  ses.append(node('p', '세션은 지금 검증된 연결 하나만 표시합니다. 지난 세션 목록이 아닙니다.', 'status-note'));
  if (!sessions || sessions.status === 'loading') ses.append(node('p', '세션 정보를 불러오는 중'));
  else if (sessions.status === 'error') ses.append(failure('세션', sessions));
  else if (sessions.status !== 'ok' || !Array.isArray(sessions.data)) ses.append(node('p', '확인 불가: 세션 형식을 확인할 수 없습니다'));
  else if (!sessions.data.length) ses.append(node('p', '현재 연결 없음'));
  else {
    const ul = node('ul');
    for (const x of sessions.data) ul.append(node('li', String(x?.id ?? '확인 불가') + ' · ' + describe(SESSION_LABEL, x?.status)));
    ses.append(ul);
  }

  const note = node('section', undefined, 'status-notifications');
  note.append(node('h3', '알림'));
  if (!Array.isArray(notifications)) note.append(node('p', '확인 불가: 알림 형식을 확인할 수 없습니다'));
  else if (!notifications.length) note.append(node('p', '주의할 알림이 없습니다'));
  else {
    const ul = node('ul');
    for (const n of notifications) ul.append(node('li', '자료(resource): ' + String(n?.resource ?? '확인 불가') + ' · 코드(code): ' + String(n?.code ?? '확인 불가') + ' · ' + String(n?.message ?? '')));
    note.append(ul);
  }

  const diag = node('section', undefined, 'status-diagnostics');
  diag.append(node('h3', '진단 정보'));
  let help = '';
  if (!diagnostics || diagnostics.status === 'loading') diag.append(node('p', '진단 정보를 불러오는 중'));
  else if (diagnostics.status === 'error') diag.append(failure('진단 정보', diagnostics));
  else if (diagnostics.status !== 'ok' || !diagnostics.data) diag.append(node('p', '확인 불가: 진단 정보 형식을 확인할 수 없습니다'));
  else {
    const g = diagnostics.data;
    const pairs = [['requestId', g.requestId], ['component', g.component], ['version', g.version], ['checkedAt', g.checkedAt], ['engine.mode', g.engine?.mode], ['engine.code', g.engine?.code]];
    const dl = node('dl');
    for (const [k, v] of pairs) row(dl, k, v === undefined || v === null ? '확인 불가' : String(v));
    diag.append(dl);
    help = pairs.map(([k, v]) => k + ': ' + (v === undefined || v === null ? '확인 불가' : String(v))).join('\n');
  }

  const copy = node('button', '도움정보 복사');
  copy.type = 'button';
  copy.setAttribute('aria-label', '도움정보 복사');
  const copied = node('p', '이 정보는 도움을 요청할 때 쓰도록 복사하는 것입니다. 열쇠나 비밀 값은 들어 있지 않습니다. 버튼을 누를 때만 복사합니다.', 'status-copy-note');
  copy.addEventListener('click', async () => {
    try {
      if (!help) throw new Error('empty');
      await navigator.clipboard.writeText(help);
      copied.textContent = '도움정보를 복사했습니다.';
    } catch {
      copied.textContent = '복사하지 못했습니다. 진단 정보가 없거나 복사 권한이 없습니다.';
    }
  });
  root.append(dev, ses, note, diag, copy, copied);
  return root;
}

const AI_CAUSES = [
  [/CANCEL/i, '취소됨', '점검이 취소되었습니다. 이전 결과는 현재 결과가 아닙니다. 필요하면 직접 다시 점검하세요.'],
  [/MODEL_LIST_EMPTY|NO_MODEL|MODEL_NOT|MODEL_UNAVAILABLE|MODEL_FORBIDDEN/i, '쓸 수 있는 모델 없음', '담당자에게 모델 허용 설정 확인을 요청하세요.'],
  [/RATE|429|TOO_MANY|TIMEOUT|TIMED_OUT|NETWORK|UNAVAILABLE|FETCH|ECONN/i, '요청 제한·시간 초과·네트워크', '잠시 뒤 사용자가 직접 다시 점검하세요.'],
  [/HOURS|WINDOW|SCHEDULE|OUTSIDE|SESSION_TIME|CLASS_TIME/i, '이용 시간 아님', '수업 이용 시간을 확인하세요.'],
  [/QUOTA|USAGE|BUDGET|CAP|LIMIT_EXCEEDED|CLASS_LIMIT|LIMIT/i, '반 사용량·이용 한도', '담당자에게 사용량과 이용 한도를 확인해 달라고 요청하세요.'],
  [/FORBIDDEN|403|ACCESS|DENIED|RESTRICT/i, '접근 제한', '계정 연결을 다시 확인하고 담당자에게 접근 권한을 확인해 달라고 요청하세요.'],
  [/AUTH|LOGIN|401|REJECTED|EXPIRED|CREDENTIAL|TOKEN/i, '인증 실패', '계정 연결을 다시 확인하고, 계속되면 담당자에게 확인을 요청하세요.'],
  [/PENDING|PROVISION|UNKNOWN|UNVERIFIED|NOT_CONFIGURED|DISABLED|CONTEXT|TRANSPORT/i, '권한 준비 중 또는 확인 불가', '운영자가 계정·앱 권한을 준비하는 중일 수 있으며 학생 잘못이 아닙니다. 담당자에게 계정 연결과 앱 권한 확인을 요청하세요.'],
];

// AI 연결 점검 결과를 보여 줍니다. 연결 점검과 사건 설명 실행은 구분하고, 새 입력마다 이전 결과를 모두 지웁니다.
function renderAiConnection(input) {
  const { status, mode, data, error, checkedAt } = input ?? {};
  const root = node('section', undefined, 'student-ai-connection-view');
  root.setAttribute('aria-label', 'AI 연결 점검');
  if (MODE_LABEL[mode]) root.append(node('p', MODE_LABEL[mode], 'ai-mode'));
  if (status === 'idle' || status === undefined) {
    root.append(node('p', 'AI 연결 점검 전', 'ai-idle'));
    root.append(node('p', '점검은 사용자가 점검 버튼을 직접 눌러야 시작합니다. 자동으로 다시 점검하지 않습니다.', 'ai-note'));
    return root;
  }
  if (status === 'loading') {
    root.append(node('p', 'AI 연결 점검 중', 'ai-loading'));
    root.append(node('p', '점검 중에는 취소할 수 있습니다. 취소하면 늦게 도착한 응답은 현재 결과로 보이지 않습니다.', 'ai-note'));
    return root;
  }
  if (status === 'error') {
    const code = String(error?.code ?? 'UNKNOWN');
    const message = String(error?.message ?? '확인 불가');
    const hit = AI_CAUSES.find(([re]) => re.test(code)) ?? AI_CAUSES.find(([re]) => re.test(message));
    root.append(node('p', 'AI 연결 점검 실패 · 코드: ' + code + ' · ' + message, 'ai-error'));
    root.append(node('p', '원인 분류: ' + (hit ? hit[1] : '확인 불가'), 'ai-cause'));
    root.append(node('p', hit ? hit[2] : '원인을 확인할 수 없습니다. 담당자에게 위 코드를 알려 확인을 요청하세요.', 'ai-guide'));
    root.append(node('p', '다시 점검은 사용자가 점검 버튼을 직접 눌러야 합니다. 이 실패는 연결 완료가 아닙니다.', 'ai-note'));
    return root;
  }
  if (status !== 'ok' || !data) {
    root.append(node('p', '확인 불가: AI 연결 점검 결과를 확인할 수 없습니다.', 'ai-unknown'));
    return root;
  }
  const verified = data.audienceAuthorization === 'verified';
  const test = data.audienceAuthorization === 'test';
  const list = node('dl', undefined, 'ai-list');
  row(list, '점검 종류', verified ? '앱 권한 확인 후 점검(verified)' : test ? '시험 연결 점검(test)' : '확인 불가(' + String(data.audienceAuthorization ?? 'unknown') + ')');
  row(list, '모델 수', String(data.modelCount ?? '확인 불가'));
  row(list, '점검 시각', String(checkedAt ?? '확인 불가'));
  root.append(list);
  root.append(node('p', '연결만 점검했고 사건 설명은 아직 실행하지 않았습니다. 모델 목록 응답은 사건 설명이 아닙니다.', 'ai-explanation-note'));
  return root;
}

// 사건 설명 기초 표시. 성공일 때만 data-student-explanation-event 를 붙입니다.
function renderExplanation(input) {
  const { event, explanation } = input ?? {};
  const root = node('section', undefined, 'student-explanation-view');
  root.setAttribute('aria-label', '사건 설명');
  const status = explanation?.status;
  if (status === 'ok' && event && typeof event.id === 'string' && explanation.data) {
    root.setAttribute('data-student-explanation-event', event.id);
    root.append(node('p', '사건 ID: ' + event.id, 'explanation-id'));
    root.append(node('p', String(explanation.data.summary ?? '요약 없음'), 'explanation-summary'));
    return root;
  }
  if (status === 'loading') { root.append(node('p', '사건 설명을 만드는 중', 'explanation-loading')); return root; }
  if (status === 'error') {
    root.append(node('p', '사건 설명 실패 · 코드: ' + String(explanation.error?.code ?? '확인 불가') + ' · ' + String(explanation.error?.message ?? '확인 불가'), 'explanation-error'));
    root.append(node('p', '사건 기록은 그대로 보존되어 있고 바뀌지 않았습니다.', 'explanation-note'));
    return root;
  }
  root.append(node('p', '사건 설명 전: 사건을 선택하고 설명을 직접 요청하세요.', 'explanation-idle'));
  return root;
}

export function createStudentView() {
  return {
    renderIdentity,
    renderDecision,
    renderEvents,
    renderStatus,
    renderVulnerabilities() { return '학생 구현 대기: 정확한 설치 버전·OSV 출처·조회 시각·부분 결과·조회 실패를 구분하세요.'; },
    renderAiConnection,
    renderExplanation,
    renderAction() { return '학생 구현 대기: 현재 사건·조치·실제 대상·사람 확인·ACK와 원천 효과·unknown을 구분하세요.'; },
  };
}

