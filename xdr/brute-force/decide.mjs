// brute-force 판단 모듈. 다른 파일을 불러오지 않고, 파일을 읽거나 쓰지 않고, 혼자 계산합니다.
// 패턴은 patterns.json 과 같은 내용을 옮겨 적은 것입니다. 근거: MITRE ATT&CK T1110.
const PATTERNS = [
  {
    "name": "같은 주소 로그인 실패 연속",
    "regex": "로그인 실패|실패 \\d+건|실패가 \\d+건",
    "evidence": "MITRE ATT&CK T1110: 짧은 시간 같은 주소에서 로그인 실패가 연속으로 쌓이는 무차별 대입"
  },
  {
    "name": "여러 계정에 같은 비밀번호 대입",
    "regex": "계정 \\d+개|여러 계정|계정 이름을 바꿔|다른 계정",
    "evidence": "MITRE ATT&CK T1110.003: 여러 계정에 같은 비밀번호를 넣는 패스워드 스프레이"
  },
  {
    "name": "비밀번호를 바꿔 가며 반복 대입",
    "regex": "한 글자씩 바꿔|같은 간격",
    "evidence": "MITRE ATT&CK T1110.001: 비밀번호를 바꿔 가며 추측하는 대입"
  }
];

const BLOCK_AT = 0.85;
const ALERT_AT = 0.5;

function clamp(value) {
  return Math.min(1, Math.max(0, Math.round(value * 100) / 100));
}

// 확신도: Wazuh 규칙 수준과 ATT&CK 표기, 패턴 일치를 합쳐 0~1 로 매깁니다.
function score(alert) {
  const rule = alert && alert.rule && typeof alert.rule === 'object' ? alert.rule : {};
  const level = Number(rule.level);
  const text = typeof rule.description === 'string' ? rule.description : '';
  const mitre = Array.isArray(rule.mitre) ? rule.mitre : [];
  const hit = PATTERNS.find((p) => new RegExp(p.regex).test(text));
  if (!Number.isFinite(level) || level < 5) return { confidence: 0.1, hit: null };
  if (level >= 10) {
    // 수준이 높아도 근거 표기와 패턴이 모두 없으면 차단하지 않습니다.
    if (!mitre.length && !hit) return { confidence: 0.6, hit };
    return { confidence: 0.85 + (hit ? 0.05 : 0) + Math.min(0.05, (level - 10) * 0.02), hit };
  }
  if (!mitre.length) return { confidence: 0.3, hit };
  // 5~9 수준: 한 건짜리 애매한 시도는 알림으로만 남깁니다.
  return { confidence: Math.min(0.7, 0.5 + (level - 5) * 0.03 + (hit ? 0.02 : 0)), hit };
}

export function decide(alert) {
  const { confidence: raw, hit } = score(alert);
  const confidence = clamp(raw);
  const action = confidence >= BLOCK_AT ? 'block' : confidence >= ALERT_AT ? 'alert' : 'record';
  const reason = action === 'record'
    ? '공격 패턴에 뚜렷하게 맞지 않아 기록만 합니다'
    : (hit ? hit.name : 'T1110 관련 경보') + (action === 'block' ? ' · 명확한 공격' : ' · 애매한 시도');
  return { action, confidence, reason };
}
