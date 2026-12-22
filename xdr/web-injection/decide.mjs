// web-injection 판단 모듈. 다른 파일을 불러오지 않고, 파일을 읽거나 쓰지 않고, 혼자 계산합니다.
// 패턴은 patterns.json 과 같은 내용을 옮겨 적은 것입니다. 근거: MITRE ATT&CK T1190.
const PATTERNS = [
  {
    "name": "SQL 구문 주입 표기",
    "regex": "SQL 구문|데이터베이스 조회|SQL 표기|SQL 표식",
    "evidence": "MITRE ATT&CK T1190: 공개된 웹 앱 요청에 SQL 구문을 이어 붙이는 주입"
  },
  {
    "name": "스크립트 삽입 표기",
    "regex": "스크립트 삽입|스크립트 표식|스크립트 표기",
    "evidence": "MITRE ATT&CK T1190: 웹 요청에 스크립트를 끼워 넣는 주입"
  },
  {
    "name": "경로 이탈 표기",
    "regex": "경로를 여러 단계|경로 이탈",
    "evidence": "MITRE ATT&CK T1190: 상위 경로로 거슬러 올라가 파일에 접근하는 요청"
  },
  {
    "name": "명령 구분자 삽입",
    "regex": "명령 구분자",
    "evidence": "MITRE ATT&CK T1190: 요청 값에 명령 구분자를 이어 붙이는 주입"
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
    : (hit ? hit.name : 'T1190 관련 경보') + (action === 'block' ? ' · 명확한 공격' : ' · 애매한 시도');
  return { action, confidence, reason };
}
