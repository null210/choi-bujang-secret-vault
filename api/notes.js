import { createClient } from '@supabase/supabase-js';

// 2단계: 가상 메모를 학습용 DB에서 서버가 읽어 줍니다.
// 아직 로그인 검사가 없어 이 주소는 누구나 부를 수 있습니다(3단계에서 막습니다).
export default async function handler(_request, response) {
  response.setHeader('Cache-Control', 'no-store');
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    response.status(500).json({ error: 'SERVER_NOT_CONFIGURED' });
    return;
  }
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await supabase
    .from('vault_notes').select('title, content').order('id');
  if (error) {
    response.status(502).json({ error: 'NOTES_UNAVAILABLE' });
    return;
  }
  response.status(200).json({ notes: data });
}
