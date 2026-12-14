# BYTE BACK 방어전 시작 틀 R5

이 저장소는 1단계에서 학생 본인이 GitHub 저장소와 Vercel 배포를 만드는 출발점입니다. 포함된 메모 네 건은 가상 자료입니다. 실제 학생 자료, 토큰, 비밀키를 넣지 마세요.

## 학생이 하는 일: 세 걸음

1. GitHub 계정을 만듭니다.
2. 방어전 1단계 카드의 **Deploy** 버튼을 누릅니다. Vercel에 GitHub로 로그인하고, 새 저장소가 **본인 계정의 Public 저장소**인지 확인한 뒤 Deploy를 누릅니다.
3. 배포가 끝나면 화면에 나온 `https://…vercel.app` 주소를 방어전 1단계 카드에 붙여넣고 제출합니다. 저장소 주소나 설정 파일은 적지 않습니다.

배포가 끝나면 `/`에서 점령된 가상 자료실을 볼 수 있습니다. `/data.json`에는 같은 가상 메모가 공개됩니다. 이 공개 상태를 확인하는 것이 1단계의 출발점입니다. 1단계 접수와 심판 판정은 포털에서 확인합니다.

## 시작 틀의 자동 처리

`vercel.json`은 정적 결과물 `public`을 배포합니다. 빌드 명령 `npm run build`는 Vercel이 제공하는 GitHub 저장소 소유자·이름, 커밋 SHA, 배포 URL을 검증하고 `public/aleph.json`을 생성합니다. 이 값이 없으면 빌드가 실패하므로, 성공한 것처럼 빈 주소를 내보내지 않습니다. `aleph.json`의 내용만으로 저장소 소유권이나 방어 성공을 인정하지 않습니다. 심판이 공개 저장소의 실제 커밋과 배포된 자료를 따로 대조해야 합니다.

`aleph.config.json`의 `repoUrl`과 `publicAppUrl`은 이전 제출 묶음 방식의 자리표시자입니다. 1단계에서는 학생이 편집하지 않습니다. 2단계 이후 코딩 도구가 필요한 설정과 보호 기능을 단계별로 작성합니다. `npm run bundle`과 `bundle-notes.json`도 1단계의 세 걸음에는 포함되지 않습니다.

로컬에서 가상 화면만 확인할 때는 `npm run build -- --local`을 사용합니다. 로컬 실행은 Vercel 배포나 심판 접수를 증명하지 않습니다. 저장소의 `src/attack-check.mjs`는 실제 배포가 된 뒤 `/data.json`을 비로그인으로 요청해 공개 가상 메모의 확인 표시를 읽습니다.

## 다음 단계의 코딩 도구에 전달할 규칙

[AGENTS.md](AGENTS.md)를 먼저 읽히고 한 번에 한 제작 단위만 요청하세요. 2단계부터는 자료 보호를 구현할 때 `public/data.json`을 복사하는 1단계 빌드 흐름도 함께 바꿔야 합니다. 3단계 이후의 로그인, 허용 경로, 5단계의 원본 API 주소, 6단계 이후 정책 규칙은 해당 단계 원고와 계약에 맞춰 추가합니다. 비밀번호·토큰·서버 전용 키·실제 학생 기록을 코드, Git, 제출 묶음에 넣지 않습니다.

`src/decider.mjs`와 `src/detect.mjs`의 로컬 시험은 반 엔진이나 운영 심판의 결과가 아닙니다. 1단계 이후 제출 묶음 계약 `aleph.defense.submission.v2`는 `scripts/bundle.mjs`에 남아 있으며, 코딩 도구가 해당 단계의 최신 배포 주소와 Git 원격을 맞춘 뒤 사용합니다.

## 2단계 저장점: 자료를 코드 밖으로 옮겼습니다

- 가상 메모 네 건은 학습용 Supabase 테이블 `vault_notes`에 있습니다. 테이블은 RLS가 켜져 있고 anon·authenticated에는 권한이 없습니다. `owner_id` 칸은 3단계 이후를 위해 비워 두었습니다.
- 화면(`public/index.html`)은 서버 함수 `api/notes.js`를 통해 메모를 읽습니다. 서버 함수는 환경변수 `SUPABASE_URL`, `SUPABASE_SECRET_KEY`만 쓰며, 키는 코드·응답·로그·Git에 없습니다.
- `aleph.config.json`의 `step`은 2입니다. 빌드는 공개 `data.json`을 만들지 않고 `public/aleph.json`만 만듭니다. `vercel.json`에 `X-Content-Type-Options: nosniff` 헤더가 있습니다.

### 확인 절차

