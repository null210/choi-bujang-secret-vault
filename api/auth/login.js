import { createClient } from '@supabase/supabase-js';

// 5단계 가점: 브라우저는 Supabase 공개 키를 갖지 않습니다. 로그인은 이 서버 함수가 대신 합니다.
export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  }
  const { email, password } = request.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string'
      || email.length > 254 || password.length < 8 || password.length > 200) {
    return response.status(400).json({ error: 'INVALID_INPUT' });
  }
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return response.status(500).json({ error: 'SERVER_NOT_CONFIGURED' });
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const result = await client.auth.signInWithPassword({ email, password });
  if (result.error) {
    return response.status(401).json({ error: 'LOGIN_FAILED', message: result.error.message });
  }
  const session = result.data.session;
  if (!session) return response.status(200).json({ needsConfirm: true });
  return response.status(200).json({ access_token: session.access_token,
    expires_at: session.expires_at, email: result.data.user?.email ?? email });
}
