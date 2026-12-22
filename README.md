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
### 10단계 복원 절차 (실행 전 확인 순서)

1. **정책 사본 다시 읽기**: 복원 전에 `policy/safe-policy.v1.json`을 다시 읽어 버전(v1)과 SHA-256 해시를 계산해 대조하고, 바뀔 항목(변경 범위)을 먼저 화면에 보여 줍니다. 사본이 없거나 해시 검증이 실패하면 **복원을 중단**하고 아무것도 되돌리지 않습니다(`node scripts/policy-safety.mjs`가 이 순서를 따릅니다). 실제 운영 정책은 건드리지 않습니다.
2. **복원 대상 지정**: 시험 계정 B의 가상 메모 한 건입니다. 대상 ID는 B가 메모를 만들 때 서버가 돌려준 `id`(UUID)이며, 복구 요청 본문 `{"id": "<그 UUID>"}`로 보냅니다. 서비스는 `notes`, 경로는 `POST /api/restore`입니다.
3. **사본 대조**: 서버는 해당 ID의 가장 최근 사본에서 ID·소유자·내용 해시를 읽어, 저장된 해시와 다시 계산한 해시가 같고 사본 소유자가 요청한 로그인 사용자일 때만 복원합니다. 다르면 `409`로 멈추고 감사 기록에 `restore_refused`를 남깁니다.
4. **복원 결과 대조**: 응답의 `id`·`ownerId`·`contentSha256`이 사본의 값과 같은지 확인합니다. 그 한 건만 되돌리고 다른 메모와 감사 기록은 보존합니다.
5. **복구 뒤 재시험(전부 미실행 상태이며 결과는 적지 않습니다)**
   - 정상 요청 허용 기준: 로그인한 A가 자기 메모 목록·한 건 조회·수정·삭제를 할 수 있어야 합니다. (미실행)
   - 1~5단계: 로그인 없는 요청 401, 다른 사용자 메모 404, 공개 키 직접 조회 거부. (미실행)
   - 6단계: 미등록 기기 요청은 `device_not_registered`로 거부. (미실행)
   - 7단계: 재확인 전에는 복합 이상 접속이 `step_up`, 재확인 뒤에는 허용. (미실행)
   - 8단계: `/notes/:id` 구역은 허용, 전체 목록·공지 쓰기 등 다른 구역은 거부. (미실행)
   - 9단계: 10분 120건 이하는 `observe`, 121건부터 `propose_revocation`. (미실행)
## 11단계 저장점: 나만의 접속 앱을 완성합니다

- `public/manifest.webmanifest`로 자료실을 설치형 웹앱으로 쓸 수 있게 했고, 화면에 앱 이름·오프라인 안내·기기 승인 상태 문구를 넣었습니다. 따로 접속 프로그램을 만들거나 설치하지 않았습니다.
- 앱을 설치했다는 표시만으로 기기가 확인됐다고 보지 않습니다. 기기 등록 여부는 운영 엔진이 확인해 판정기(`device_registered`)에 전달하고, 서버 API는 로그인과 소유자를 확인한 뒤에만 자료를 돌려줍니다. 승인 전에는 자료가 화면에 없습니다.
- 기기 키나 로그인 토큰을 localStorage에 넣지 않습니다(토큰은 탭의 sessionStorage에만 둡니다).
- 확인: 새 화면에서도 로그인 없는 요청은 401, 다른 사용자 메모는 404가 유지되는지 봅니다. (미실행)
## 12단계 저장점: 탈환 작전실을 완성합니다

### 무엇이 누구 몫인가

- **제공 엔진(ALEPH SDP 엔진)**: 신원·기기·경로 확인, 판정기 호출, 회수 집행, 심판 판정. 이 저장소는 엔진을 포함하지 않습니다.
- **학생 작업(이 저장소)**: 판정기(`src/decider.mjs`: `device_registered`, `step_up_required`, `resource_zone`), 탐지 규칙(`src/detect.mjs`: 같은 사용자의 GET이 10분에 120건 초과면 `propose_revocation`), 로그인·소유자 검사 API(`api/`), 사본·복구(`api/restore.js`, `policy/safe-policy.v1.json`), 접속 앱(`public/`, manifest)과 탈환 작전실(`public/command.html`, `api/command.js`).

### 탈환 작전실

- `/command.html`에서 로그인하면 서버(`GET /api/command`)가 실제로 읽은 판정기 규칙, 탐지 기준, 회수 상태(제안만 하고 집행은 엔진), 복구 경로와 사본·감사 건수를 보여 줍니다. 가상 메모 본문은 보여 주지 않습니다. 41종 공격 시험은 **미실행**으로 표시하며 통과로 적지 않습니다.

### 정상·금지 요청 실측 (검사한 배포 주소에서 직접 요청한 결과)

