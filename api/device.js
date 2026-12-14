import { requireLogin, send } from '../lib/auth.js';

// 기기 승인 확인: 서버가 로그인 토큰을 직접 검증한 뒤에만 승인으로 답합니다.
// 승인 버튼이나 앱 설치 표시는 권한을 주지 않습니다. 자료는 /api/notes가 따로 로그인·소유자를 확인합니다.
export default async function handler(request, response) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return send(response, 405, { error: 'METHOD_NOT_ALLOWED' });
  }
  const login = await requireLogin(request, response);
  if (!login) return undefined;
  return send(response, 200, { approved: true });
}
