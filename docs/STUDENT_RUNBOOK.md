# 케셰브 실행 안내서 (학생 작성)

이 문서는 다른 사람이 이 저장소의 보안 Agent 앱(`on-client`)을 실제 작업 위치와 명령 그대로 따라 켤 수 있게 쓴 학생 문서입니다. 제공된 시작 틀 문서(`on-client/docs`)를 덮어쓰지 않고 따로 작성했습니다.

## 1. 확인 상태 먼저 읽기

- 이 PC에서는 Node 실행이 제한되어 있어 `on-client` 앱을 직접 켜 보지 못했습니다. 아래 실행 절차는 시작 틀의 `on-client/README.md`, `package.json`, `.env.example`, `tools/start-alekov.ps1`을 읽고 옮겨 적은 것이며 **실행해서 확인하지 않았습니다(미확인)**.
- 학생 화면 함수(`student/extension.mjs`)는 브라우저에서 모의 입력으로 각 상태를 시험했습니다. 실제 앱 화면에서의 동작, 실제 SDP·AI 연결은 확인하지 않았습니다.
- 지원하지 않는 환경: Windows PowerShell 외의 실행 도구, 시작 틀이 검수한 Node.js 24.19.0 외의 버전(22.24.0은 시작 틀 안내에 따르면 시연 도구에서 확인됨). 그 밖의 환경은 확인하지 않았습니다.

## 2. 필요 프로그램과 버전

| 프로그램 | 버전 | 근거 |
|---|---|---|
| Node.js | 24.19.0 | `on-client/package.json`의 `engines.node` |
| Windows PowerShell | 버전 지정 없음(시작 틀 안내에 버전이 적혀 있지 않음) | `tools/start-alekov.ps1` 실행에 사용 |
| 브라우저 | PC용 최신 브라우저(1280px 이상 화면) | 13단계 확인 항목 |
| npm 패키지 | 외부 의존성 없음 | `on-client/package.json`에 dependencies 없음 |

루트의 1~12단계 Vercel 앱(`api/`, `src/`, `public/`)은 `package.json`의 `engines.node >= 22`와 의존성 `@supabase/supabase-js`, `jose`를 씁니다. `on-client`와 별개로 배포됩니다.

## 3. 폴더 구조

```
choi-bujang-secret-vault/        저장소 최상위(1~12단계 Vercel 앱)
  api/ lib/ src/ public/ policy/ scripts/   1~12단계 서버 함수와 판정 코드
  xdr/<항목>/                    3차 보너스 XDR 판단 모듈 여섯 개
  on-client/                     13~22단계 보안 Agent 앱(제공 + 학생 작성)
    student/extension.mjs        학생 작성: 화면 함수 8개
    student/engine-adapter.mjs   제공: 기존 엔진 연결 자리(기본은 연결 안 됨)
    public/ src/ tools/ vendor/  제공: 화면, 로컬 서버, 실행 도구
    docs/                        제공 안내 문서
  docs/STUDENT_RUNBOOK.md        이 문서
```

## 4. 실행 절차

작업 폴더: `on-client` (저장소를 내려받은 위치의 `on-client` 폴더)

1. 저장소의 `on-client` 폴더에서 PowerShell을 엽니다. (탐색기에서 폴더를 연 뒤 주소 표시줄에 `powershell`을 입력하는 방법도 됩니다.)
2. Node.js 버전을 확인합니다: `node --version` → `v24.19.0`이어야 합니다.
3. 실행 도구로 켭니다:

```
powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\start-alekov.ps1
```

4. PC 브라우저로 `http://127.0.0.1:5189`를 엽니다. 포트는 `.env.example`의 `ON_PORT=5189`입니다.
5. 정상 시작 신호: 브라우저에 보호 현황·업무 앱·보안 기록 세 메뉴가 보이고, 연결이 없을 때는 "서버 연결 안 함" 또는 "연결 없음" 표시가 나옵니다. 계정 연결을 시작하면 창에 "계정 연결 준비가 끝났습니다"가 나와야 합니다(시작 틀 안내 기준, 미확인).
6. 예제 자료로만 화면을 보려면 `npm run demo`(PowerShell 실행 도구는 `-Demo`)를 씁니다. 예제 자료는 실제 연결이나 성취가 아닙니다.
7. 학생 파일 문법 확인: `npm run check`(`node --check student/extension.mjs`).

### 종료와 재실행

- 종료: 실행 중인 PowerShell 창에서 `Ctrl+C`를 누릅니다.
- 재실행: 같은 폴더에서 3번 명령을 다시 실행합니다. 포트가 사용 중이라는 오류가 나오면 이전 창이 남아 있는지 확인하고 그 창을 먼저 종료합니다.

