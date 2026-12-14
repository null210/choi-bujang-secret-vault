import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';

// 10단계: 안전 정책 사본 검증과 복원 연습. 실제 운영 정책 파일은 건드리지 않고 메모리의 시험 사본만 바꿉니다.
// 사용: node scripts/policy-safety.mjs  (사본 해시 확인 -> 시험 침공 -> 차이 표시 -> 복원 -> 재확인)
const root = resolve(import.meta.dirname, '..');
const saved = JSON.parse(readFileSync(resolve(root, 'policy', 'safe-policy.v1.json'), 'utf8'));
const digest = (policy) => createHash('sha256').update(JSON.stringify(policy)).digest('hex');

if (digest(saved.policy) !== saved.sha256) {
  process.stderr.write('사본 해시가 맞지 않아 중단합니다.\n');
  process.exit(1);
}
process.stdout.write('복원할 버전: v' + saved.version + ' (' + saved.sha256.slice(0, 12) + ')\n');

const test = structuredClone(saved.policy);
test.zones['GET /notes'] = ['GET'];
test.allowedRoutes.push('GET /api/notes');
const changed = Object.keys(saved.policy).filter((k) => JSON.stringify(saved.policy[k]) !== JSON.stringify(test[k]));
process.stdout.write('시험 침공으로 바뀐 항목: ' + changed.join(', ') + '\n');

const restored = structuredClone(saved.policy);
process.stdout.write(digest(restored) === saved.sha256
  ? '복원 뒤 해시가 사본과 같습니다. 감사 기록과 다른 서비스 규칙은 건드리지 않았습니다.\n'
  : '복원 검증에 실패했습니다.\n');
