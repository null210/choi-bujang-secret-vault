# 최종 인수인계 및 재현 기록 (학생 작성)

이 문서는 저장소를 처음 받는 사람이 무엇이 있고, 어떻게 옮기고, 무엇이 확인됐고 무엇이 확인되지 않았는지 알 수 있게 쓴 인수인계 기록입니다. AI의 원문 검토 통과는 코드를 읽고 맞는지 본 것이며, 코드를 실행해 성공했다는 증명이 아닙니다. 이 문서도 그렇게 구분해 적습니다.

## 1. 저장소 구성과 앞 단계와의 일관성

| 영역 | 위치 | 단계 | 진입점 |
|---|---|---|---|
| 자료실 서버 함수 | `api/`, `lib/` | 2~12 | Vercel 서버 함수(`/api/notes`, `/api/restore`, `/api/device`, `/api/command`) |
| 판정기·탐지 | `src/decider.mjs`, `src/detect.mjs` | 6~9 | `npm run decider:test`, `npm run detect:test` |
| 안전 정책 사본 | `policy/safe-policy.v1.json`, `scripts/policy-safety.mjs` | 10 | `node scripts/policy-safety.mjs` |
| 접속 앱·작전실 | `public/` | 11~12 | 배포 주소 `/`, `/command.html` |
| XDR 보너스 | `xdr/<항목>/decide.mjs` | 3차 보너스 | `npm run xdr:run -- <항목>` |
| 보안 Agent | `on-client/` | 13~22 | `on-client`에서 `tools/start-alekov.ps1` |

- 루트 `package.json`(Node 22 이상, `@supabase/supabase-js`, `jose`)과 `on-client/package.json`(Node 24.19.0, 외부 의존성 없음)은 서로 독립입니다. 루트 `npm install`은 `on-client`에 영향을 주지 않습니다.
- `aleph.config.json`의 `step`은 12입니다. 13~22단계 작업은 `on-client/student/extension.mjs`와 문서에만 있고 이 숫자를 올리지 않았습니다(루트 앱의 단계 값과 4차 단계 번호는 별개).
- 앞 단계 기능과 파일은 13~22단계 작업에서 지우거나 덮어쓰지 않았습니다. 다만 시작 틀을 올리는 과정에서 루트 `README.md`와 `package.json`이 한 번 덮어써졌다가, 직전 커밋 `1610f08e3ac5`의 내용으로 되돌렸습니다(되돌린 뒤 파일 크기와 변경 행으로 확인).

## 2. 다른 환경으로 옮기는 방법

필요한 것: Git, Node.js(루트 22 이상 / `on-client` 24.19.0), Windows PowerShell, Supabase 프로젝트와 Vercel 계정(루트 앱을 새로 배포할 때만).

1. 저장소를 받습니다: `git clone <저장소 주소>`
2. 루트 앱 확인(배포 없이): 저장소 최상위에서 `npm install` 뒤 `npm run decider:test`, `npm run detect:test`, `npm run xdr:run -- brute-force`.
3. 보안 Agent 앱: `on-client` 폴더에서 `powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\start-alekov.ps1` 후 `http://127.0.0.1:5189`.
4. 루트 앱을 새 Vercel에 배포하려면 아래 환경변수를 Vercel 프로젝트 설정에 넣습니다(저장소에 올리지 않습니다).

설정 예시(값은 자리표시자입니다. 실제 값은 넣지 않았습니다):

```
SUPABASE_URL=https://<프로젝트 ID>.supabase.co
SUPABASE_PUBLISHABLE_KEY=<공개용 키: Supabase 대시보드에서 확인>
SUPABASE_SECRET_KEY=<서버 전용 키: Vercel 환경변수에만 입력, 저장소·화면·로그에 쓰지 않음>
```

`on-client`의 설정 예시는 `on-client/.env.example`(비밀 없음: `ON_PORT=5189` 등)입니다. 로컬 절대경로나 비밀 값에 의존하는 코드는 `on-client/student/extension.mjs`에 없습니다(문서 안의 경로는 모두 저장소 기준 상대경로).

Supabase 쪽 준비물: 테이블 `vault_notes`, `vault_memos`, `vault_memo_backups`, `vault_audit`(모두 RLS 켜짐, anon·authenticated 권한 회수). 새 프로젝트로 옮기려면 같은 이름의 테이블과 정책을 다시 만들어야 하며, 테이블과 정책을 만드는 SQL은 `supabase/migrations/001_vault_schema.sql`, 적용 순서는 `supabase/README.md`에 있습니다. 이 SQL은 서버 코드가 쓰는 열을 읽고 정리한 것이며 새 프로젝트에서 실행해 보지 않았습니다(미실행).

## 3. 재현 기록

