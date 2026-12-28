# CLAUDE.md

## SSH / Git Push 설정

### 실패한 방식
- **포트 22 (기본 SSH)**: `git@github.com` 으로 연결 시 포트 22가 방화벽에 의해 차단됨
  ```
  ssh: connect to host github.com port 22: Connection timed out
  ```

### 작동하는 방식
- **포트 443 우회**: `ssh.github.com:443` 을 사용해야 함
- SSH 키 경로: `C:/Users/sam04/.ssh/id_rsa`
- Push 명령:
  ```bash
  GIT_SSH_COMMAND="ssh -i /c/Users/sam04/.ssh/id_rsa -o StrictHostKeyChecking=no" \
    git push ssh://git@ssh.github.com:443/lettuce-and-gimbap/dailymath_taechungyahak.git main
  ```

### 2026-09-07 추가: 비대화형 셸(Claude Code 등)에서는 HTTPS가 확실함
- `id_rsa` 에 **패스프레이즈**가 걸려 있어 ssh-agent 없는 셸에서는 위 SSH 방식이 `Permission denied (publickey)` 로 실패한다.
- 대신 Git Credential Manager(`credential.helper=manager`)에 저장된 GitHub 토큰으로 HTTPS 푸시가 바로 된다:
  ```bash
  GIT_TERMINAL_PROMPT=0 GCM_INTERACTIVE=never git push https://github.com/lettuce-and-gimbap/dailymath_taechungyahak.git main
  ```

### 영구 설정 방법 (선택)
`~/.ssh/config` 에 아래 내용을 추가하면 매번 명시하지 않아도 됨:
```
Host github.com
    Hostname ssh.github.com
    Port 443
    IdentityFile ~/.ssh/id_rsa
```

## ⚠️ index.html은 js/ 소스의 번들 결과물 — 반드시 동기화할 것

실제로 브라우저에 서빙되는 `index.html`은 `js/` 폴더의 모든 파일을 이어붙인 뒤(순서는 `scripts_rebuild_index.py`의
`FILES` 목록) **Babel 로 미리 변환해서** `<script id="app-bundle">` 안에 넣은 결과물이다. 파일 경계는 `// ========== js\...\*.js ==========` 마커로 남는다.

**`js/` 아래 파일만 고치고 `index.html`을 갱신하지 않으면 배포본에는 그 수정이 전혀 반영되지 않는다.**
2026-06-22 이후 여러 커밋(오답노트·문제풀기·선생님 대시보드·생성기 수정)이 이 동기화를 누락해서, "고쳤다고 커밋했는데 실제 화면은 안 고쳐지는"
문제가 반복됐다 (오답 문제지 텍스트 잘림 버그가 대표 사례).

**`js/` 파일을 수정할 때마다 반드시:**
```bash
"/c/Users/sam04/AppData/Local/Programs/Python/Python312/python.exe" scripts_rebuild_index.py
```
를 실행해 `index.html`을 재생성한 뒤, `index.html`과 `js/*.js` 변경분을 함께 커밋한다.

### 미리 변환하기 (2026-12-25)

예전에는 `<script type="text/babel">` 로 두어 휴대폰이 앱을 열 때마다 전체 코드를 변환했다. 지금은 위 명령이 변환까지 끝낸다.

- **준비물은 Node.js 하나**다. `node -v` 로 확인하고, 없으면 https://nodejs.org 의 LTS 판을 설치한 뒤 새 창에서 다시 실행한다. `npm install` 은 필요 없다.
- 변환기(Babel 7.23.10, 예전에 브라우저가 쓰던 것과 같은 판)는 처음 한 번 npm 저장소에서 내려받아 임시 폴더에 두고 다시 쓴다(`tests/` 와 같은 파일, 해시 확인). 실제 변환은 `scripts_compile_app.cjs` 가 하며 옵션도 브라우저 때와 같다.
- `js/` 에 문법 오류가 있거나 Node.js 가 없으면 오류를 보여 주고 멈춘다. **이때 `index.html` 은 바뀌지 않는다.** 오류의 줄 번호는 이어붙인 전체 기준이므로 함께 나오는 코드 조각으로 자리를 찾는다.
- **비상용** : `scripts_rebuild_index.py --no-build` 는 Node.js 없이 예전 방식(브라우저 변환)으로 만든다. 느려지지만 동작은 같다. 다시 옵션 없이 실행하면 미리 변환한 판으로 돌아온다.
- **브랜치끼리 `index.html` 이 충돌하면** 손으로 합치지 않는다. `js/` 를 먼저 합치고 `index.html` 은 아무 쪽이나 고른 뒤(head 를 고친 쪽이 있으면 그쪽) 스크립트를 다시 실행한다.
- 앱 코드는 이제 문서를 읽는 도중에 바로 실행된다. 앱이 쓰는 외부 라이브러리의 `<script>` 는 **`defer`·`async` 없이** head 에 둔다(KaTeX 의 `defer` 를 뺀 이유 : 앱보다 늦게 오면 첫 화면 수식이 글자로 나온다).
- 최상위 `const`·`let` 도 변환 뒤에는 `var` 가 되어 예전처럼 파일끼리 전역으로 공유된다. 파일을 따로따로 변환하면 Babel 임시 변수가 서로 덮어쓰므로 반드시 한 번에 변환한다.

## 🗂 js/ 폴더 구조 — 계층 → 도메인 (2026-09-11 재분류)

**분류 기준 두 가지를 순서대로 적용한다.**
1. **계층** : 아래로 갈수록 위 계층에만 기댄다. `core → math → generators/worksheet → ui → student/teacher → app`
2. **도메인** : 같은 계층 안에서는 누가 쓰는지(학생/선생님)와 무엇을 다루는지(영역)로 나눈다.

```
js/
├── core/          앱 기반 — React·화면과 무관한 순수 로직
│   ├── constants.js     React 훅 구조분해 · 관리자 명단 · 요일
│   ├── utils.js         날짜/주차 · 수 계산 · 수식 문자열 포맷
│   ├── replay.js        씨앗 난수로 생성기 다시 돌리기 (기록 → 문제 화면 재현)
│   ├── examSource.js    유형 → 기출 연도·회차·문항 번호 매핑
│   ├── logMetrics.js    유휴 시간 보정 · 망설임/수정 분류 · 문항 해시
│   └── db.js            Firestore 접근 (users · math_logs)
├── math/          수학 표현 — 여러 화면이 함께 쓰는 렌더링 재료
│   ├── primitives.js    격자·점·분수·루트 SVG 요소 + 캔버스 훅
│   ├── expr.js          MathExpr(=MathText) · QText
│   ├── examTex.js       생성기 평문 → 시험지 모양 KaTeX (toExamTex · examHtml)
│   ├── explain.js       ExplanationBox
│   ├── graphPreview.js  문제의 graph 데이터를 그리는 React 미리보기
│   └── graphSvg.js      그래프 → SVG 문자열 (인쇄·PDF용)
├── generators/    문제 생성기 — UI 없는 순수 함수
│   ├── shared.js        보기 만들기 · 정답 텍스트 · 쉬운 해설 · 가중치 추첨
│   ├── elementary.js    초등 연산 · 약수/배수 · 문장제
│   ├── middle.js        중졸 검정고시 24유형
│   └── high/            고졸 검정고시
│       ├── explore.js      그래프 탐험 퀴즈 6종
│       ├── polynomial.js   ① 다항식과 복소수
│       ├── equation.js     ② 방정식과 부등식
│       ├── geometry.js     ③ 도형의 방정식
│       ├── logicPool.js    집합·명제 문장 모음 (학습지 15·16번과 모의고사가 함께 씀)
│       ├── setFunction.js  ④ 집합과 함수
│       └── probStat.js     ⑤ 확률과 통계
├── worksheet/     만능 학습지 엔진 (gedCore.js · gedUnits.js · gedPager.js = A4 쪽 나누기)
├── ui/            로그인·스플래시·인쇄 모달 등 학생/선생님 공용 화면
│                  examFig.js · examFigShapes.js = 기출 모양 그림(graph 데이터 → SVG)
│                  examPaper.js = 시험지 인쇄창 (모의고사 · 오답 · 회차 문제지 공용)
├── student/       학생 화면 (홈 · 문제풀기 · 기하학 · 모의고사 · 기록 · 숙제)
├── teacher/       선생님 화면 (학생관리 · 상세분석 · 오답노트 · 공지 · 학습지)
│                  learningData.js(계산) · classOverview.js(화면) = 학습 기록 모아 보기
└── app.js         진입점
```

**새 코드를 넣을 자리를 고르는 법**
- 화면 없이 값만 계산한다 → `core/`
- 수식이나 그래프를 그리는데 여러 화면이 쓴다 → `math/`
- 문제를 만들어 낸다 → `generators/` (학교급 → 영역 순으로 내려간다)
- 특정 화면에서만 쓴다 → 그 화면을 보는 사람 폴더(`student/` 또는 `teacher/`)
- 학생·선생님이 함께 쓰는 화면 조각이다 → `ui/`

**한 파일에는 한 가지 역할만 둔다.** 파일 첫머리 주석에 그 역할과 쓰는 곳을 적어 둔다.
파일이 커져서 두 가지 일을 하게 되면 그때 나눈다 (예: 옛 `setFunc.js` 는 수식 렌더러 ·
그래프 미리보기 · 인쇄 모달 · 집합/함수 생성기 · 중졸 생성기가 한 파일에 2,919줄로 쌓여 있었다).

## ✏️ 문제 문자열은 반드시 표기 도우미로 만든다 (js/generators/shared.js)

생성기에서 `${a}x²` 처럼 값을 그대로 끼워 넣으면 **`1x²`, `0x`, `+0`, `-1x`** 같은 표기가 학습지에 그대로 인쇄된다.
(2026-09-11 : 실제로 배포된 학습지 PDF에 `다항식 1x²-4x-3`, `x³-1x²+0x+0` 이 찍혀 있었다.)

- `_pl([[1,'x³'],[0,'x²'],[-1,'x'],[3,'']])` → `x³−x+3`   (계수 1 감춤 · 0인 항 제거 · 부호 정리)
- `'x³'+_pltail([[b,'x²'],[c,'x'],[d,'']])` → 앞 항이 이미 있을 때 뒤에 붙이는 꼬리
- `_fmtLine(slope, intercept)` → `y=−2x+3` (기울기 0이면 `y=3`)
- `_fac(r)` → `(x−2)`, r=0 이면 `x`
- `_add(9,-4)` → `9−4` (해설에서 `9+-4` 처럼 부호가 겹치지 않게)
- `_sumStr([8,0,-6])` → `8 − 6` (0인 항을 뺀 계산 과정)

검증(브라우저 콘솔): 모든 생성기를 수백 회 돌려 문제 본문·보기에
`/(^|[^0-9.])[01](x|y)(?![0-9])/` 와 `/[+−-]\s*0(?![0-9.x²³])/` 가 잡히지 않는지 확인한다.
해설의 계산 과정에 나오는 0은 실제 값이므로 그대로 두어도 된다.