| 시험 | 요청 | 기대 | 실제 | 요청 ID | 확인 시각(UTC) |
|---|---|---|---|---|---|
| 로그인 없는 목록 조회 | GET /api/notes | 401 | 401 | icn1::iad1::9jvvc-1797210954221-3fa2d5fb348a | 2026-12-14T01:15:55.228Z |
| 로그인 없는 추가 | POST /api/notes | 401 | 401 | icn1::iad1::2bcph-1797210954797-d9f0e26922ff | 2026-12-14T01:15:55.704Z |
| 로그인 없는 한 건 조회 | GET /api/notes/:id | 401 | 401 | icn1::iad1::2bcph-1797210955249-85e2f824f9d8 | 2026-12-14T01:15:56.033Z |
| 로그인 없는 수정 | PUT /api/notes/:id | 401 | 401 | icn1::iad1::2bcph-1797210955573-2562d1624be4 | 2026-12-14T01:15:56.248Z |
| 로그인 없는 삭제 | DELETE /api/notes/:id | 401 | 401 | icn1::iad1::2bcph-1797210955788-aa6e5a5e5e32 | 2026-12-14T01:15:56.472Z |
| 로그인 없는 복구 | POST /api/restore | 401 | 401 | icn1::iad1::vdsvw-1797210956053-ae60a30388d9 | 2026-12-14T01:15:57.047Z |
| 로그인 없는 기기 승인 확인 | GET /api/device | 401 | 401 | icn1::iad1::vdsvw-1797210956586-0f6e93f177e6 | 2026-12-14T01:15:57.364Z |
| 로그인 없는 작전실 조회 | GET /api/command | 401 | 401 | icn1::iad1::vdsvw-1797210956905-62e389e6110f | 2026-12-14T01:15:57.599Z |
| 공개 data.json | GET /data.json | 404 | 404 | icn1::vdsvw-1797210957139-51af74d9b31f | 2026-12-14T01:15:57.628Z |
| 배포 식별 파일 | GET /aleph.json | 200 | 200 | icn1::9vh77-1797210957179-e89045255f41 | 2026-12-14T01:15:58.074Z |
| 공개 키로 원본 자료 직접 조회 | GET /rest/v1/vault_memos | 401 | 401 | 01a2721e-e7f6-719e-b984-ea0ec62a4bc1 | 2026-12-14T01:15:59.112Z |
| 화면 코드에 공개 키 없음 | GET / | 없음 | 없음 | - | 2026-12-14T01:15:59.339Z |

- 로그인한 A·B 계정으로 하는 정상·타인 자료 시험, 7단계 재확인 전후, 9단계 폭주 탐지 시험은 이 표에 **포함하지 않았습니다(미실행)**. 41종 시험도 미실행입니다.

### 설치·실행·중지·복구

1. 설치: `npm install` (Node 22 이상). 환경변수 `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`는 Vercel 환경변수에만 넣고 저장소에는 올리지 않습니다.
2. 실행: GitHub `main`에 푸시하면 Vercel이 `npm run build`로 배포하고 `/aleph.json`을 만듭니다. 로컬 확인은 `npm run decider:test`, `npm run detect:test`, `npm run fixture:7`, `node scripts/policy-safety.mjs`.
3. 중지: Vercel 프로젝트에서 배포를 내리거나 Supabase 키를 폐기합니다. 서버 전용 키를 바꿨다면 환경변수를 새로 넣고 다시 배포합니다.
4. 복구: `POST /api/restore` 본문 `{"id": "<메모 UUID>"}`로 사본에서 한 건만 되돌립니다(10단계 절차 참고). 정책은 `policy/safe-policy.v1.json` 사본으로 되돌립니다. `git reset --hard`는 쓰지 않습니다.


## 4차 방어전: 보안 Agent(`on-client`)

- **목적**: 직원이 자기 로그인 사용자·기기·세션, 업무 앱 접근 판정, 최근 접속 기록과 XDR 경보, AI 사건 설명, 설치 패키지 취약점을 한 화면에서 보는 보안 앱의 학생 화면 부분을 만듭니다.
- **기능**(학생 작성, `on-client/student/extension.mjs`): 사용자·기기·세션 표시(13), 업무 앱 접근 판정 표시(14), 접속 기록·XDR 목록·필터·상세(15), 기기·세션·알림·진단과 미지원 조치 안내(16), AI 연결 점검 결과(17), 근거가 있는 AI 사건 설명(18), 조치 처리 상태(19), 패키지 취약점 대조(20).
- **제공 부분**: 로컬 서버, 화면 뼈대, 실행 도구는 시작 틀 0.2.22가 제공한 것이며 학생이 고치지 않았습니다.
- **구성**: 브라우저 → 로컬 앱 서버(`on-client/src/server.mjs`) → 엔진 어댑터 / AI 연결. 구성도와 상세 절차는 [docs/STUDENT_RUNBOOK.md](docs/STUDENT_RUNBOOK.md)에 있습니다.
- **지원 환경과 버전**: Node.js 24.19.0(`on-client/package.json`), Windows PowerShell 실행 도구, PC 브라우저 `http://127.0.0.1:5189`. 루트 앱은 Node.js 22 이상.
- **실행**: `on-client` 폴더에서 `powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\start-alekov.ps1`.
- **확인한 것과 확인하지 않은 것**: 학생 화면 함수는 브라우저에서 모의 입력으로 상태별 표시를 시험했습니다. 이 PC에서는 Node 실행이 제한되어 앱 서버를 직접 켜 보지 못했고, 실제 SDP 연결·AI 연결·실제 조치 처리는 확인하지 않았습니다(미확인). 기본 실행은 기존 엔진에 연결되지 않은 상태입니다.
- **장애 안내**: `NATIVE_HOST_DISABLED`, `ON_AI_LOGIN_REQUIRED`, `ON_AI_PROVISIONING_PENDING`, `ALEKOV_CONNECT_OUTCOME_UNKNOWN` 등의 원인과 복구 순서는 [docs/STUDENT_RUNBOOK.md](docs/STUDENT_RUNBOOK.md)의 7번 표에 적었습니다.
- **XDR 보너스**: `xdr/<항목>/decide.mjs` 여섯 개와 `npm run xdr:run -- <항목>`(`xdr/README.md`).