| 항목 | 내용 |
|---|---|
| 기준 커밋 | 이 문서를 추가하기 직전 커밋 `a7e0ee893097`(전체 해시는 저장소 기록에서 확인) |
| 4차 단계별 통과 커밋 | 13단계 `a613374dec1d`, 14단계 `9d0b99d472e4`, 15단계 `d6ce75a134e7`, 16단계 `38595898daef`, 17단계 `975dfedb24da`, 18단계 `f631930b4d4d`, 19단계 `02713701039d`, 20단계 `30620d634575`, 21단계 `a7e0ee893097` (모두 포털의 AI 원문 판정 통과 기록) |
| 시작 틀 | alekov-starter 0.2.22 |
| 작성 환경 | Windows, 브라우저 안에서 학생 화면 함수를 모의 입력으로 시험. Node 실행이 제한된 환경이라 `on-client` 서버와 `npm run` 명령은 직접 실행하지 못함 |
| 절차 | 시작 틀의 `on-client` 폴더를 저장소에 올림 → `student/extension.mjs`의 화면 함수 8개를 단계마다 구현 → 단계마다 커밋 후 ALEPH에 제출 |
| 관찰 결과 | 학생 화면 함수는 브라우저에서 단계별 모의 입력(정상·빈 값·오류·모르는 값)에 기대한 글자를 만들었음. 포털 AI 판정은 13~21단계 통과 |
| 미확인 사항 | 6번 참고 |

## 4. 데이터 보존·백업·복원 계획

- **무엇을 보존하나**: 학생(시험 계정)의 가상 메모(`vault_memos`)와 그 사본(`vault_memo_backups`), 감사 기록(`vault_audit`). 모두 가상 자료이며 실제 개인정보는 넣지 않았습니다.
- **백업**: 메모를 추가·수정·삭제하기 전 내용이 `vault_memo_backups`에 ID·소유자·내용 SHA-256과 함께 쌓입니다(`lib/backup.js`). 정책은 `policy/safe-policy.v1.json`에 해시와 함께 검증된 사본이 있습니다.
- **복원**: `POST /api/restore` 본문 `{"id": "<메모 UUID>"}`. 로그인한 사용자가 사본의 소유자이고 해시가 맞을 때만 가장 최근 사본 한 건을 되돌립니다. 해시가 다르면 `409`로 멈추고 감사 기록에 `restore_refused`를 남깁니다. 다른 메모와 감사 기록은 그대로 둡니다. `git reset --hard`는 쓰지 않습니다.
- **제한**: 사본은 변경 전 내용 한 단계씩이라 오래된 시점으로 한 번에 되돌리는 기능은 없습니다. 사본 테이블 자체의 별도 백업(Supabase 프로젝트 백업·내보내기)은 설정하지 않았습니다. `on-client`는 학생 데이터를 저장하지 않습니다.
- **복원 절차 실행 여부**: 복원 경로의 코드는 있지만 실제 복원 호출은 이 인수인계 시점에 다시 실행하지 않았습니다(미실행).

## 5. 시연, 학생 진술, 원문 확인, 실행 검증의 구분

| 구분 | 내용 |
|---|---|
| 실행 검증(실제로 요청해 확인) | 12단계 저장점의 정상·금지 요청 실측 표(로그인 없는 요청 401 등, 2026-12-14 UTC). 이후 이 저장소 코드는 `on-client`와 문서, `xdr/`만 바뀜 |
| 원문 확인(AI가 코드를 읽고 판정) | 13~21단계, 3차 단계와 XDR 보너스의 포털 판정. 코드를 실행한 결과가 아님 |
| 시연 | 이 저장소에서 별도 시연은 하지 않았음. `npm run demo`의 예제 화면은 실제 연결이 아님 |
| 학생 진술 | 이 문서의 "시험했다"는 표기는 브라우저에서 모의 입력으로 본 것 |

## 6. 지원 범위, 버전, 누락·미해결 사항

- 지원: Windows + PowerShell 실행 도구, Node.js 24.19.0(`on-client`)과 22 이상(루트), PC 브라우저.
- 지원하지 않거나 확인하지 않음: macOS·Linux 실행, 다른 Node 버전(`on-client`는 `engines`가 24.19.0으로 고정), 모바일 화면.
- **미확인(실행하지 않음)**: `on-client` 앱 서버 실제 기동과 화면 동작, 계정 연결, AI 연결 점검, 실제 SDP 연결, 실제 조치 처리와 효과 관측, `npm run xdr:run`·`npm run decider:test`·`npm run detect:test`·`node scripts/policy-safety.mjs`의 이번 환경 실행, 41종 공격 시험, 로그인한 A·B 계정 시험.
- 누락: 루트용 `.env.example`(`.gitignore`가 `.env.*`를 제외하므로 이 문서의 예시로 대신함), 자동 시험 스크립트에 대한 실행 기록.
- 미해결: 20단계 취약점 조회는 담당자가 허용한 공개 패키지가 없으면 조회되지 않는 것이 정상이며 실제 조회 결과는 보지 못했습니다. 17~19단계의 실제 AI·조치 연결은 운영자 준비가 필요한 부분이라 연결 완료로 적지 않습니다.