## 🎯 문제는 기출에 나온 유형만 변형한다 (2026-12-25)

학생이 배우지 않은 내용을 '기출 변형'으로 내면 혼란스러워하므로, **숫자·이야기만 바꾸고 묻는 꼴은 기출에 있는 것만** 쓴다.

- 고졸 2021-1~2023-2회(공개 문제지)와 2025-1~2026-2회(공개 풀이)를 문항 번호별로 대조했다. **2024-1·2회는 원문을 보지 못했다** — 문제지를 구하면 `HIGH_Q_SPECIFIC` 을 채울 것.
- 고졸 기출에 **확률·여사건은 없다**(확인한 10회분). 19번은 순열(대부분) · 이어지는 길(곱의 법칙, 2023-2) · 두 수의 합이 배수(합의 법칙, 2025-1), 20번은 모두 조합이다.
- 점과 직선 사이의 거리는 **원점에서만**, 계수는 3·4 처럼 √ 가 풀리는 짝. 대칭이동은 x축·y축·원점·y=x (y=−x 없음). 절댓값 부등식은 `≤` 꼴.
- 새 유형을 넣을 때 : `js/core/examSource.js` 에 그 꼴이 나온 회차·번호를 함께 적는다. **적을 회차가 없으면 넣지 않는다.** 추정으로 회차를 적지 않는다(학생 화면에 '○○년 기출 변형'으로 그대로 보인다).
- 만능학습지에서 기출 근거가 없는 종류는 `rand()` 에서만 빼고 선택칸(`sel`)과 `build` 분기는 남긴다 — 저장해 둔 학습지가 깨지지 않고, 선생님이 일부러 고를 수도 있다.
- 기하학 탭에서 뺀 옛 문제는 `GEO_REPLAY_GENS`(explore.js)에만 남긴다. 예전 기록을 선생님 화면에서 다시 그릴 때 쓴다.
- 검증 : `node tests/exam-types-only.test.cjs`

## 📐 만능 학습지 (js/worksheet/ + js/teacher/gedWorksheet.js)

선생님 대시보드의 `만능학습지` 탭. 좌표 중심 프리셋 + 고졸 검정고시 1~20번 전 유형을
[개념] → [예제] → [실전 n문항] 형식으로 자동 생성하고, 인쇄/PDF · Firestore(`gedSheets`) 저장 · JSON 내보내기를 지원한다.

- `js/worksheet/gedCore.js` — 네임스페이스 `GS`. 수식 표기(nf/tex/poly…), 보기 생성(numChoices/coordChoices…),
  SVG 렌더러(planeSVG 좌표평면·수직선·내분점·조립제법·사상도), 카드/문서 HTML 템플릿, `SHEET_CSS`(미리보기·인쇄 공용).
  기존 전역(`pick`, `shuffle` 등)과 충돌하지 않도록 **모든 도우미는 `GS.` 안에만** 둔다.
- `js/worksheet/gedUnits.js` — `GED_AREAS`, `GED_UNITS`(26유형), `GED_PRESETS`.
  유형 하나 = `{id, tag, area, title, src, coord?, concept[], fields[], def, rand(), build(p)}`.
  `build`는 `{q, figure?, choices[4], raw?, layout?, ans, answerTex|answerRaw, sol[]}` 또는 `{err}`를 돌려준다.
  새 유형을 추가할 때는 이 배열에 객체 하나만 넣으면 탭·프리셋·인쇄에 자동 반영된다. `coord:true`면 ★(좌표 중심) 표시.
- `js/worksheet/gedConcepts.js` — 유형별 **개념 설명 데이터**(`GED_CONCEPTS`). 초등 5학년 수준의 말 + 그림(SVG) + 예시 + 팁으로 구성한다.
  `[[핵심말]]` 마커를 쓰면 빈칸 뚫기 대상이 된다 (보통은 진한 글씨, 빈칸 모드에서는 밑줄 빈칸, 정답 보이기를 켜면 답이 보인다).
  **개념 글은 여기에만 둔다.** `gedUnits.js` 에는 문제 생성 로직만 두고 개념 텍스트를 중복해서 적지 않는다.
- `js/teacher/gedWorksheet.js` — React 탭 `GedWorksheetTab`. **작업대(여러 장 보관) 방식**:
  `sheets:[{id,cfg,problems,docId,collapsed,edit,showCtrl,createdAt}]` 배열을 들고 있고, [새 학습지 추가]는 기존 장을
  지우지 않고 맨 앞에 한 장을 더한다(기존 장은 자동으로 접힘). 접힌 장은 DOM을 아예 그리지 않아 여러 장이어도 가볍다.
  학습지마다 접기/펼치기 · 저장(클라우드) · 반출(인쇄/PDF · 새 탭 · JSON) · 삭제 버튼을 가진다.
  문항별 조건 편집은 React, 문제 본문은 `GS.probHTML` 문자열을 `dangerouslySetInnerHTML`로 넣고 KaTeX를 `GS.renderTex`로 렌더링.
  글자 편집(override)은 `ovRef`(문항 key → HTML)에 보관해 커서가 튀지 않게 한다. 문항 key는 장을 넘어 유일하다.
  임시저장 키는 `ged_sheet_builder_v2`이며, 예전 단일 학습지(`..._v1`)는 `gedLoadInit()`이 한 장으로 자동 이관한다.
