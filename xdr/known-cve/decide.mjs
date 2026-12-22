// known-cve 판단 모듈. 다른 파일을 불러오지 않고, 파일을 읽거나 쓰지 않고, 혼자 계산합니다.
// 패턴은 patterns.json 과 같은 내용을 옮겨 적은 것입니다. 근거: MITRE ATT&CK T1190.
const PATTERNS = [
  {
    "name": "CVE-2021-44228 원격 조회 구문",
    "regex": "CVE-2021-44228 형태|원격 조회 구문|조회 구문이 머리글|조회 구문이 그대로",
    "evidence": "MITRE ATT&CK T1190: 공개된 취약점(CVE-2021-44228)을 노린 요청 형태"
  },
  {
    "name": "알려진 취약점 점검 흔적",
    "regex": "취약점 점검 흔적|같은 CVE|여러 머리글",
    "evidence": "MITRE ATT&CK T1190: 알려진 취약점 점검을 반복하는 요청"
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