## 5. 구성도

```mermaid
flowchart LR
  B[브라우저 127.0.0.1:5189] --> S[로컬 앱 서버 src/server.mjs]
  S --> V[학생 화면 함수 student/extension.mjs]
  S --> E[엔진 어댑터 student/engine-adapter.mjs]
  E -. 연결 설정 시에만 .-> X[접근 제어·XDR 시스템 SDP 호스트]
  S --> A[AI 연결 src/ai/*]
  A -. 앱 서버를 통해서만 .-> G[알레프게이트 AI 게이트웨이]
```

글로 쓴 구성도: 브라우저는 로컬 앱 서버에만 요청합니다. 로컬 앱 서버가 사용자·기기·세션·업무 앱 판정·보안 기록을 엔진 어댑터로 조회하고, 결과를 학생 화면 함수에 넘겨 그립니다. AI 연결은 브라우저가 직접 하지 않고 앱 서버를 통해서만 알레프게이트에 연결합니다. 기본 실행은 엔진에 연결되지 않은 상태(`evidenceMode: disconnected`)입니다.

## 6. 제공 부분과 학생이 작성한 부분

| 구분 | 내용 |
|---|---|
| 제공 | `public/`(화면·스타일), `src/`(서버·AI·연결·취약점 조회), `tools/`(실행·패키징 도구), `vendor/`, `docs/` |
| 학생 작성 | `student/extension.mjs`의 화면 함수 8개와 이 문서, README 4차 부분 |

학생 화면 함수와 단계:

| 함수 | 단계 | 하는 일 |
|---|---|---|
| `renderIdentity` | 13 | 사용자·기기·세션 상태 표시 |
| `renderDecision` | 14 | 업무 앱 접근 판정과 이유 표시, 요청 실패와 거부 구분 |
| `renderEvents` | 15·16 | 접속 기록·XDR 경보 목록, 필터, 상세, 미지원 조치 안내 |
| `renderStatus` | 16 | 기기·세션·알림·진단 정보, 도움정보 복사 |
| `renderAiConnection` | 17 | AI 연결 점검 결과와 오류 원인 안내 |
| `renderExplanation` | 17·18 | 근거가 있는 AI 사건 설명 |
| `renderAction` | 19 | 조치 처리 상태(접수와 효과 확인 구분) |
| `renderVulnerabilities` | 20 | 설치 패키지와 OSV 취약점 대조 결과 |

모든 학생 함수는 `document.createElement`와 `textContent`만 쓰고 `innerHTML`은 쓰지 않습니다.

## 7. 장애 상황, 확인 방법, 복구 방법

| 증상 | 확인 | 복구 |
|---|---|---|
| `NATIVE_HOST_DISABLED` | 앱을 `npm start`나 `node src/server.mjs`로 켰거나 `-Demo`·`-NoNativeHost`를 붙였는지 | 앱을 끄고 실행 도구(`start-alekov.ps1`)로 다시 켠 뒤 계정 연결부터 다시 진행 |
| `ON_AI_LOGIN_REQUIRED` | 계정 연결을 하기 전에 AI 연결 점검을 눌렀는지 | 보호 현황에서 계정 연결을 먼저 끝냄 |
| `ON_AI_PROVISIONING_PENDING` | 계정은 연결했지만 AI 앱 승인이 끝나지 않았는지(운영자 준비 중일 수 있음) | 승인을 반복하지 말고 '상태 다시 확인'을 누르고, 계속되면 담당자에게 확인 요청 |
| `ALEKOV_CONNECT_OUTCOME_UNKNOWN` | 시작 틀이 예전 판인지(`on-client/package.json`의 `version`) | `docs/STARTER_UPDATE.md` 순서로 0.2.22로 업데이트 |
| 학생 화면에 "확인 불가"가 나옴 | 서버가 보낸 값이 계약과 다른지, 연결 없음 상태인지 | 안전한 쪽(허용 아님)으로 표시한 것이므로 값을 바꾸지 말고 다시 불러오기를 직접 누름 |
| 기록·취약점 조회 실패 | 화면의 오류 메시지 | 조회 실패는 '이상 없음'이 아닙니다. 위쪽 다시 불러오기를 직접 눌러 다시 조회 |

화면은 실패해도 자동으로 다시 요청하지 않습니다. 다시 시도는 사용자가 버튼을 직접 누릅니다.

## 8. 비밀 값

AI 열쇠·비밀번호·토큰·서버 전용 키는 코드, 커밋, 캡처, 도움정보에 넣지 않습니다. 서버 전용 키(Supabase)는 Vercel 환경변수에만 있습니다. `.env.example`에는 비밀 없는 설정만 있습니다.
