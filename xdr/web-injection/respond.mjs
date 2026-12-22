// web-injection 알림과 차단 연결. decide.mjs 의 결과 가운데 차단 후보만 거부 규칙으로 남깁니다.
import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { decide } from './decide.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const TTL_MS = 60 * 60 * 1000;
// 수업용 관리 계정과 내부 서비스 계정은 규칙을 만들지 않습니다.
const NEVER_BLOCK_USERS = new Set(['admin01', 'svc-lab']);

export async function respond(alerts, now = Date.now()) {
  const rules = [];
  const lines = [];
  for (const alert of alerts) {
    const out = decide(alert);
    if (out.action === 'record') continue;
    lines.push(JSON.stringify({ at: new Date(now).toISOString(), module: 'web-injection', alertId: alert.id, action: out.action, confidence: out.confidence, reason: out.reason }));
    const ip = alert?.data?.srcip;
    if (out.action === 'block' && typeof ip === 'string' && !NEVER_BLOCK_USERS.has(alert?.data?.srcuser)) {
      rules.push({ effect: 'deny', srcip: ip, module: 'web-injection', alertId: alert.id, expiresAt: new Date(now + TTL_MS).toISOString() });
    }
  }
  await mkdir(join(ROOT, 'xdr'), { recursive: true });
  if (lines.length) await appendFile(join(ROOT, 'xdr', 'alerts.log'), lines.join('\n') + '\n', 'utf8');
  const file = join(ROOT, 'xdr', 'web-injection', 'deny-rules.json');
  await writeFile(file, JSON.stringify({ schema: 'aleph.xdr.deny.v1', rules }, null, 2) + '\n', 'utf8');
  return rules;
}

if (process.argv[1] && process.argv[1].endsWith('respond.mjs')) {
  const fixture = JSON.parse(await readFile(join(ROOT, 'xdr', 'fixtures', 'web-injection.json'), 'utf8'));
  const rules = await respond(fixture.alerts);
  console.log('차단 규칙 ' + rules.length + '건');
}
