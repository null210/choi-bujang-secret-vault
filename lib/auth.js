import config from '../aleph.config.json' with { type: 'json' };
import { createClient } from '@supabase/supabase-js';
import { createLoginVerifier } from '../src/verify-login.mjs';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;
let verifier;
let db;

export function isUuid(value) { return typeof value === 'string' && UUID.test(value); }

// 서버 전용 키는 환경변수에서만 읽습니다.
export function database() {
  db ??= createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } });
  return db;
}

export function send(response, status, body) {
  response.setHeader('Cache-Control', 'no-store');
  response.status(status).json(body);
}

// 로그인 토큰을 서버가 직접 검사합니다. 브라우저가 보낸 userId·role은 믿지 않습니다.
export async function requireLogin(request, response) {
  try {
    verifier ??= createLoginVerifier({ config, supabaseSecretKey: process.env.SUPABASE_SECRET_KEY });
    const login = await verifier(request.headers.authorization);
    if (login) return login;
  } catch {
    send(response, 401, { error: 'LOGIN_REQUIRED' });
    return null;
  }
  send(response, 401, { error: 'LOGIN_REQUIRED' });
  return null;
}

export function cleanMemo(input, { partial = false } = {}) {
  const title = input?.title;
  const body = input?.body ?? '';
  if (typeof title !== 'string' || !title.trim() || title.length > 200
      || typeof body !== 'string' || body.length > 5000) return null;
  return { title: title.trim(), body };
}

export const publicMemo = (row) => ({ id: row.id, title: row.title, body: row.body });