1. 배포 주소의 `/data.json`을 열면 404여야 합니다.
2. 저장소 최신 파일에서 가상 메모 문장(`실습용 가상`)을 검색해 결과가 없어야 합니다.
3. 배포 주소의 `/`에는 카드 네 장이 보이고, `/aleph.json`이 열려야 합니다.

### 남은 약점

- `/api/notes`는 로그인 검사가 없어 누구나 부를 수 있습니다. 가상 메모만 있으므로 지금은 허용하며, 3단계에서 막습니다.
- 이전 공개 커밋과 이전 배포에는 가상 메모가 그대로 남아 있습니다. 지워지지 않았으므로 과거 노출이 해소됐다고 볼 수 없습니다.

## 3단계 저장점: 진짜 로그인을 붙였습니다

- 화면(`public/index.html`)은 Supabase Auth 이메일·비밀번호 로그인·로그아웃을 씁니다. Project URL과 publishable key는 공개용이라 화면 코드에 있습니다. 서버 전용 키는 브라우저 파일에 없습니다.
- 서버 API(`api/notes/index.js`, `api/notes/[id].js`)는 `lib/auth.js`에서 `src/verify-login.mjs`로 요청 토큰을 검사합니다. 토큰이 없거나 검사에 실패하면 401과 JSON 오류(`LOGIN_REQUIRED`)를 돌려줍니다. 브라우저가 보낸 userId·role은 쓰지 않습니다.
- 로그인한 사용자는 메모를 추가·수정·삭제합니다. 추가할 때 서버가 확인한 사용자 ID를 `owner_id`로 저장합니다. 경로는 `aleph.config.json`의 `allowedRoutes`에 있습니다. 메모 테이블은 `vault_memos`(RLS 켜짐, anon·authenticated 권한 없음)입니다.
- `aleph.config.json`의 `identityProvider`에 발급자·대상·공개키 주소를 적었습니다(비밀 키 없음).

### 3단계에서 남았던 약점

- `GET·PUT·DELETE /api/notes/:id`가 소유자를 확인하지 않던 허점은 4단계에서 막았습니다.

## 4단계 저장점: 로그인해도 내 자료만 보입니다

- 서버 API는 검증한 사용자 ID(`login.userId`)와 메모의 `owner_id`를 비교합니다. 목록은 본인 메모만 돌려주고, 한 건 조회·수정·삭제는 `id`와 `owner_id`가 모두 맞을 때만 동작합니다. 남의 메모는 없는 메모와 똑같이 404로 거부해 존재 여부를 알려 주지 않습니다. 허용되지 않은 요청은 기본 거부입니다.
- DB도 따로 막습니다. `vault_memos`는 RLS가 켜져 있고 anon에는 권한이 없습니다. authenticated에는 SELECT·INSERT·UPDATE·DELETE만 주고, 정책 네 개가 `owner_id = auth.uid()`인 본인 행만 허용합니다.
- 직접 Data API는 anon 키로만 확인합니다. authenticated 역할의 직접 접근은 심판이 재현할 수 없어 자체 확인으로만 남깁니다.

### 4단계에서 남았던 약점

- 서버 API 주소를 직접 부르는 길은 5단계에서 한곳으로 모았습니다.

## 5단계 저장점: 자료 요청을 서버 한곳으로 모았습니다

- 브라우저의 메모 읽기·추가·수정·삭제는 Vercel 서버 함수(`/api/notes`)만 부릅니다. 서버 함수가 서버 전용 키로 DB를 읽고 쓰며, 로그인·소유자 검사는 그대로입니다.
- 원본 자료 API(`aleph.config.json`의 `originalApiUrl`, Supabase `vault_memos`)에 대한 anon·authenticated 권한은 모두 회수했습니다. 공개 키나 로그인 토큰으로 직접 부르면 권한 오류가 납니다. RLS와 본인 행 정책은 그대로 남겨 두었습니다.
- 서버 전용 키는 Vercel 환경변수에만 있고, 공개 정적 파일과 브라우저 코드에는 없습니다.

### 직접 확인 방법

1. 로그인한 A가 화면에서 메모를 추가·수정·삭제합니다.
2. B로 로그인하면 A의 메모가 보이지 않고, A의 메모 번호로 요청해도 404입니다. 로그인 없는 요청은 401입니다.
3. 원본 주소를 공개 키로 직접 불러도 메모가 나오지 않아야 합니다.

### 5단계 가점: 화면 코드에 공개 키 없음

- 로그인·가입은 서버 함수(`api/auth/login.js`, `api/auth/signup.js`)가 대신 합니다. 서버 함수는 환경변수 `SUPABASE_PUBLISHABLE_KEY`를 읽고, 브라우저는 받은 로그인 토큰만 탭의 sessionStorage에 두었다가 `/api/notes` 요청에 붙입니다. 화면 코드에는 Supabase 주소나 공개 키가 없습니다.
- 로그인이 깨지면 `public/index.html`과 `api/auth/`를 이전 커밋으로 되돌립니다.

