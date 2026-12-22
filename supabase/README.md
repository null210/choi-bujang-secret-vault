# Supabase 스키마 적용 순서

새 Supabase 프로젝트로 옮길 때 자료실(1~12단계)에 필요한 테이블과 접근 정책을 만드는 순서입니다.

1. Supabase 대시보드에서 새 프로젝트를 만듭니다.
2. SQL Editor에서 `supabase/migrations/001_vault_schema.sql` 내용을 붙여 넣고 읽은 뒤 실행합니다(`if not exists`와 `drop policy if exists`를 써서 다시 실행해도 같은 상태가 됩니다).
3. Table Editor에서 네 테이블(`vault_notes`, `vault_memos`, `vault_memo_backups`, `vault_audit`) 모두 RLS 가 켜져 있는지 확인합니다.
4. Authentication 에서 이메일·비밀번호 로그인을 켭니다(3단계 로그인).
5. 프로젝트 URL 과 공개용 키, 서버 전용 키를 Vercel 환경변수 `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`에 넣습니다. 서버 전용 키는 저장소·화면·로그에 쓰지 않습니다.
6. `aleph.config.json`의 `identityProvider`(`issuer`, `jwksUrl`)와 `originalApiUrl`을 새 프로젝트 주소로 바꿉니다.

확인(미실행): 로그인 없는 `GET /api/notes`는 401, 공개 키로 `/rest/v1/vault_memos` 직접 조회는 거부되어야 합니다.

이 SQL 은 서버 코드가 쓰는 열을 읽고 정리한 것이며, 이 저장소의 기존 Supabase 프로젝트에서 실제로 쓰는 정의와 열 타입이 완전히 같은지는 대조하지 않았습니다. 실제 프로젝트에서 `vault_notes` 열이 다르면 이 파일을 기준으로 맞추지 말고 먼저 대조하세요.