- **글자 편집 도구 (2026-11-20)** : [✏️ 글자 편집]을 켜면 `GedFormatBar` 가 위에 붙어 다닌다(sticky — 그래서 카드 겉에 `overflow-hidden` 대신 `overflow-clip`).
  굵게·기울임·밑줄·취소선·글자색 6색·형광펜 4색·서식 지우기는 `document.execCommand`(`GS.fmt`), 결과는 편집 칸 innerHTML 에 `<b>·<i>·<s>·<mark>·<span style=color>` 로 담겨 저장·인쇄·PDF 에 그대로 간다(`SHEET_CSS` 에 인쇄 색 유지 규칙 포함).
  **마크다운 입력**(`GS.mdShortcut`) : `**굵게**` `*기울임*` `~~취소선~~` `==형광펜==` `$수식$` — 닫는 기호를 치는 순간 바뀐다(커서 뒤에 안 번지게 길이 0 글자 `\u200b` 를 둔다).
  **수식 직접 입력** : [∑ 수식] 또는 `$…$` → LaTeX 입력창(`GS.mathDialog`, 미리보기 포함). 수식은 `<span class="tx" data-tex="LaTeX">` 한 덩어리이고 편집 모드에서 누르면(`GS.mathClick`) 다시 고치거나 지울 수 있다.
  **단축키(`GS.editKey`, 편집 칸 onKeyDown)** : Ctrl+] / Ctrl+[ 선택한 글(없으면 커서 낱말) 크기 키우기·줄이기(`GS.sizeStep`, 0.6~2.9배 12단, `<span style="font-size:Nem">` — 이미 크기 span 이면 합쳐 겹치지 않게) ·
  Ctrl+Alt+1~6 글자색 · Ctrl+Alt+7·8·9·0 형광펜 · Ctrl+Alt+- 형광펜 끄기 · Ctrl+Shift+X 취소선. 색 목록은 `GS.EDIT_COLORS`·`GS.EDIT_HL` 하나를 도구막대와 단축키가 함께 쓴다.
  **저장 HTML 은 `GS.cleanHtml(host)`** — 수식(`.tx`)의 그려진 KaTeX 조각을 비우고 LaTeX(`data-tex`)만 둔다(불러올 때 `renderTex` 가 다시 그린다). 안 그러면 수식 하나당 수 KB 가 임시저장·Firestore 문서에 쌓인다.
  **임시저장 규칙** : 고칠 때마다 0.7~0.9초 뒤 localStorage 저장 + 탭 숨김·닫기(`pagehide`/`visibilitychange`)·다른 탭으로 이동(언마운트) 때는 바로 저장. 개념 글은 0.5초 뒤에야 상태에 반영되므로 `pendC` 에 먼저 보관해 두고 저장·반출·인쇄(`conceptsOf`)에 같이 합친다.
  클라우드(Firestore) 저장은 자동이 아니라 [💾 저장]을 눌러야 한다.
  붙여넣기는 글자만(`GS.plainPaste`). 이 도구막대 안 버튼은 전역 `button{min-height:54px!important}` 에 눌리지 않도록 `.gfb` 규칙으로 높이를 따로 준다.
- **글자 크기 4단** : 전체 글자 `cfg.fs`(px) · 문제 글자 `cfg.qs`(배율, `.qtext`·`.choices`) · 개념 글자 `cfg.cs`(배율, `.card.concept`) · 숫자·수식 `cfg.ms`(배율, `.katex`·`.nm`·좌표평면 눈금).
  `.gsheet` 의 CSS 변수 `--fs/--qs/--cs/--ms` 로 들어가며, 인쇄 크기는 `fs × 0.875`(화면 24px → 종이 21px)라서 네 가지 모두 인쇄·PDF에 반영된다.
  글 속 맨 숫자(3개, 5명)는 `GS.probHTML` 안의 `numSpan()` 이 `<span class="nm">` 으로 감싼다 (수식·SVG·문항 번호는 제외).
  planeSVG 눈금 숫자는 칸 너비에 따라 키우는 한도(`cap`)가 있어 옆 숫자와 겹치지 않는다.
- **A4 쪽 나누기 (`js/worksheet/gedPager.js`, 2026-12-25)** : 쪽 나눔을 브라우저에 맡기면 개념이 한 줄만 길어져도 카드가 통째로 2쪽으로 밀려 1쪽에 제목·날짜 칸만 남는다. 그래서 인쇄 전에 높이를 재어 직접 나눈다.
  - 규칙 : 첫 개념은 반드시 1쪽에서 시작(넘치면 최소 72%까지 줄이고, 그래도 넘치면 줄 사이에서 자름) · `이 학습지를 쓰는 방법` 안내 때문에 넘치면 안내를 한 줄로 접음(`data-gfmini`) · 제목은 뒤 카드와 붙여 둠 · 칸보다 긴 수식은 그 수식만 줄임 · 그림이 큰 두 문항은 그림만 줄여 한 쪽에.
  - `gedPageFit`·`gedPageClean`(과 `examPaperFit`)은 **`toString()` 으로 인쇄창에 옮겨 쓴다.** 바깥 변수, 전개·구조분해·typeof·class 를 쓰지 말 것.
  - 표시는 `data-gf*` 속성과 style 로만 남기고 `GS.cleanHtml` 이 저장 때 지운다. 새 표시를 더하면 `gedPageClean` 에도 한 줄 더한다.
  - 화면의 `.gsheet.a4` 와 인쇄는 `layoutCSS()` 하나를 같이 쓴다. 한쪽만 고치면 화면에서 나눈 자리와 인쇄가 어긋난다(`.katex` 줄 높이도 1.2 로 고정해 둔 이유).
  - 확인법 : 27유형을 기본 · 개념 7줄 추가 · 글자 30px 2단 · 정답 보이기로 PDF 를 뽑아 `window.gsPages.pages` 와 PDF 쪽수가 같은지, 1쪽에 개념이 있는지 본다.
- **[📄 A4 쪽 모양으로 편집]** : 미리보기를 다시 그리지 않고 감싼 상자의 class(`gfa4`)만 바꿔 화면 가득 띄운다(커서·되돌리기 기록이 남도록 **구조를 조건부로 바꾸지 말 것**). 고칠 때마다 0.35초 뒤 쪽을 다시 나누고, 한글 조합 중에는 기다린다.
- **글꼴·줄 간격** : `cfg.font`(`GS.FONTS`) · `cfg.lh` · `cfg.fit`(1쪽 맞춤). 없는 옛 저장본은 주아·1.7·켜짐으로 읽는다. 도구막대의 글꼴·크기·정렬은 드래그한 글에만 들어간다.
  정렬은 `GS.setAlign` 이 문단의 `text-align` 을 직접 바꾼다(`execCommand('justify…')` 는 `<p>` 안에 `<div>` 를 넣어 다시 열 때 문단이 깨진다).
  되돌리기(`GS.undo`)는 편집 칸마다 저장용 HTML 을 80단계까지 쌓는 방식이다. 화면 요소를 직접 바꾸는 새 도구는 끝에 `fireInput(host)` 를 불러야 되돌리기에 잡힌다.
- **`.katex svg` 주의** : 루트 기호도 svg 다. `svg{height:auto…}` 같은 그림용 규칙을 넣으면 인쇄에서 루트가 사라지므로, 그림 규칙을 더할 때 `.katex svg` 를 되돌리는 규칙이 뒤에 있는지 본다.
- **내 개념 설명(유형별 기본값)** : 학습지에서 개념 카드를 고치면 그 글이 유형 id 별로 저장되고,
  다음 [새 학습지 추가] 때 처음 설명 대신 들어간다 (`gedLoadCLib`/`gedCLibFor`, 로컬 `ged_concept_lib_v1`
  + Firestore `teacherSettings/gedConcepts`). 항목은 `{html, updatedAt}`, `html:null` = 처음 설명으로 되돌림(기기 간 병합용).
  html 은 항상 보통 모드(`<b class="kw">`)로 저장하고, 보여 줄 때 `GS.conceptMode(html, blank)` 로 빈칸 모양을 바꾼다.
  이미 만든 학습지는 바뀌지 않는다 (학습지마다 `concepts` 에 사본을 가진다).
- **유형마다 `문제 종류`(kind) 선택칸이 있다.** 23개 유형 x 세부 유형 99가지 — 2021~2026 기출을 대조해 나눴다
  (예: 3번은 나머지 R / 몫 / 나머지정리 대입 / 나누어떨어지는 조건, 15번은 개수 / 원소 / 차집합).
  세부 유형을 추가할 때는 해당 unit의 `fields[0].sel`에 이름을 넣고 `build(p)` 앞부분에 분기를 하나 더한다.
  **기존 저장본 호환**을 위해 옛 필드(op, ask, type…)를 kind로 옮겨 읽는 줄을 지우지 말 것.
- **경우의 수(순열 u19 · 조합 u20) 초안은 상황(소재)이 겹치지 않게 뽑는다** (2026-11-20). 상황 번호(`seed`, 62가지)를 `gedSpread` 로 나눠 뽑아, 문항 수가 62 이하이면 모든 문항의 소재가 다르고 넘으면 한 바퀴를 다 돈 뒤에야 반복한다(균등).
  예제의 상황·[＋ 실전 문항 추가]로 이미 있는 카드의 상황·같은 학습지의 순열↔조합 상황과도 겹치지 않는다. 이 규칙은 유형에 `plan(count,opts,usedParams,exParams)` 를 달면 `gedGenUnit` 이 알아서 쓴다 — 소재를 돌려 쓰는 다른 유형에도 같은 방식으로 붙일 것문제 종류 `c`(n개 중 r개)도 같은 방식으로 한 바퀴 돌 때까지 겹치지 않고, 같은 횟수끼리는 기출에 나온 종류를 먼저 쓴다(어쩔 수 없을 때만 최소한으로 겹침).
- **학생 문제풀이·모의고사의 경우의 수도 같은 규칙** : `generators/shared.js` 의 `dealPick(key, 후보들)` 이 지금까지 가장 덜 쓴 후보를 뽑는다(같으면 무작위). `genMockProbStat`(순열·조합·곱·합의 법칙의 문장 형태와 n·r 종류)과 `genMidCounting`(중졸 경우의 수 이야기)이 쓴다.
  **새 묶음을 시작할 때 `dealReset()` 을 부를 것** — 문제풀이 묶음(`practice.js` 의 `makeQ` 첫 호출)·모의고사(`startExam`)에서 부른다. 새 시작점이 생기면 거기서도 부른다. 새 경우의 수 생성기는 `pick` 대신 `dealPick` 을 쓴다.
- **순열 '나열' 자리 그림(`gedCountFigure`, gedUnits.js)** (2026-12-26 다시 만듦) : 고르는 대상 그림 아래에 놓이는 자리 그림도 대상 그림과 **같은 흑백 연필 세밀화 파일**(`assets/count-illustrations/place_*.jpg`)을 쓴다.
  예전의 색칠한 도형(파란 화병 등)은 대상 그림과 너무 달라 보여 없앴다. **색 도형을 SVG 로 다시 그려 넣지 말 것.**
  어떤 자리를 쓸지는 `GED_COUNT_PLACE_RULES` 가 문제의 '~에 놓는' 말을 위에서부터 차례로 맞춰 고른다(화병·깃대·신발 칸·도감·무대·발표대 등 24종, 맞는 것이 없으면 `clipboard`).
  새 자리를 더할 때 : 흰 바탕 500×400 jpg(세로로 쌓는 `shelf`·`icecream` 은 500×280)를 `place_이름.jpg` 로 넣고 규칙 한 줄을 더한다. 자리는 **비어 있어야** 한다(답을 암시하지 않게).
  받는 사람은 `person1~4` 를 차례로 쓴다. 선반·아이스크림 층은 사이를 붙여 쌓아 한 가구처럼 보인다. 나열 상황 글이 없는 옛 문제(v2)만 번호 칸이 그려진 순서지를 쓴다.
  그림 폭이 항목 줄보다 넓어지면 `width` 가 늘고 항목 줄이 가운데로 간다(`offItems`). 학생 화면(`studentGrid`)은 1.22배. 학생 화면은 자리 그림을 **한 줄에 2칸까지만** 놓는다(3칸이면 전체 폭이 431로 넓어져 휴대폰에서 그림 이름이 9px 아래로 줄어든다. `tests/count-v5.test.cjs` 가 12px 이상인지 확인).
- **겹침 판정 열쇠 `qk`** (2026-12-25) : 문제 글이 늘 같고 <보기>나 보기만 달라지는 종류(명제 고르기 · 집합 고르기)는 `build` 가 `qk` 를 함께 돌려준다.
  `gedGenUnit`·`gedSigOf`(다시 섞기)·학생 집합·명제 연습이 문제 글 대신 `qk` 로 겹침을 가린다. 없으면 두 번째부터 '이미 낸 문제'로 여겨 뽑히지 않는다.
  **지금 쓰는 문장은 `js/generators/high/logicPool.js` 한 곳(`v:3`, 2026-12-27)** : 명제 고르기 · 집합 고르기 · 역/대우 짝 · 진리집합 · 상수 a · A=B. 모의고사 생성기도 같은 모음을 쓴다. `gedUnits.js` 의 `GED_PROP_POOL`·`GED_IMPLY_POOL` 은 저장본(v:2 이하)용이므로 고치지 않는다.
  문장 규칙 : 참이라고 답할 수도 있는 문장('여름은 덥다')은 '명제가 아닌 문장'에 넣지 않는다 · 역·대우의 원래 명제는 참인 것만 · 역·대우 보기에 원래 명제를 다시 넣지 않는다 · 'p가 아니면 q가 아니다'를 '부정'이라고 부르지 않는다(명제의 부정이 아니다) · 진리집합은 기출처럼 '전체집합이 …일 때, 다음 조건의 진리집합은?' + 조건 상자.
  문장 모음을 고치면 같은 번호가 다른 문제가 되므로 `v` 를 올리고 옛 모음을 남긴다.
- **유형 id 를 나눌 때**는 `gedWorksheet.js` 의 `GED_UID_MIGRATE` / `gedMigrateIds` 에 옮김 규칙을 함께 넣는다.
  그러지 않으면 예전에 저장해 둔 학습지의 문항이 `gedGroups` 에서 조용히 사라진다.
  (2026-09-11 : `u8`→`u8a`/`u8b`, `u17`→`u17a`/`u17b`, `u18`→`u18a`/`u18b`)
- **핵심 점 찍기(`p1`, 프리셋 `⭕ 핵심 점 찍기`)** (2026-10-01) : 원점 O 와 '그 점'(무리함수 시작점 · 유리함수 점근선 교점 ·
  이차함수 최대·최소 점) 두 곳에 ○ 하는 연습. 1쪽 = 개념 카드(세 함수의 동그라미 예시, `GED_CONCEPTS.p1`), 2쪽부터 = 섞인 연습(2단 · 한 쪽 4문항).
  - 그림은 `GS.keyPointSVG(kind,m,n,flip,opt)`. **문제 그림에는 핵심 점을 찍지 않는다**(학생이 찾아야 하므로). `ring:true` 일 때만 검정 동그라미.
  - 보기 없는 문항을 위해 `build` 가 돌려주는 값에 `noChoices` · `noBlank` · `after` · `figAns`(정답 그림 — 정답 보이기 때 문제 그림과 바뀜)를 쓸 수 있다.
  - 유형 플래그 `pageAfterConcept`(개념 뒤 쪽 나눔, 인쇄 때 다음 `h3` 에 `break-before`) · `qTitle`(실전 문제 제목) · `reroll(p)`([새 숫자] 때 종류 유지) · `exDef(opts)`.
  - **이차함수는 범위가 있는 최대·최소만** 낸다 : `lo ≤ x ≤ hi` 에서만 굵게(나머지는 옅은 점선), 묻는 값(`ask` 최댓값/최솟값)이 되는 점 **하나에만** ○ (원점 ○ 없음 — 문제 글·정답 그림·정답 모두).
    판정은 `kpQuad(p)`(후보 = 양 끝 + 범위 안 꼭짓점, 같은 값 두 곳·그림 밖·원점과 겹침은 err), 랜덤은 `kpQuadRand()`(꼭짓점 안/밖 반반, 폭 1~6).
    범위가 없던 예전 저장본은 `lo=m−1, hi=m+2` 로 읽는다. 조건 상자에서 '문제 종류'를 바꾸면 `reroll` 로 그 종류에 맞는 숫자를 새로 뽑는다.
  - 실전 문항 종류는 주머니(bag) 방식으로 고르게 섞는다. 생성 설정은 `cfg.kp`(섞을 함수 · 식 · 모눈 · 좌표 쓰기), 설정 상자는 `GedKpSetup`.
  - 개념 카드는 A4 1쪽(제목·이름 칸 포함)에 들어가야 한다. 글을 늘리면 Chrome PDF 로 1쪽에 들어가는지 확인할 것.
- 검증 스크립트(브라우저 콘솔): `GED_UNITS`를 순회하며 **모든 kind마다** `rand()`→`build()`를 60회씩 돌려
  err/NaN/보기 중복/정답 인덱스가 정상인지 확인한다 (23유형 x 99종 x 60회 = 약 6천 건).

## 🔁 관리자 계정 빠른 전환 (js/core/constants.js · js/app.js)

같은 사람이 선생님 계정과 학생 계정을 둘 다 가진 경우(예: 박소명 / 박소명_학생), 로그아웃·재로그인 없이
헤더의 작은 [전환] 단추로 바로 오갈 수 있다.

- 짝은 `QUICK_SWITCH_PAIRS`(`core/constants.js`)에 `[선생님 이름, 학생 이름]`으로 등록한다. 두 이름 모두
  Firestore `users`에 실제 계정이 있어야 한다(`quickSwitchTarget(name)`이 없으면 단추 자체가 안 보인다).
- 전환은 `app.js`의 `switchUser(name)`이 처리한다 : `loadUser`로 대상 계정을 불러와 초기 로드와 같은
  전처리(자정 지나면 오늘 기록 초기화, 주간 스탬프 롤오버)를 거친 뒤 `yakHakUser2`를 그 이름으로 바꾸고
  `setUser`. 스플래시는 다시 띄우지 않는다(재접속이 아니라 화면만 바꾸는 것이라서).
- 선생님 화면(`TeacherDashboard`)은 헤더에 🧑‍🎓 전환 단추, 학생 화면(`StudentDashboard`)은 👨‍🏫 전환 단추.
  학생 쪽은 문제풀기 세션이 진행 중일 때(`sessionActive`) 누르면 기존 탭 이동 확인 모달을 그대로 재사용해
  저장/그만하기를 고른 뒤에 전환한다(`pendingSwitch` 플래그로 탭 이동과 전환을 구분).
- 새 짝을 추가할 때는 `QUICK_SWITCH_PAIRS`에 한 줄만 더하면 된다. 이름이 바뀌면 이 배열도 같이 고칠 것.

## 🖐️ svg{touch-action:none} 전역 규칙을 지웠다 (index.html head)

2026-09-13 이전에는 `<style>` 안에 `svg{touch-action:none}`이 있어서, 드래그할 점이 없는 **정적인**
좌표평면·수직선 그림(문제풀기·좌표10·기하학 퀴즈·모의고사·만능학습지 미리보기) 위에서도 손가락 스크롤이
막혔다 — 그림이 그냥 이미지인데도 스크롤이 안 됐다.

- 실제로 점을 드래그하는 곳(기하학 탭의 **그래프 탐험**)은 `js/math/primitives.js`의 `SVG_PROPS`가
  그 `<svg>`에 `touchAction:'none'`을 **직접(인라인 style로)** 붙이므로, 전역 규칙을 지워도 그쪽은 그대로 막힌 채 남는다.
- 새 정적 SVG를 추가할 때 드래그가 필요하면 `{...SVG_PROPS}`를 쓰고, 필요 없으면 아무것도 안 붙이면 된다(기본이 스크롤 가능).

## 🔢 좌표평면·수직선 눈금 숫자 크기 (--ms) — 학습지 + 학생 화면 공통

만능 학습지는 학습지마다 `cfg.ms`로 눈금 숫자 배율을 정하고(`.gsheet`에 로컬 `--ms`를 따로 심는다, 위 참고),
**학생이 문제를 풀 때 보는 화면**(문제풀기·좌표10·기하학·모의고사)은 같은 CSS 변수 `--ms`를
`document.documentElement`(전역)에 심어서 공유한다. 학습지의 로컬 `--ms`가 더 안쪽이라 서로 안 섞인다.

- `js/student/dashboard.js`의 `NumSizeToggle`(헤더의 🔢 단추, DarkToggle과 같은 동그란 아이콘) —
  100%→130%→160%→200% 순으로 돌며, `localStorage(yakHakNumSize)`에 저장하고
  `document.documentElement.style.setProperty('--ms', v)`로 전역에 적용한다.
- `js/worksheet/gedCore.js`의 `planeSVG`처럼 **자체적으로 `--ms`를 읽는 SVG 문자열**은 그대로 커진다
  (`js/student/coordDaily.js`가 `GS.planeSVG`를 그대로 쓰므로 좌표10은 여기 해당).
- `js/math/graphPreview.js`·`js/math/primitives.js`의 눈금 숫자는 React 속성 `fontSize={9|10|17}`로
  박혀 있어 CSS 변수를 직접 못 읽는다. 대신 index.html head의 속성 선택자로 덮어쓴다:
  ```css
  svg text[fill="#9ca3af"][font-size="9"]{font-size:clamp(9px,calc(var(--ms,1)*9px),15px)!important}
  svg text[fill="#9ca3af"][font-size="10"]{font-size:clamp(10px,calc(var(--ms,1)*10px),16px)!important}
  svg text[fill="#475569"][font-size="17"]{font-size:clamp(17px,calc(var(--ms,1)*17px),26px)!important}
  ```
  **새 눈금 숫자를 추가할 때**도 이 두 색(`#9ca3af`=graphPreview 회색 눈금, `#475569`=primitives.js Grid 눈금)과
  기존 fontSize 값을 그대로 맞추면 자동으로 커진다. 다른 색·크기를 새로 쓰면 위 목록에 규칙을 한 줄 추가할 것.
- **좌표 숫자 표기 규칙 (2026-10-30, 모든 좌표평면 그림 공통)** : ① 점의 x·y값을 굵은 색 글씨로 쓸 때 그 자리의 검정/회색 눈금 숫자는 **그리지 않고 색 숫자가 대신한다**(겹쳐 쓰면 둘 다 안 읽힌다).
  `planeSVG` 는 `pt guide:true` 의 x·y(`xl`/`yl` 를 따로 주지 않은 값)를 알아서 건너뛰고, 예전 그림(`graphPreview`·`graphSvg`·`wrongNote`)은 이차함수 극값 좌표, 탐험 탭 `Grid` 는 `skipX`·`skipY` 로 건너뛴다.
  ② 숫자 **뒤에 흰 배경 상자를 깔지 않는다**(주변 눈금·격자를 가린다). 곡선 위에서 읽히게 하는 글자 흰 테두리(`paint-order`)도 얇게(2~3) 쓴다.
  ③ 원 같은 도형의 설명 글(중심 좌표·반지름)은 도형과 가장 먼 모서리 안내 칸에 따로 쓴다(`genCircQ` 의 `legend`). 새 좌표평면 그림을 만들 때 이 세 가지를 지킬 것.
- 헤더에 단추를 더 넣을 때는 `js/student/dashboard.js`/`js/teacher/dashboard.js`의 헤더처럼
  제목에 `truncate min-w-0`, 오른쪽 버튼 묶음에 `flex-shrink-0`을 줘서 좁은 화면에서 넘치지 않게 할 것
  (2026-09-13 : 전환 단추 + 🔢 단추를 추가했다가 375px 폭에서 헤더가 넘쳐 로그아웃 단추가 잘렸던 적이 있다).

## 📚 학생 화면 · 하던 공부(저장된 문제풀기 세션) 알림 (js/student/dashboard.js)

- 저장본은 localStorage `yakHakSavedSession_<이름>`. 좌표10·기하학·모의고사·기록 탭에서는 머리글 아래 **한 줄짜리 `SavedSessionBar`** 로만 알린다
  (예전의 화면 아래 큰 떠 있는 버튼은 문제 보기를 가려서 없앴다). 밀거나 ✕ 를 누르면 오른쪽 위 작은 `📚 하던 공부` 단추로 접힌다.
- [이어서] → `resumeReq` → `DailyPracticeTab autoResume` 이 메뉴를 거치지 않고 바로 이어 푼다 (홈 배너도 같은 경로).
- 알림을 무시하고 다른 탭에서 한 묶음을 끝까지 풀면(= `onUpdate` 로 들어온 `logs[0]` 이 새 기록이면) 저장본을 지워 **'풀림'으로 덮는다**.
  새 탭에서 기록을 남길 때도 반드시 `logs:[log,...]` 맨 앞에 넣고 대시보드의 `onUpdate` 를 불러야 이 규칙이 동작한다.

## 📍 학생 화면 · 매일 좌표 10문제 (js/student/coordDaily.js)

학생 탭 `좌표10`. 하(좌표 읽기) · 중(평행이동) · 상(대칭이동) · 섞기 중에 골라 하루 10문제.

- **평행이동·대칭이동 문제에서 옮겨진 점은 그림에 그리지 않는다.** 그림에 답이 보이면 규칙 대신 눈으로 세게 된다.
  정답을 확인한 뒤(`svgAfter`)에만 초록색 P'와 이동 경로를 보여 준다. 이 규칙을 깨지 말 것.
- 보기는 `coordChoicesPlain()`으로 만든다. `GS.coordChoices`는 학습지(KaTeX)용이라 `(1,\ -2)` 처럼
  수식 표기가 섞여 나오므로 학생 화면에 그대로 쓰면 안 된다.
- 기록은 `type:'좌표 10문제 (하|중|상|섞기)'`로 남아 교사 대시보드 분석에 그대로 들어간다.
- 탭 이름은 `좌표`(2026-09-27, 옛 `좌표10`). 기록 `type` 접두사 `좌표 10문제` 는 분석·브리핑이 기대므로 **바꾸지 않는다**.
- **선생님 화면에 보이는 이름**은 원본 `type` 과 다르다. `js/core/utils.js`의 `fmtLogType(type)` 이
  `좌표 10문제 (하|중|상|섞기|최상 유리함수|최상 무리함수|최상 이차함수)` 를
  `좌표 - 위치읽기|평행이동|대칭이동|기초 혼합|유리함수|무리함수|이차함수` 7개 중 하나로 바꿔서 보여준다
  (2026-09-27). 원본 `type` 문자열은 그대로 두고 **화면에 찍을 때만** 이 함수를 거치므로 지난 기록도 자동으로 새 이름으로 보인다.
  선생님 화면에서 세션 유형(`log.type`)을 글자로 보여주는 곳은 모두 `fmtLogType()`을 거쳐야 한다.
  좌표에 새 유형이 추가되면: ① `COORD_LEVELS`에 `logName` 추가 ② `fmtLogType`의 `COORD_TYPE_LABELS`에
  그 `logName` → 선생님 화면에 보일 이름 한 줄 추가.
- **응용 1~3**(옛 '최상', `TOP_LEVELS` : rat 유리함수 평행이동 · irr 무리함수 평행이동 · quad 이차함수 최대·최소)은 `genTopQ` 가 만든다.
  기록 type 은 `좌표 10문제 (최상 유리함수)` 처럼 `logName` 을 쓴다. 식은 `qHtml` 안의 KaTeX(`_tx`)로, 가운데 한 줄(`_eq`)에 둔다.
  그림은 검정고시처럼 모눈·눈금 없이 축만 둔다. 유리함수=점근선 값, 무리함수=y=√x 와 옮긴 그래프+시작점, 이차함수=범위 양 끝·꼭짓점(범위 안일 때)에 점을 찍고 두 축으로 점선을 내려 x값·y값을 모두 같은 색으로 쓴다(검정고시 기출 그림 방식). planeSVG text 의 `halo:true` 는 흰 테두리로 곡선 위에서도 읽히게 한다. 값 글자는 곡선과 겹치지 않는 쪽에 둔다.
- 수식 조각 `VF`(분수)는 분자가 음수면 '−' 를 분수 앞에, `SqR`(루트)은 KaTeX 로 그린다 (`js/math/primitives.js`).
- **답은 [제출하기] → 확인 시트 → [제출] 로 낸다** (2026-10-02). 보기를 잘못 눌러 바로 채점되는 일을 막기 위해서다(문제풀기 탭의 제출 확인 시트와 같은 모양). `check()` 는 `phase==='quiz'` 일 때만 채점한다(연타 방지).
- **응용 5 원의 방정식 기초(`circ`, `genCircQ`)** (2026-10-30) : 문제 종류는 **4가지만** — 반지름 주어짐 · x축에 접함 · y축에 접함 · 원과 직선의 접점(`x²+y²=r²` 과 `x=a`/`y=a` 가 한 점에서 만날 때 양수 a). 만능학습지 13번(`u13`)과 같은 구성이다.
  그림에는 중심 좌표(와 반지름)를 원과 가장 먼 모서리 안내 칸에 적는다(글자 뒤 흰 배경 없음). 접하는 원은 반지름 r 로 중심을 정한다(x축 접함 → 중심 y=±r). 보기는 (x−a)²+(y−b)²=r² 꼴 4개(접점은 숫자 4개).
  오답은 부호 뒤집기·r 안 제곱하기·x/y 자리 바꾸기. 접점 문제는 정답을 낼 때까지 직선을 원에서 떨어뜨려 그리고(`svg`), 확인 뒤 접하게 옮겨 보여 준다(`svgAfter`). 기록 `type` 은 `좌표 10문제 (최상 원의 방정식)`. **기존 응용 5 이차부등식은 응용 6 으로 옮겼다**(`logName` 은 그대로 `최상 이차부등식`).
- **응용 4 내분점(`div`)·응용 6 이차부등식(`ineq`, 옛 응용 5)** (2026-10-03, `genDivQ`·`genIneqQ`) : 2021~2026 기출 그림을 따라 그린다.
  내분점은 수직선형(A·P·B + 점선 호 위 비율, 가끔 표지판·허수아비 이야기)과 좌표평면형(모눈 위 선분 AB만, P 는 숨김)을 반반.
  **비율은 정수비, 답도 늘 정수** — 두 점 사이 거리를 `(m+n)×한 칸` 으로 거꾸로 만든다. 비율 뒤 조사는 `_ro(n)`(3·6·0 만 '으로').
  이차부등식 보기는 늘 [두 근 사이/바깥]×[●/○] 네 가지(그림 `choiceHtml` 또는 글). ● = 이상·이하, ○ = 초과·미만. 정답 뒤 `ineqTeachSVG` 가 포물선과 수직선을 맞춰 보여 준다.
  보기에 그림을 쓰려면 문항에 `choiceHtml`(보기마다 HTML) · `cols`(1|2)를 넣는다. 로그·확인 시트 글은 `choices` 를 쓴다.
- **유형 공개 날짜** : `COORD_LEVELS` 의 `openAt`(한국 시간 ISO) 전에는 `PREVIEW_USERS`(core/constants.js) 만 풀 수 있고,
  다른 학생이 누르면 '앗, 선생님이 아직 학생분들을 위해 작업중이에요! 얼른 보여드릴게요!' 창이 뜬다 (`coordLevelLocked`).
- **'참 잘했어요' 도장** (`js/ui/stamp.js`, 그림 `stamp.webp`) : 좌표 10문제·문제풀기 10문제를 끝내면 `StampOverlay` 가 쾅 찍힌다(소리는 Web Audio 로 합성, 파일 없음).
  결과 화면에는 `StampBadge`. 그림을 바꿀 때는 원 바깥을 투명하게 자른 정사각형 webp 로 같은 이름에 덮어쓴다.
- `scripts_rebuild_index.py`는 앱 코드가 시작되는 `<script …>` 줄을 직접 찾으므로 head에 줄을 추가해도 안전하다.

## 🔎 선생님 화면 · 문항을 학생 화면 그대로 (js/teacher/logQView.js · js/core/replay.js)

학생 상세 → 세션 기록 → [문항보기], 오답 목록에서 문항마다 `LogQView` 가 학생이 본 문제 화면(식 KaTeX · 그림 · 보기, 해설 없음)을 다시 그린다.
보기는 정답 초록 · 학생이 고른 오답 빨강.

- 기록(`users.logs`)에 그림 SVG 를 넣지 않는다 — users 문서 1MiB 한도. 대신 **씨앗(seed)** 으로 생성기를 다시 돌린다 (`withSeed(seed, fn)`).
- 좌표 10문제 : 문제를 만들 때 `withSeed(newSeed(), …)` 로 만들고 기록에 `cSeed · cLv(고른 단계 k) · choices · answerIdx` 를 남긴다.
  선생님 화면은 `coordReplay(rec)` 로 같은 문제를 만든다. **생성기 글을 바꾸면** 옛 씨앗이 다른 문제를 내므로, 문제 글이 기록과 다르면 씨앗 찾기로 넘어간다.
- 씨앗이 없는 예전 기록 : `replaySearch` 가 씨앗 1, 2, 3 … 을 돌려 문제 글 · 정답 · 학생 답이 기록과 같은 문제를 찾는다(조금씩 나눠 돌아 화면이 멈추지 않음).
  좌표는 찾는 동안 `GS.planeSVG` 를 빈 함수로 바꿔 빠르게 돈다. 예전 기록은 보기 순서가 없어 '순서가 다를 수 있다'는 안내가 붙는다.
- 기하학 : 새 기록에 `qTex · choices · answerIdx` 를 남긴다. 예전 기록은 `GEO_GENS` 로 씨앗 찾기.
- 모의고사 : 새 기록에 `graph` 를 남긴다. 그림이 없던 예전 기록은 `tryReconstructGraph` → 안 되면 그림이 있을 법한 문제만 생성기 씨앗 찾기.
- 새 문제 종류(탭)를 만들면 기록에 식·그림을 다시 그릴 재료(씨앗 또는 graph·qTex·choices)를 남기고 `LogQView` 에 분기를 하나 더한다.

## 📊 선생님 화면 · 학습 기록 모아 보기 (2026-12-25 · js/teacher/learningData.js · classOverview.js)

학생관리 탭 맨 위 `ClassOverview`(반 전체 : 먼저 살펴볼 학생 · 학생×영역 정답률 표 → 칸을 누르면 세부 유형과 틀린 문제)와
학생 상세 맨 위 `StudentSnapshot`(요약 문장 · 살펴볼 점 · 4주 달력 · 영역별 정답률). 기간은 7·14·30일, 바로 앞 같은 길이의 기간과 비교한다.

- **계산은 `learningData.js`(순수 함수), 그리기는 `classOverview.js`** 에만 둔다. 이미 불러온 `users.logs` 만 쓰고 Firestore 를 더 읽지 않는다.
  logs 는 50개까지만 남으므로(`LD_LOG_CAP`) 직전 기간이 잘렸을 수 있으면 비교를 보여 주지 않는다.
- 기준 : 색 80·60%(브리핑 메일과 같음), 5문항 미만은 색 없음(`LD_MIN_Q`), '먼저 살펴볼 학생'은 10문항 이상일 때만 판단(`LD_ALERT_Q`), 30일 넘게 쉰 학생은 아래 목록에만.
- **새 문제 유형·탭을 만들면** 기록에 `topic`(세부 유형)과 `meta.type`(영역)을 남긴다. 영역 이름이 아닌 유형 이름만 남기는 기록이면 `LD_HIGH_TOPIC`/`LD_MID_TOPIC` 에 추가.
  2026-12-25 이전 모의고사 기록에는 `topic` 이 없어 '세부 유형 기록 없음'으로 묶인다.
- 신호등(`analyzeStudent`)의 '며칠 전'은 앱을 연 날(`lastDate`)이 아니라 **마지막 학습 기록 날짜**다. 기록이 없으면 '기록 없음'(예전에는 100%·순항 중으로 보였다).
- 카드 안 버튼은 전역 `min-height:54px` 대신 `.ld` 규칙(`LD_CSS`)으로 높이를 준다.
- 검사 : `node tests/teacher-learning-data.test.cjs`

## 📝 모의고사 탭 · 시험지 모양 (2026-10-06 · js/student/mockExam.js `MockQBody`)

학생 모의고사 문항은 좌표 탭처럼 큰 글씨로, 수식은 KaTeX, 그림은 2021~2026 기출 모양으로 그린다.
**문제풀기 탭**(검정고시 연습 · 나눗셈 · 약수 모두)도 같은 `MockQBody` 를 쓴다. 나눗셈·약수는 글이 따로 없어 `practiceViewQ()`(student/practice.js)가 시험지 모양 문장과 가운데 큰 식(`bigTex`)을 만든다 (보기는 섞어 둔 `mcOpts` 순서로 넘기고, 채점 뒤에는 정답 초록 · 고른 오답 빨강).
선생님 화면(`LogQView` 모의고사·검정고시 연습 기록)과 학습지 탭 미리보기도 같은 `MockQBody` 를 쓴다. 기출 출처는 문항마다 `q._src` 에 한 번만 골라 둔다(다시 그릴 때 회차가 바뀌지 않게). 인쇄는 `examExtrasHTML(q)` · `examChoiceItems(q)`.

- **문제 글은 평문 그대로 둔다** (기록·인쇄·선생님 화면이 글자로 쓴다). 화면에서만 `toExamTex()`(js/math/examTex.js)가
  한글이 끊는 자리마다 수식 덩어리를 `$…$` 로 감싸고 ² · √ · a/b · ≤ · ∠ · ° 를 TeX 로 바꾼다. 대문자 이름은 바로 선 글씨, `AB=` 처럼 길이로 쓴 두 글자는 윗줄, 단위(cm·g·mg…)는 바로 선 글씨.
  평문으로 못 쓰는 것(순환소수 점, 연립방정식 중괄호)만 생성기가 `qTex` 를 따로 준다. 풀이(sol)도 같은 변환을 거친다.
  변환을 고치면 모든 생성기의 q·choices·sol 을 수백 번 돌려 `katex.renderToString(…,{throwOnError:true})` 오류가 0인지 확인한다.
- **그림은 `graph` 데이터 → `examFigSVG(q)`**. 좌표·함수 그림은 `js/ui/examFig.js`(`exfPlane` : 모눈·눈금 없이 필요한 점에만 점선과 큰 숫자, 겹치면 비킴),
  도형·통계·이야기 그림은 `js/ui/examFigShapes.js`(소인수분해 나뭇가지, 이동 거리 그래프, 평행선, 부채꼴, 회전체, 삼각형, 닮음, 원, 주머니, 메뉴판, 주사위…).
  **정답이 그림에 드러나면 안 된다** (원의 중심을 묻는데 중심 좌표를 쓰지 않는다, 원의 대칭이동은 처음 원만, 내분점 P 는 찍지 않는다).
  원(`circle`) 그림 : 지름 문제는 `graph.A·B` 로 두 끝 점과 'A(−3, 0)' 좌표 이름표를 그리고(원 선·축·O 와 겹치지 않는 자리를 고른다), 중심이 문제에 주어지면 `show:'center'` 로 중심에서 두 축으로 점선과 값을 쓴다. 중심·반지름을 묻는 문제는 원과 중심점만.
  모르는 graph 종류는 예전 `GraphPreview` 로 그린다. 새 그림 종류는 `EXAM_FIG` 에 함수 하나를 더한다.
- 문항에 `table:{head,rows,sumRow}`(도수분포표·줄기와 잎) · `box`(자료 상자, 숫자만이면 한 값씩 띄워 씀) · `boxUnit` · `choicePic:'ineq'`(보기를 ●/○ 수직선 그림으로) 를 쓸 수 있다.
  모의고사 기록에는 graph · choicePic · table · box · boxUnit · qTex 를 함께 남긴다 (선생님 화면이 그대로 다시 그린다).
- **중졸 생성기(js/generators/middle.js)는 기출 20문항 번호 순서**로 나뉘어 있다 (1 소인수분해 … 20 대푯값). 같은 유형도 이야기 목록
  (`MID_EXPR_STORIES` · `MID_TRIP_STORIES` · `MID_FREQ_STORIES` · `MID_COUNT_STORIES` · `MID_PROB_STORIES` · `MID_REP_STORIES`)에서 골라 매번 다르게 낸다. 이야기를 늘릴 때는 이 배열에 한 줄을 더한다.
- 중졸 기출 출처(`MID_Q_SPECIFIC`, js/core/examSource.js)는 2021-1회~2026-2회 12회분 문제지를 문항 번호별로 대조해 채웠다. 생성기 topic 이름과 같아야 출처가 붙는다.
- **고졸 13번(원) 기출 대조 (2026-10-30)** : 고졸 2021-1~2026-2 문제지 13번을 직접 확인했다. 원 관련은 중심+반지름(2022-1) · 원점을 지남(2021-1·2022-2) · x축 접함(2023-2) · y축 접함(2023-1) · x·y축 동시 접함(2024-1) · 지름 끝점(2021-2) · 원의 대칭이동(2025-1) · 직선과 원 한 점(2026-1·2026-2). 2024-2·2025-2 의 13번은 원이 아니다(집합 · 점의 대칭이동).
  그래서 문제풀이·모의고사 생성기에서 **기출에 없던 꼴은 뺐다** : `gen_circle_eq_mock` 은 '중심·반지름 → 방정식' 만(`genCircleQ('eq')`, 중심 읽기·반지름 읽기는 기하학 탭 퀴즈에만 남김), `gen_circle_line_rel` 은 '한 점에서 만날 때'만. `examSource.js` 의 원 관련 출처도 이 대조 결과로 바로잡았다.
  **원점을 지남 · x·y축에 동시에 접함도 넣었다 (2026-12-25)** — 이제 고졸 13번 기출의 원 꼴은 생성기에 모두 있다. `gen_circle_through_origin`(topic `원의 방정식(원점을 지남)`) · `gen_circle_both_axes`(topic `원의 방정식(두 축에 접함)`), `gen_circle_eq_mock` 이 여섯 꼴을(아래 '만나지 않을 때' 포함) 고르게 부른다. 출처는 topic 별로 나눠 붙는다.
  **'만나지 않을 때'는 되살렸다 (2026-12-25)** — 13번이 아니라 **2025-1회 12번**에 나온 꼴이다. `gen_circle_line_apart`(topic `직선과 원(만나지 않음)`, 자연수 a 의 최솟값 = r+1)로 따로 두어 출처가 12번으로 붙는다. '한 점에서 만날 때'(`gen_circle_line_rel`)와 합치지 말 것.
  원점을 지나는 원은 반지름이 정수인 중심만 쓴다 : (±3, ±4)·(±4, ±3) 또는 축 위의 점. 풀이는 (0, 0)을 식에 넣어 r² 을 바로 구한다(루트·거리 공식 없음).
  만능학습지 13번의 문제 종류 이름은 `원점을 지나는 원` · `x축·y축에 동시에 접함`. **옛 이름 `원점을 지남` 을 다시 쓰지 말 것** — 2026-10-30 이전 저장본에 남아 있는 값이라(지금은 '반지름 주어짐'으로 읽음) 되살리면 저장된 카드의 문제가 바뀐다. 다른 숫자를 넣으면 `originCenter` 가 가까운 꼴로 맞춘다. 검증 : `node tests/circle-exam-types.test.cjs`.
- **원의 방정식 그림 : 격자 있음 / 없음 (2026-11-20)** — '격자 없음'은 기출 13번 그림 그대로다. `js/ui/examFig.js` 의 `examFigSVG`(`circle`·`circle_line`)를 재사용한다(모눈·눈금 없이 중심에서 두 축으로 점선 + 값, 접점 문제는 직선이 원에 닿아 있음). 그림을 새로 그리는 코드를 따로 만들지 말고 이 함수를 쓸 것.
  만능학습지 13번은 문제마다 `그림 모양`(시험지 모양(격자 없음) / 격자 있음) 조건이 있고 `rand()` 가 섞어 낸다(옛 저장본은 grid 없음 → 격자 있음). 학생 좌표 응용 5는 시작 화면에서 [격자 있음 / 격자 없음 / 🎲 섞어서]를 고른다 — 섞기는 `start()` 에서 문제마다 true/false 를 정해 `options.circleGrid` 로 넘기므로 기록의 `cGrid` 로 그대로 다시 그려진다.
  격자 없음일 때 문제 글도 기출 문장("중심의 좌표가 (a, b)이고 반지름의 길이가 r인 / x축에 접하는 원의 방정식은?")으로 바뀌고, 중심·반지름 안내 글자는 그림에 쓰지 않는다(점선 값이 대신한다).
- **소급 적용 (2026-11-20)** : 이미 저장해 둔 학습지의 13번 카드에는 `그림 모양` 조건이 없다. `gedMigrateProblems`→`gedMigrateU13` 이 열 때 한 번 두 모양을 섞어 정해 넣고, 시험지 모양이 된 카드는 **글을 고쳐 둔 카드(override HTML)라도 `.fig` 그림만 바꾼다**(`gedSwapFig`). 조건 상자에서 `그림 모양`을 바꿀 때도 같다(다른 조건을 바꾸면 고친 글이 지워지는 기존 동작 그대로).
  새 조건·새 그림 모양을 만들 때는 이 방식(저장본에 값이 없으면 열 때 채우고 override 는 그림만 교체)을 따라야 작업대에서 편집하던 것이 깨지지 않는다.
  기하학 탭 `그래프 탐험 · ⭕ 원`(`CircleModule`)에도 [▦ 격자 있음 / ◯ 격자 없음(기출 그림)] 전환이 있다 — 없음은 `ExamPlaneBase`(얇은 축·x·y·O 만) + 검은 원 + 중심에서 두 축으로 점선과 값.
- **원과 직선의 접점은 기출의 세 갈래만 낸다 · 중심(a,b)을 따른다** (2026-11-20) : 직선 `x=k`(또는 `y=k`)와 원 `(x−a)²+(y−b)²=r²` 에서 k 를 묻는다. 중심이 (0,0)이면 기출 그대로 변수 이름이 a, 아니면 k.
  갈래(`ask`, 조건 상자 '[접점] 구할 것', 6가지) = ① 접할 때 **자연수 k**(x직선·y직선 모두. 두 접선 c0±r 중 자연수가 하나만 남을 때: 기출 2026-1·2회 13번 — 음수 갈래는 없다) · 접할 때 **최댓값/최솟값**(두 접선 중 큰/작은 쪽, 늘 가능) ② 서로 다른 두 점에서 만날 때 자연수(정수) k 의 **최댓값 = c0+r−1 / 최솟값 = c0−r+1**(2024-2회 11번 계열) ③ 만나지 않을 때 자연수 k 의 최솟값 = c0+r+1. 고른 갈래대로 그림의 직선이 그 답의 자리에 그려진다. 조건이 안 맞으면 같은 계열의 늘 가능한 갈래로 읽는다(P→최댓값 · N→두 점 최솟값).
  **그림에는 원의 중심에 점을 찍는다**(기출 그림 `circle_line` · 격자 그림 모두). 중심이 원점이 아니면 두 축으로 점선과 중심 좌표 값도 쓴다.
  **'k 의 값 중 큰 값/작은 값'처럼 답이 둘인 채 고르게 하는 꼴은 기출에 없어서 쓰지 않는다.** 고른 갈래가 하나의 답으로 정해지지 않는 중심·반지름이면(`tanEff`) ②로 바꿔 읽어 그림·문제·정답이 맞게 한다. `rand()` 는 유효한 갈래만 뽑는다(원점 6할).
  그림은 `circle_line` 의 `h,k,lbl`. 소급 : `gedMigrateU13Tangent` — 옛 값('큰 값'·'작은 값'·'양수 k'·'음수 k')은 모두 '접할 때 · 자연수 k' 로 옮긴다('양수 k'는 답이 같아 고친 글 유지, '음수 k'나 중심을 옮겨 글까지 고친 옛 카드는 옛 문장을 걷어 내고 새로 그린다).
  **[🔀 다시 섞기]에서 원의 방정식은 종류·직선 방향·구할 것·그림 모양(격자 있음/없음)을 모두 섞는다** — `gedPickSpread` 가 선택 조건 전부(`sig.sec`)를 고르게 뽑고, 유형 플래그 `gridMix:true` 인 유형은 그림 모양을 절반씩 따로 배정한다(글을 고친 카드는 그림만 교체, 예제는 그대로).
- **유형의 `keepEdits:[조건…]` 플래그 + `gedMergeEdited`** (2026-11-21) : 글을 고쳐 둔 카드에서 `keepEdits` 에 든 조건(13번은 ask·dir·a·b·r)을 바꾸면 고친 글을 지우지 않고, 카드를 문제 글·그림·보기·풀이·정답 단위로 나눠 **고치지 않은 부분만** 새 조건의 글로 갈아 끼운다(고친 부분 = 바뀌기 전 조건으로 만든 글과 다른 부분, 문항 번호는 유지). 구조를 못 읽으면 예전처럼 고친 글을 걷어 낸다. 고친 글의 문장이 새 조건과 어긋날 수 있으니 [↩ 되돌리기]로 복원 가능.
- **유형의 `fix(params,changedKey)` 훅** : 조건 상자에서 한 조건을 바꿀 때 다른 숫자를 맞춰 주는 규칙(`onParam` 이 부른다). 13번은 '구할 것'(ask)을 고르면 직선과 같은 방향의 중심 좌표를 가장 가까운 값으로 맞춰 고른 갈래가 그대로 나오게 한다(안 맞추면 다른 갈래 "최댓값"으로 바뀌어 읽힌다). 숫자 칸을 직접 고칠 때는 사용자가 쓴 숫자를 지킨다.
- **`ovRef`(고쳐 둔 글 보관)는 첫 렌더 전에 채운다** — useEffect 로 채우면 펼쳐진 학습지가 고친 글 대신 새로 만든 글로 먼저 그려지고, 그 위에서 고치면 저장된 글이 덮인다.
- **원의 방정식 문제풀이는 반지름이 늘 정수이고, 루트·거리 공식(원점과 직선 사이의 거리, 두 점 사이 거리)으로 구하지 않는다** (2026-10-30). 지름 끝점 문제는 가로·세로로 나란한 두 점만 써서 '지름÷2'로 구하고, 해설에도 √ 를 쓰지 않는다. 원을 새로 만들 때 이 규칙을 지킬 것.
- 검증 : 모든 중졸·고졸 생성기를 300회씩 돌려 보기 4개 · 중복 없음 · 정답 번호 · NaN · KaTeX 오류 · 그림 생성 실패가 0인지, 위 '표기 도우미' 정규식(1x·+0)이 걸리지 않는지 본다.

## 🔤 그림 글자·수식이 잘리거나 깨지지 않게 (2026-12-26)

- **그림 글자 자리는 손으로 숫자를 맞추지 말고 `GS.labelPlacer(W,H)`(js/worksheet/gedCore.js) 에 맡긴다.** 축·곡선·점·이미 놓은 글자를 알려 주고(`line`·`curve`·`dot`·`block`) 후보 자리를 넘기면(`place`) 가장 덜 겹치고 그림 밖으로 안 나가는 자리를 고른다. 글자 너비는 `GS.textW(글자,크기)`, 점 둘레 후보는 `GS.around`. `planeSVG` 와 `exfPlane` 이 이 방식이다.
- `planeSVG` 의 `text` : 축 위 값은 `ax:'x'|'y'`(반대편에 두려면 `flip`), 자리를 꼭 지켜야 하면 `fixed:true`. 표시가 없으면 근처로 옮겨질 수 있다.
- 도형 그림(`_sv`, examFigShapes.js)은 글자가 틀을 넘으면 viewBox 를 스스로 넓힌다. 길이 표시는 `_dimArc` 가 글자 너비만큼 선에서 띄운다.
- 그래프 탐험의 점(`Dot`, primitives.js)에는 `W`·`H` 를 넘긴다(오른쪽·위 끝에서 좌표 글자가 잘리지 않게). 축 위의 값 0 은 쓰지 않는다.
- **평문 수식(문제 글·보기·풀이·내 답)을 화면에 보일 때는 `plainMathHtml(글)`**(js/math/examTex.js), `qTex` 가 있으면 `examHtml(qTex)`. `{q.qTxt}` 처럼 그대로 찍으면 `√((x₂−x₁)²…)` 가 글자로 보인다.
- 수식은 쉼표·화살표에서 나뉘어 줄이 바뀌고, 짧은 수식과 뒤 조사는 한 덩어리로 붙는다. 단위 앞(`a cm`), 줄기와 잎의 잎 사이 간격도 `toExamTex` 가 지킨다.
- **`index.html` head 의 KaTeX `<script>` 에 `defer` 를 붙이지 말 것** — 병합 중에 한 번 되살아나 첫 화면 수식이 글자로 나왔다.
- 상대도수 문제는 전체가 20·25 일 때만 낸다(나누어떨어지지 않는 긴 소수가 표에 찍혔다). 공집합은 `∅`(`{∅}` 아님).
- 검사 : `node tests/figure-labels.test.cjs` (모든 그림의 글자 잘림·겹침 · 긴 소수 · defer). 그림이나 생성기를 고치면 돌린다.

## 🖨 시험지 인쇄창 (js/ui/examPaper.js)

모의고사 문제지 · 오답 문제지 · 회차 인쇄는 모두 `openExamPaper({title,meta,cols,fs,showAns,ansToggle,items})` 를 쓴다. 화면마다 인쇄 HTML 을 따로 만들지 말 것.
- 문제 글·보기·풀이는 `paperText()`(KaTeX), 그림·표·자료 상자는 `paperFig()`/`examExtrasHTML()` 로 만든다. 평문을 그대로 찍으면 `x<3` 의 `<` 뒤가 태그로 읽혀 글이 사라진다.
- 글꼴이 다 온 뒤(`document.fonts.ready`) 쪽을 나누고 인쇄한다. 정해진 시간만 기다렸다 `print()` 하면 수식 기호가 빈다.
- 2단은 쪽마다 왼쪽 단을 다 채우고 오른쪽 단으로 간다.

## 📐 학생 기하학 탭 수식 (js/student/explore.js · js/math/expr.js)

- 생성기(`generators/high/explore.js`)의 `q`·`choices`·`sol` 은 기록·선생님 화면·인쇄에 **글자 그대로** 쓰이므로 `$` 를 넣지 않는다.
  학생 화면에서 그릴 때만 바꾼다 : 문제는 생성기의 `qTex`(`$…$` 섞인 글), 보기·정답은 `geoTex()`, 풀이 줄은 `inlineGeoTex()` → `TexHtml`(autoMathHtml·KaTeX).
- 새 기하 생성기를 만들면 `qTex` 도 함께 넣는다(없으면 예전 `QText` 로 그린다). 그래프 안 직선 이름표는 `_pl` 로 적는다(`-1x` 방지).

## 🛡 앱 멈춤 대비 (2026-10-02 · 크롬 앱 설치 학생 "가끔 멈춤")

- `js/app.js` `AppErrorBoundary` : 화면 오류로 React 가 전체를 지우면 하얀 화면이 남는다 → [다시 열기] 화면으로 바꾼다. **최상위 렌더를 이 경계로 감싼 채 둘 것.**
- `js/app.js` `withTimeout(loadUser, 15000)` : 첫 불러오기가 끝나지 않으면 '불러오는 중'에서 멈춘다 → 15초 뒤 [다시 시도] 화면.
- `sw.js` : 네트워크 우선이되 `NET_WAIT`(6초) 안에 응답이 없고 받아 둔 사본이 있으면 사본을 먼저 보여 준다. 캐시 이름(`taechung-v3`)을 바꾸면 옛 캐시는 activate 때 지워진다.
- `index.html` head : Firestore `experimentalAutoDetectLongPolling` — 기본 연결이 막히는 망에서 저장·불러오기가 끝나지 않던 문제 대비. (head 는 번들 밖이라 직접 고친다)
- **휴대폰 [뒤로 가기]** (`js/student/dashboard.js`) : 방문 기록에 가드 칸을 두고 popstate 를 받는다. 홈이 아닌 탭 → 홈, 홈 → '앱을 나가시겠습니까?' [네] 때만 나감.
  문제풀기 세션 중에는 `practice.js` 의 자체 처리에 맡긴다.
  크롬은 사용자 동작 없이 pushState 하면 **그 직전 칸**을 뒤로 가기에서 건너뛴다(history intervention). 그래서 **popstate 안에서는 절대 칸을 쌓지 않고**,
  화면을 눌렀다 뗄 때(`pointerup`·`click`)만 바닥 위로 `KEEP`(2)칸을 채운다. 칸 번호는 `history.state.yhIdx`.
  (2026-10-02 : 다른 화면 → 뒤로 → 홈 → 뒤로 하면 앱이 꺼지던 버그가 popstate 안 pushState 때문이었다)
  설치 앱이 `window.close()` 로 안 닫히는 기기는 [네] 뒤에 '한 번 더 누르면 나간다'는 안내를 띄운다.
- 학생 접속 표시(`onlineStatus`) 30초 쓰기는 앱이 뒤로 가 있을 때(`document.hidden`) 멈추고, 다시 보일 때 한 번 쓴다.
- 첫 화면 속도 : 브라우저가 실행 때마다 Babel 로 번들을 변환하던 부담은 미리 변환으로 없앴다(2026-12-25, 위 '미리 변환하기' 참고).
  아직 남은 부담 : Tailwind 를 브라우저에서 실행하고(`cdn.tailwindcss.com`), 인쇄 때만 쓰는 html2canvas·jsPDF 도 처음에 함께 받는다.

## 📁 작업 범위 — 이 저장소 안에서만 (2026-09-11 ~)

태청야학 수학반 관련 산출물은 **코드든 문서든 모두 이 저장소(`dailymath_taechungyahak/`) 안에서만**
만들고, 고치고, 분류한다. OneDrive `태청야학` 폴더 등 저장소 밖에는 새 파일을 만들지 않는다.
(기존 hwpx/pdf/xlsx 원본 자료는 **읽기 전용 참고 자료**로만 열어 본다.)

```
dailymath_taechungyahak/
├── js/                      앱 소스 (계층별 폴더 — 위 "js/ 폴더 구조" 참고)
│                            고친 뒤 반드시 scripts_rebuild_index.py 실행
├── index.html               js/ 의 번들 결과물 (직접 편집 금지)
├── scripts_rebuild_index.py js/ → index.html (묶기 + 미리 변환)
├── scripts_compile_app.cjs  위 스크립트가 부르는 변환기 (직접 실행하지 않음)
├── automation/              저장소 밖(Google Apps Script)에서 도는 자동화 — 붙여 넣어 쓰는 원본
│   ├── dailyBriefing.gs     매일 8~9시 학습 브리핑 메일 (README.md 에 설치법)
│   └── templates/           다른 교사에게 공유하는 일반판 (구글 시트 기록 → 아침 메일)
│       ├── dailyMailTemplate.gs   붙여 넣는 기본 틀 — 함정 5가지를 막아 둔 판
│       ├── guide.src.html         공유용 안내 페이지 원본 ({{CODE}} 자리에 위 .gs 가 들어간다)
│       └── guide.html             조립된 안내 페이지 (Artifact 로 게시)
└── 커리큘럼_2026-2학기~2027-1학기/   수업 운영 문서
    ├── 01_수학반 커리큘럼_2026.09-2027.04.md   9월~4월 주차별 계획 · 90분 운영 표준
    ├── 02_학생 성장지표 설계서 및 기록양식.md   학생용 5지표 · ★판정 기준 · 기록 양식
    └── 03_학생 성장카드.html                    학생 배부용 A4 카드 (브라우저에서 Ctrl+P)
```

새 문서를 만들 때도 위 트리의 알맞은 폴더에 넣는다. 학기·연도가 바뀌면
`커리큘럼_<학기>/` 형태로 폴더를 하나 더 만들어 분류한다.

## 🔒 공개 저장소 원칙 — 실명은 커밋하지 않는다

이 저장소는 **public**이고 GitHub Pages가 켜져 있다. 그래서 커밋되는 커리큘럼 문서는
학생명을 **A~J 코드**로 바꾼 **공개본**이고, 실명과 개인별 관찰 내용이 든 원본은
`커리큘럼_<학기>/_비공개/` 에만 둔다 (`.gitignore` 로 제외됨. 대조표는 담당 교사가 보관).

- 문서를 고칠 때는 **`_비공개/` 원본을 먼저 고치고**, 실명을 코드로 치환한 사본을 공개 경로에 덮어쓴다.
- `04_...html` 을 고친 뒤에는 PDF를 다시 뽑는다:
  ```bash
  "/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu \
    --no-pdf-header-footer --print-to-pdf="<절대경로>.pdf" "file:///<절대경로>.html"
  ```
  A4 한 장에 `.page` 하나가 들어가야 한다(9쪽). 넘치면 print 미디어의 `zoom` 을 0.01씩 낮춘다.
- **학생 이름을 코드에 하드코딩하지 않는다.** `curriculum.html` 의 학생 명단은 Firestore
  (`curriculumBoard/2026-2027`)에만 저장되므로 저장소에는 남지 않는다.

## 📬 아침 학습 브리핑 메일 (automation/)

브리핑을 보내는 길은 **`dailyBriefing.gs` 하나**다(아래 두 번째 항목 참고). 다만 보고서 조립 로직은 `build_briefing.py` 에도 같은 모양으로 남아 있다. 둘이 만드는 메일 본문은 같아야 하므로
**보고서 내용을 고칠 때는 `dailyBriefing.gs` 와 `build_briefing.py` 를 함께 고친다** (한쪽만 고치면 설치 방식에 따라 다른 메일이 간다).
- `automation/dailyBriefing.gs` — 구글 서버에서 도는 Apps Script. 컴퓨터가 꺼져 있어도 온다. 선생님이 붙여 넣어야 설치된다.
- `automation/build_briefing.py` — **수동 확인용**. 예전에는 Claude 앱 예약 작업이 이 결과를 Gmail로 보냈으나, 2026-09-19 부터 쓰지 않는다: 클라우드 예약 작업이 저장소에서 내려받은 코드를 실행하려 하면 자동 승인 분류기가 `Code from External` 로 차단한다. **아침 발송 경로는 `dailyBriefing.gs` 하나다.**

`automation/dailyBriefing.gs` 는 앱 번들(`index.html`)에 들어가지 않는다. 선생님이 script.google.com 에 붙여 넣어
돌리는 Google Apps Script 원본이다. **여기를 고쳐도 자동으로 반영되지 않으므로**, 고친 뒤에는 선생님께 다시 붙여 넣기를 안내한다.

- Firestore REST(공개 apiKey)로 `math_logs`(date ≥ 8일 전)와 `users`(mask: name·role·lastDate)만 읽는다.
  `users` 를 mask 없이 읽으면 logs 배열까지 받아 무거워진다.
- 받는 주소는 `Session.getEffectiveUser().getEmail()` — **메일 주소를 코드에 적지 않는다**(공개 저장소).
- 보고서 조립은 `buildBriefing_(logs, students, now)` 순수 함수. 수정 후에는 브라우저에서 `UrlFetchApp`/`Utilities` 를
  흉내 내고 이 함수를 실제 기록으로 돌려 '기록 있는 날'과 '데이터 없음' 두 경우를 모두 확인한다.
- `automation/build_analysis.py` — **누적** 분석 보고서(필요할 때만 수동 실행). `build_briefing.py` 의
  데이터 읽기·HTML 조각을 그대로 가져다 쓰므로, 그쪽 함수 이름을 바꾸면 여기도 깨진다.
  영역 이름 → 검정고시 문항 번호 대응은 `AREA_MAP` 에 있다(`meta.type` 값이 늘면 여기에도 한 줄 추가).
- 앱에서 새 기록 종류를 만들 때 `math_logs` 에 `studentName · date · type · questions[{isOk, meta.type}] · totalSec` 를
  같은 모양으로 남기면 브리핑에도 자동으로 잡힌다.

- `automation/monthlyReport.gs` — **월간 기록지**(매월 1일 8~9시, 지난달). 브리핑과 같은 프로젝트의 두 번째 파일로 붙여 넣고
  `dailyBriefing.gs` 의 `CONFIG`·`me_`·`bcc_`·`fetchLogsSince_`·`fetchStudents_`·`shell_`·`kpi_` 등을 그대로 쓴다 — **그쪽 함수 이름을 바꾸면 월간도 깨진다.**
  보고서는 순수 함수 `buildMonthly_(logs, students, {from,to,partial}, now)`. 앱 분석 기준(유휴 3분·망설임 8/30초·강점 90/보충 80)을 옮겨 두었으므로
  `js/core/logMetrics.js`·`js/teacher/analysisEngine.js` 기준을 바꾸면 여기도 고친다. 추천 영역 목록은 `MONTHLY_AREAS`(앱 메뉴와 맞출 것).
- **예약(트리거)은 코드가 스스로 건다** (`ensureTrigger_`). 2026-09-18 : "직접 누르면 오는데 아침엔 안 온다" —
  설치 단계에서 예약 걸기를 건너뛴 것이 원인이었다. 공유용 템플릿도 같은 구조다.
  `removeTrigger` 는 `AUTO_OFF` 속성을 남겨 일부러 끈 예약이 되살아나지 않게 한다.
- 공유용 안내(`templates/guide.html`)는 `dailyMailTemplate.gs` 를 그대로 끼워 넣어 조립한다.
  템플릿을 고치면 안내 페이지도 다시 조립·게시해야 둘이 어긋나지 않는다.

## 🪪 학생 이름 바꾸기 — 이름이 곧 계정 id다 (js/core/db.js · js/teacher/studentDetail.js)

`users` 문서의 **id 가 학생 이름**이고, `math_logs` 등 다른 컬렉션은 `studentName` 문자열로 그 이름을 가리킨다.
그래서 이름을 한 군데만 고치면 기록·피드백·숙제가 옛 이름에 남아 흩어진다.

- `renameUser(old, new, onStep)` 가 한 번에 옮긴다 : `users` 문서 이동 → `math_logs`/`feedback`/`studentFeedback` 의
  `studentName` → `homework` 의 `assignedTo`·`completedBy` 배열 → `sessionEdits`(문서 id 가 `이름_날짜_시각`) →
  `onlineStatus` → `teacherSettings/folders` 의 학생 id.
- **옛 이름 자리에는 표지판**(`{renamedTo:'새 이름'}`)만 남긴다. `resolveUser()` 가 이 표지판을 따라가므로
  **학생은 다시 로그인하지 않아도 되고**(app.js 가 `yakHakUser2` 와 `yakHakSavedSession_<이름>` 을 새 이름으로 옮긴다),
  옛 이름으로 로그인해도 새 계정으로 들어온다. `saveUser` 도 표지판을 따라가므로 앱을 켜 둔 채 이름이 바뀌어도
  표지판 위에 기록이 덮어써지지 않는다.
- `voiceMsgs` 의 `from`/`to` 도 옮긴다(음성 피드백).
- **새 컬렉션에 학생 이름을 저장하면 `renameUser` 에도 한 줄 추가할 것.** 안 그러면 그 자료만 옛 이름에 남는다.
- 선생님 화면 : 학생 상세 → `✏️ 이름` 칸 → [이름 수정].
- `loadUser(name,{throwOnError:true})` : 통신 실패와 '계정 없음'을 구분한다. app.js 는 통신 실패 때
  로그아웃시키지 않고 **[다시 시도]** 화면을 보여 준다 (로그인 상태는 localStorage 에 그대로 있다).

## 🎙 음성 피드백 (js/ui/voiceMsg.js)

- **Firebase Storage 를 쓰지 않는다** — 2026-02-03 부터 무료(Spark) 요금제에서는 Storage 버킷에 접근할 수 없다.
  녹음을 opus 24kbps 로 만들어 base64 로 `voiceMsgs` 문서 하나에 담는다(60초 ≈ 240KB, 문서 한도 1MiB).
- `feedback`·`studentFeedback` 문서에는 `voiceId`·`voiceSec` 만 둔다 → 목록을 읽을 때 음성까지 받지 않는다. 재생할 때 내려받는다.
- 길이 `VOICE_MAX_SEC`(60), 보관 `VOICE_KEEP_DAYS`(30). 선생님 화면을 열면 `purgeExpiredVoices()` 가 하루 한 번
  `expiresAt` 이 지난 음성을 완전히 지운다(글 피드백은 남고, 재생 칸에 '지워진 음성'으로 나온다). 💾 로 휴대폰에 저장할 수 있다.

## ✍️ 필기 숫자 인식 시험판 (js/teacher/handwritingLab.js) — 교사 화면 `필기인식` 탭

- TensorFlow.js(cdnjs) 를 탭을 열 때만 불러오고, 처음 한 번 MNIST 2만 장으로 그 브라우저에서 학습해 IndexedDB 에 저장한다.
- `m.fit` 에 **`yieldEvery:'never'`** 를 꼭 둔다. 기본값은 rAF 로 쉬는데 창이 가려지면 rAF 가 멈춰 학습이 0% 에서 멈춘다.
- 확신도 70% 미만 글자가 하나라도 있으면 자동 채점하지 않고 '선생님 확인'으로 돌린다. 학생 화면에는 아직 붙이지 않았다.

## 🔔 휴대폰 알림 (js/ui/push.js · sw.js · worker/)

- 서버는 Cloudflare Worker `taechung-push` (daily-bible-reading 과 같은 방식, 같은 Cloudflare 계정). 설치·배포는 `worker/README.md`.
- 앱은 저장 직후 `pushNotify(kind, docId)` 만 부른다 : 학생 의견 `studentFeedback`→선생님, 피드백 `feedback`→그 학생, 공지 `notice`→학생 전체.
  **새로 알림이 필요한 저장 지점이 생기면 이 한 줄을 붙이고, 서버 `KINDS` 에도 종류를 추가**한다.
- **선생님 캐릭터 알림 (2026-12-28)** : 학생이 받는 피드백·공지와 [테스트]는 `sw.js` 의 `pushView` 가 '수학 선생님이 할 말 있대요~' + `assets/push/` 그림으로 띄운다. 서버가 보내는 **제목**으로 구분하므로 `worker/src/index.js` 의 제목을 바꾸면 `sw.js` 의 `TEACHER_PUSH` 도 바꾼다(`node tests/push-teacher.test.cjs`). 서버 재배포는 필요 없고, 학생이 앱을 한 번 열면 새 `sw.js` 가 들어간다.
  아이폰 웹 푸시는 알림 그림(icon·image)을 지원하지 않아 앱 아이콘만 나온다 → 제목 앞 이모지로 대신한다. 안드로이드 `badge` 는 투명 바탕 + 흰색 그림이어야 한다.
- 서버가 Firestore 문서를 직접 읽어 대상을 정하므로 임의 문구 알림은 불가. 잠금 화면용이라 본문은 싣지 않는다.
- 구독은 이름으로 대상을 고르므로, 이름이 바뀌면 `PushCard` 의 `pushRefresh` 가 다음 접속 때 새 이름으로 다시 등록한다.