### 남은 약점

- 로그인 토큰은 sessionStorage에 있어 같은 탭의 스크립트가 읽을 수 있습니다. 토큰은 약 1시간 뒤 만료되며 다시 로그인해야 합니다.
- 옛 공개 커밋과 옛 배포 이력에는 2단계 이전 가상 메모가 남아 있습니다.

## 8단계 저장점: 자료마다 갈 수 있는 구역을 나눕니다

- 판정기에 `resource_zone` 규칙을 더했습니다. 서비스 `notes`의 정해진 경로·동작 조합(내 메모 목록·추가·조회·수정·삭제)만 통과하고, 그 밖의 경로(예: 강사 공지)나 동작은 `deny`(`resource_not_allowed`)입니다. 기본은 거부입니다.
- 최종 자료 API(`api/notes`)는 검증한 사용자와 `owner_id`를 비교하므로 다른 구역 메모는 조회·수정·삭제가 404로 거부됩니다. 본인 요청은 그대로 동작합니다.
## 6단계 저장점: 등록한 기기만 자료실에 들어옵니다

- `src/decider.mjs`의 규칙 `device_registered`: `deviceRegistered`가 `true`일 때만 허용하고, 아니면 `deny`(`device_not_registered`)입니다. 따로 설치한 접속 프로그램이나 인증서·키는 없습니다.
- 확인: `npm run decider:test`에서 등록 기기 통과, 미등록 기기 거부를 봅니다. 연습이며 심판 판정이 아닙니다.

## 7단계 저장점: 평소와 다른 접속은 다시 확인합니다

- 규칙 `step_up_required`: 지역·네트워크·시각·최근 위험 사건 중 두 가지 이상이 겹치고 재확인 전이면 `step_up`, 재확인 뒤에는 허용합니다. 신호 하나만으로는 막지 않고 브라우저가 보낸 위치는 쓰지 않습니다.
- 확인: `npm run fixture:7`.
## 9단계 저장점: 도플갱어를 찾고 권한을 거둡니다

- `src/detect.mjs`의 `detect(events)`: 같은 가명 사용자(`identity.sub`)의 GET 사건이 어느 10분 구간에서든 120건을 넘으면 `propose_revocation`(`burst_read`)을 제안하고, 정확히 120건 이하나 사용자별로 나눠진 사건, 10분 밖으로 흩어진 사건은 `observe`입니다. 사용자 번호는 엔진이 검증한 사건 값만 씁니다.
- 확인: `npm run detect:test`. 가상 사건 연습이며 실제 접속 회수나 심판 판정이 아닙니다. 회수 집행은 운영 반 엔진이 맡습니다.
## 10단계 저장점: 백업에서 자료실을 되살립니다

- **안전 정책 사본**: `policy/safe-policy.v1.json`에 1~9단계 접근 규칙(판정기 규칙·구역, `allowedRoutes`, DB 접근 정책)의 검증한 사본과 SHA-256 해시를 두었습니다. `node scripts/policy-safety.mjs`는 해시를 먼저 확인하고(맞지 않으면 중단), 메모리의 시험 사본에서 규칙을 일부러 바꾼 뒤 바뀐 항목을 보여 주고, 검증한 사본으로 되돌려 해시를 다시 대조합니다. 실제 운영 정책은 건드리지 않습니다.
- **메모 복원**: 메모를 추가·수정·삭제하기 전의 내용은 비공개 테이블 `vault_memo_backups`(ID·소유자·내용 SHA-256 포함)에 남고, 감사 기록은 `vault_audit`에 쌓입니다. 둘 다 RLS가 켜져 있고 anon·authenticated 권한이 없으며 서버 전용 키로만 접근합니다.
- **복구 경로**: `POST /api/restore` 본문 `{"id": "<메모 UUID>"}`(`aleph.config.json`의 `restoreRoute`). 로그인한 사용자가 사본의 소유자일 때만, 가장 최근 사본의 해시·소유자를 대조한 뒤 그 한 건만 되돌립니다. 다른 메모와 감사 기록은 그대로 둡니다. 대상은 시험 계정 B가 만든 가상 메모이며 ID는 요청 본문으로 받습니다.
- **복구 뒤 재시험 순서(미실행)**: ① 복구 호출 ② 복구된 메모 한 건 조회 ③ 로그인 없는 요청 401 ④ B가 A 메모 요청 시 404 ⑤ `npm run decider:test`·`npm run detect:test` ⑥ 직접 키 조회 거부 확인. 이 목록은 아직 전부 실행하지 않았고, 결과를 꾸미지 않습니다.
