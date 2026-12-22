-- 케셰브 프로젝트(1~12단계 자료실)용 Supabase 스키마 재현 SQL
-- 작성 방식: 서버 코드(api/, lib/)가 실제로 쓰는 테이블·열을 읽고 정리했습니다.
-- 상태: 새 Supabase 프로젝트에서 이 파일을 실행해 보지 않았습니다(미실행). 적용 전 SQL Editor에서 한 번 읽고 실행하세요.
-- 비밀 값은 이 파일에 없습니다.

create extension if not exists pgcrypto;

-- 2단계 가상 메모(읽기 전용 시작 자료)
create table if not exists public.vault_notes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  owner_id uuid,
  created_at timestamptz not null default now()
);

-- 3~4단계 사용자 메모. 서버가 검증한 사용자 ID 를 owner_id 로 저장합니다.
create table if not exists public.vault_memos (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null,
  title text not null,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists vault_memos_owner_idx on public.vault_memos (owner_id, created_at);

-- 10단계 메모 사본(변경 전 내용과 SHA-256). 서버 전용 키로만 읽고 씁니다.
create table if not exists public.vault_memo_backups (
  backup_id bigint generated always as identity primary key,
  memo_id uuid not null,
  owner_id uuid not null,
  title text,
  body text,
  content_sha256 text not null,
  created_at timestamptz not null default now()
);
create index if not exists vault_memo_backups_memo_idx on public.vault_memo_backups (memo_id, backup_id desc);

-- 10단계 감사 기록. 서버 전용 키로만 읽고 씁니다.
create table if not exists public.vault_audit (
  audit_id bigint generated always as identity primary key,
  action text not null,
  memo_id uuid,
  actor text,
  detail text,
  created_at timestamptz not null default now()
);

-- 모든 테이블에 RLS 를 켭니다. 아래에서 정책을 만들지 않은 테이블은 anon·authenticated 가 아무것도 못 합니다.
alter table public.vault_notes enable row level security;
alter table public.vault_memos enable row level security;
alter table public.vault_memo_backups enable row level security;
alter table public.vault_audit enable row level security;

-- 공개 키 역할(anon, authenticated)의 기본 권한을 모두 회수합니다.
revoke all on public.vault_notes from anon, authenticated;
revoke all on public.vault_memos from anon, authenticated;
revoke all on public.vault_memo_backups from anon, authenticated;
revoke all on public.vault_audit from anon, authenticated;

-- vault_memos: 로그인한 사용자는 본인(owner_id = auth.uid()) 행에만 SELECT·INSERT·UPDATE·DELETE 를 할 수 있습니다. anon 은 권한이 없습니다.
grant select, insert, update, delete on public.vault_memos to authenticated;

drop policy if exists vault_memos_select_own on public.vault_memos;
drop policy if exists vault_memos_insert_own on public.vault_memos;
drop policy if exists vault_memos_update_own on public.vault_memos;
drop policy if exists vault_memos_delete_own on public.vault_memos;

create policy vault_memos_select_own on public.vault_memos
  for select to authenticated using (owner_id = auth.uid());
create policy vault_memos_insert_own on public.vault_memos
  for insert to authenticated with check (owner_id = auth.uid());
create policy vault_memos_update_own on public.vault_memos
  for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy vault_memos_delete_own on public.vault_memos
  for delete to authenticated using (owner_id = auth.uid());

-- vault_notes, vault_memo_backups, vault_audit: 정책을 만들지 않습니다(= 공개 키로는 접근 불가).
-- 서버 함수는 서버 전용 키(SUPABASE_SECRET_KEY)로만 접근하며, 그 키는 Vercel 환경변수에만 둡니다.
