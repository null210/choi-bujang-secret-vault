// web-injection 경보 읽기(확인용). decide.mjs 가 불러오지 않습니다. 원본 경보는 고치지 않습니다.
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SECRET_LIKE = /(password|passwd|token|secret|apikey|api_key)=\S+/gi;

export async function readAlerts() {
  const fixture = JSON.parse(await readFile(join(ROOT, 'xdr', 'fixtures', 'web-injection.json'), 'utf8'));
  return fixture.alerts.map((a) => ({
    time: a.timestamp,
    srcip: a.data?.srcip ?? '',
    account: a.data?.srcuser ?? '',
    level: a.rule?.level,
    description: String(a.rule?.description ?? '').replace(SECRET_LIKE, '[가림]'),
  }));
}

if (process.argv[1] && process.argv[1].endsWith('read-alerts.mjs')) {
  const rows = await readAlerts();
  for (const r of rows) console.log([r.time, r.srcip, r.account, r.level, r.description].join(' | '));
  console.log('경보 ' + rows.length + '건, 뽑은 줄 ' + rows.length + '줄');
}
