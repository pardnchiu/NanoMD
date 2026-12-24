# NanoMD - 문서

최종 업데이트: 2026-12-24

> [README](./README.ko.md)로 돌아가기

## 사전 요구 사항

- ES2022, RegExp lookbehind, `\p{L}`을 지원하는 브라우저: Chrome, Edge, Firefox, Safari 16.4+
- Node에서 ESM 빌드를 사용하려면 Node.js 22 이상. Node와 Workers에는 `Parse()`와 `html()`만 필요하며 DOM은 필요 없음
- Mermaid, KaTeX, Chart.js, highlight.js를 활성화할 때는 `cdn.jsdelivr.net`에 대한 네트워크 접근 필요(직접 호스팅하려면 `Init()`으로 URL을 재정의)
- 소스에서 빌드하려면 Node.js 22 이상

## 설치

### CDN (IIFE)

```html
<script src="https://cdn.jsdelivr.net/npm/@pardnchiu/nanomd@2.0.15/dist/parser.js"></script>
```

스크립트는 전역 `MDParser`를 노출하고, 같은 디렉터리의 `parser.css`를 `<head>`에 삽입합니다.

### npm (ESM)

```bash
npm i @pardnchiu/nanomd
```

```javascript
import { MDParser } from "@pardnchiu/nanomd";
```

`dist/parser.esm.js`는 이름 있는 내보내기(`Parse`, `Init`, `Refresh`, `OnCopyClick`...)도 제공합니다. 번들러는 `import.meta.url`을 다시 쓰므로, 자동으로 로드되는 `parser.css`를 찾지 못하면 직접 가져오세요:

```javascript
import "@pardnchiu/nanomd/parser.css";
```

### 소스에서

```bash
git clone https://github.com/pardnchiu/NanoMD.git
cd NanoMD
npm install
npm run build:once
```

`build:once`는 타입 검사를 한 뒤 `dist/parser.js`(압축된 IIFE), `dist/parser.debug.js`(비압축 IIFE), `dist/parser.esm.js`(ESM), `dist/types/`(`.d.ts`), `dist/parser.css`를 생성합니다. `npm run build`는 `src/parser/*.ts`와 `src/sass/*.scss`를 감시하며 다시 빌드합니다.

## 설정

### Init 옵션

`Init(options, endpoint)`는 파싱 옵션을 설정하고 외부 의존성을 로드합니다. 반환된 Promise는 모든 의존성이 로드되면 resolve됩니다.

| 옵션 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `indent` | `number` | `4` | 탭의 열 너비로, 중첩 목록과 코드 블록 정렬에 사용 |
| `fileEndpoint` | `string` | `""` | 파일 경로를 클릭했을 때 요청할 URL. `{filepath}`는 인코딩된 경로로 치환됨(예: `http://localhost:3000/v1/file/open?path={filepath}`). 설정하지 않았거나 `{filepath}`가 없으면 경로는 일반 텍스트로 렌더링(인라인 코드 안의 경로는 `<code>` 유지) |
| `hashtagEndpoint` | `string` | `""` | `#tag`의 링크 대상. `{tag}`는 `#`를 뺀 인코딩된 태그로 치환됨(예: `/tags/{tag}`). 설정하지 않았거나 `{tag}`가 없으면 `#tag`는 일반 텍스트로 렌더링 |
| `parseHeading` | `boolean` | `false` | `true`이면 제목을 `<h1 class="md-h1">`~`<h6 class="md-h6">`로, 그렇지 않으면 `<span class="md-h1">`~`<span class="md-h6">`로 렌더링. 불리언 `true`일 때만 활성화 |
| `enable.mermaid` | `boolean` | `false` | Mermaid를 로드해 ` ```mermaid ` 블록을 렌더링 |
| `enable.latex` | `boolean` | `false` | KaTeX(JS와 CSS)를 로드해 ` ```math `와 `$...$`를 렌더링 |
| `enable.highlight` | `boolean` | `false` | highlight.js를 로드해 코드 블록을 하이라이트 |
| `enable.chartjs` | `boolean` | `false` | Chart.js를 로드해 ` ```chartjs ` 블록을 렌더링 |

### 의존성 URL

두 번째 인수로 원하는 의존성 URL을 재정의할 수 있으며, 나머지는 `DEFAULT_ENDPOINT`로 대체됩니다:

| 키 | 기본값 |
|---|---|
| `mermaidjs` | `https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.min.js` |
| `katexjs` | `https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js` |
| `katexcss` | `https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css` |
| `highlightjs` | `https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@11.12.0/highlight.min.js` |
| `chartjs` | `https://cdn.jsdelivr.net/npm/chart.js@4.5.1/dist/chart.umd.min.js` |

KaTeX는 CSS 안에서 글꼴을 상대 경로로 참조하므로, 직접 호스팅할 때는 `fonts/`를 `katex.min.css` 옆에 두고 `katexjs`와 `katexcss`가 같은 버전을 가리키도록 하세요.

### 스타일

| 항목 | 설명 |
|---|---|
| 컨테이너 | 스타일은 `class="nanomd"`가 있는 요소 안에서만 적용 |
| 다크 모드 | 기본적으로 `prefers-color-scheme`을 따름. `data-mode="dark"`는 다크, `data-mode="light"`는 라이트를 강제 |
| 부모 채우기 | `data-fill="1"`은 컨테이너를 절대 위치로 배치해 가장 가까운 위치 지정 조상을 가득 채움 |
| 의존성 블록 | Mermaid / math / chartjs 블록은 `Refresh`가 렌더링하기 전까지 일반 코드 블록만 표시. 성공하면 래퍼에 `data-rendered`가 붙고 대신 다이어그램, 수식, 차트를 표시 |
| 표 | 표는 내용에 맞춰 크기가 정해지고, 셀은 `40rem`에 도달하면 줄바꿈. 컨테이너보다 넓은 표는 `md-table-wrap` 안에서 가로 스크롤 |
| 글꼴 크기 | 제목 `1.75rem`~`0.875rem`, 목록·인용·alert `1rem`, 표와 각주 영역 `0.875rem`, 인라인 코드 `0.875rem`(표 안에서는 `0.75rem`), 코드 블록 `0.75rem`. 문단은 `.nanomd`의 글꼴 크기를 상속하고, `del`, `b`, `strong`, `i`, `em`, `mark`는 부모를 상속하며, `sub`와 `sup`은 `smaller`를 사용. `kbd`와 `small`은 `0.8em` |
| 목록 | 중첩 목록 마커는 깊이에 따라 바뀜: `ul`은 disc, circle, square, `+`, `-`, `>`, `ol`은 decimal, upper-alpha, lower-alpha, upper-roman, lower-roman, `>`. 작업 항목에는 마커를 표시하지 않음 |
| 테마 변수 | `.nanomd`에서 `--text`, `--accent`, `--code-bg`, `--mark`, `--alert-note` 같은 CSS 변수를 재정의 |

## 사용법

### 기본: Markdown 렌더링

```html
<div id="preview" class="nanomd"></div>

<script src="https://cdn.jsdelivr.net/npm/@pardnchiu/nanomd@2.0.15/dist/parser.js"></script>
<script>
  const preview = document.getElementById("preview");
  preview.innerHTML = MDParser.Parse("# Hello\n\nThis is **NanoMD**.").html();
</script>
```

### 기본: Node.js에서 HTML 출력 (SSR)

```javascript
import { MDParser } from "@pardnchiu/nanomd";

const html = MDParser.Parse("## Title\n\n- [x] Done\n- [ ] Todo").html();
console.log(html);
```

Node에는 DOM이 없으므로 `Init()`은 `indent`, `fileEndpoint`, `hashtagEndpoint`, `parseHeading`만 설정하고 아무것도 로드하지 않으며, `Refresh()`는 즉시 반환합니다.

### 고급: Mermaid, KaTeX, Chart.js, 하이라이트 활성화

```javascript
import { MDParser } from "@pardnchiu/nanomd";

const preview = document.getElementById("preview");

function render(markdown) {
  preview.innerHTML = MDParser.Parse(markdown).html();
  return MDParser.Refresh(preview);
}

render(source);
MDParser.Init({ enable: { mermaid: true, latex: true, highlight: true, chartjs: true } })
  .then(() => render(source))
  .catch((err) => console.error(err.message));
```

의존성 로드에 실패하면 Promise는 `[Unavailable] <url>: failed to load`로 reject됩니다. 로드되지 않은 의존성의 블록은 일반 코드 블록만 표시합니다.

### 고급: 디바운스를 적용한 실시간 미리보기

```javascript
const input = document.querySelector("textarea");
let timer;

input.addEventListener("input", () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    preview.innerHTML = MDParser.Parse(input.value).html();
    MDParser.Refresh(preview).catch((err) => console.error(err.message));
  }, 300);
});
```

### 고급: AST를 다른 렌더러에 넘기기

```javascript
const ast = MDParser.Parse(source);
const nodes = ast.json();
await fetch("/render", { method: "POST", body: JSON.stringify(nodes) });
```

`json()`은 일반 `BlockNode[]` 형태의 깊은 복사본을 반환합니다. `html()`이 없고, `undefined` 필드는 제거되며, 수정해도 `ast`에는 영향을 주지 않습니다.

### 고급: 해시태그 링크

```javascript
MDParser.Init({ hashtagEndpoint: "/tags/{tag}" });
preview.innerHTML = MDParser.Parse("Release notes #nanomd #中文").html();
```

`#tag`와 전각 `＃tag`는 `<a class="md-link md-hashtag" href="/tags/nanomd">#nanomd</a>`가 됩니다. 태그에는 모든 문자 체계의 문자, 숫자, 결합 기호, `_`를 쓸 수 있습니다. 문자, 숫자, `_`, `&`, `#`, `/` 바로 뒤의 `#`(`a#b`, `&#123;`, URL 프래그먼트 등)는 태그가 아니며, 코드·수식·링크 텍스트 안의 `#`나 `\#`로 이스케이프된 것도 태그가 아닙니다.

### 고급: 복사 버튼 피드백

클릭 후 `Refresh()`는 `pre`에 `success` 또는 `error`를 1초 동안 추가합니다. 그러면 `parser.css`가 버튼 레이블을 `copy`에서 `copied`로 바꾸고 코드 배경을 전환합니다. 그 위에 직접 작성한 코드를 실행하고 싶을 때만 `OnCopyClick`을 등록하세요:

```javascript
MDParser.OnCopyClick((success, pre) => {
  if (!success) showToast("Copy failed");
});
```

## Chrome 확장 프로그램

[NanoMD 확장 프로그램](https://chromewebstore.google.com/detail/nanomd/pdklinlfmpobpakengplkhbbneaamijd)은 이 파서로 Chrome에서 로컬 Markdown 파일을 렌더링하며, 코드가 필요 없습니다.

1. Chrome 웹 스토어에서 설치합니다.
2. `chrome://extensions`를 열고 NanoMD의 **세부정보**를 클릭한 다음 **파일 URL에 대한 액세스 허용**을 켭니다. 이 옵션을 켜기 전까지 Chrome은 확장 프로그램이 `file://` 페이지에 접근하지 못하게 하며, 파일은 일반 텍스트로 남습니다.
3. `.md` 또는 `.markdown` 파일을 Chrome으로 끌어다 놓거나 해당 `file://` 경로를 엽니다.

| 동작 | 결과 |
|---|---|
| 편집 | 왼쪽 편집기에 원본이 표시되고, 오른쪽 미리보기는 입력이 멈추고 200 ms 후에 다시 렌더링 |
| 렌더링 | Mermaid, KaTeX, Chart.js, code-prettify는 CDN이 아니라 확장 프로그램 패키지에서 로드 |
| `Cmd/Ctrl + S` | 첫 저장 시 저장 위치를 묻고, 같은 탭에서의 이후 저장은 그 파일을 덮어씀. 탭 제목의 `●`는 저장하지 않은 변경 사항을 표시 |

확장 프로그램은 자체적으로 요청을 보내지 않으며 데이터도 저장하지 않습니다. [개인정보 처리방침](https://nanomd.pardn.io/chrome-extension-privacy)을 참고하세요.

## API 레퍼런스

### 내보내기

| 이름 | 시그니처 | 설명 |
|---|---|---|
| `MDParser` | 네임스페이스 | 아래의 모든 내보내기. IIFE의 전역 이름 |
| `Parse` | `(content: string) => AST` | Markdown을 AST로 파싱 |
| `AST.html` | `() => string` | 이스케이프와 원시 HTML 정제를 거쳐 AST를 HTML 문자열로 렌더링 |
| `AST.json` | `() => BlockNode[]` | 노드의 깊은 복사본을 `AST` 프로토타입 없이 일반 JSON 데이터로 반환 |
| `Init` | `(options?: InitOptions, endpoint?: DependencyEndpoint) => Promise<void[]>` | `indent`, `fileEndpoint`, `hashtagEndpoint`, `parseHeading`을 설정하고 활성화된 의존성을 로드 |
| `Refresh` | `(container?: ParentNode) => Promise<void>` | 복사 버튼과 파일 링크 클릭을 바인딩하고, 컨테이너 안의 Chart.js, KaTeX, highlight.js, Mermaid를 렌더링. 인수가 없으면 `document` 전체를 처리. 아직 문서에 없는 컨테이너는 `[Invalid]` 로그와 함께 건너뜀 |
| `OnCopyClick` | `(handler: (success: boolean, pre: HTMLElement) => void) => void` | 내장 `success` / `error` 피드백 이후에 실행되는 콜백을 등록. 마지막 등록만 유지 |
| `DEFAULT_ENDPOINT` | `Required<DependencyEndpoint>` | 기본 의존성 URL |
| `PARSE_OPTIONS` | `{ indent: number; fileEndpoint: string; hashtagEndpoint: string; parseHeading: boolean }` | 현재 파싱 설정 |
| `ParseLines` | `(lines: string[], nested?: boolean) => BlockNode[]` | 블록 파서 본체. 각주와 참조 링크는 해석하지 않음 |

### 블록 노드 (BlockNode)

| `type` | 필드 | 문법 |
|---|---|---|
| `text` | `children: InlineNode[]` | 문단. 인접한 줄은 값이 `"\n"`인 `text` 노드로 연결 |
| `heading` | `level`, `children` | `#`~`######`(선택적인 닫는 `#` 열은 제거되고, `C#`처럼 텍스트 안의 `#`는 유지), Setext(`===` / `---`) |
| `blockquote` | `tag?`, `children: BlockNode[]` | `>`. `tag`는 `note` / `tip` / `important` / `warning` / `caution` |
| `list` | `ordered`, `start?`, `children: ListItem[]` | `-`, `*`, `1.`. `start`는 1이 아닌 수로 시작하는 순서 목록의 첫 번호를 담고 `<ol start="N">`로 렌더링. `ListItem.checked`는 작업 항목을 표시 |
| `table` | `align`, `children: TableRow[]` | `:---` / `:---:` / `---:` 정렬을 갖춘 GFM 표 |
| `codeBlock` | `lang?`, `value` | ` ``` ` / `~~~`(3개 이상, 중첩 가능). `mermaid` / `math` / `chartjs`는 추가 렌더링 |
| `html` | `value` | HTML 태그로 시작하는 줄(인라인 HTML 태그만 있는 줄은 제외) |
| `hr` | — | `***`, `---`, `___` |
| `break` | — | 빈 줄. 연속된 빈 줄은 하나로 병합 |
| `footnotes` | `children: Footnote[]` | 끝에 붙는 각주 영역. 첫 참조 순서로 번호 매김 |

### 인라인 노드 (InlineNode)

| `type` | 필드 | 문법 |
|---|---|---|
| `text` | `value` | 일반 텍스트 |
| `b`, `em`, `del`, `mark`, `sub`, `sup` | `children` | `**` / `__`, `*` / `_`, `~~`, `==`, `~x~`, `^x^`. `***`는 `em`을 감싼 `b`. `<b>` / `<strong>`, `<i>` / `<em>`, `<s>` / `<del>`, `<mark>`, `<sub>`, `<sup>`로도 작성 가능 |
| `u`, `ins`, `kbd`, `small` | `children` | `<u>`, `<ins>`, `<kbd>`, `<small>`. HTML 태그로만 작성 |
| `code` | `value` | 여는 개수와 닫는 개수가 일치하는 임의 길이의 백틱 열. 스타일 안에 둘 수 있음(예: `` **bold `code`** ``) |
| `math` | `value` | `$...$` |
| `link` | `href`, `tag?`, `title?`, `width?`, `height?`, `children` | 인라인 링크와 참조 링크(`http(s)`, `mailto:`, `tel:`, 상대 경로. `javascript:` 같은 다른 스킴은 텍스트로 남음), 일반 URL, `<https://...>` 자동 링크(꺾쇠괄호는 렌더링하지 않음), 파일 경로, `![]()` 이미지와 동영상, `#tag`. `tag`는 `image` / `video` / `youtube` / `vimeo` / `file` / `hashtag`(`href`에는 `#`를 뺀 태그가 들어감) |
| `footnoteRef` | `id`, `index` | `[^id]` |
| `br` | — | 문단 또는 표 셀 안의 `<br>`, `<br/>`, `<br />`. `<br class="md-br">`로 렌더링 |

이미지 크기는 `![alt](src)` 뒤에 붙입니다: `(300x200)`, `(50%x)`, `(x120)`, `(120)`. `.mp4` / `.mov` 소스는 `<video>`로 렌더링됩니다.

### 주요 CSS 클래스

| 클래스 | 요소 |
|---|---|
| `md-line` | 문단 |
| `md-h1`~`md-h6` | 제목(`<span>`에 붙으며, `parseHeading`이 `true`이면 `<h1>`~`<h6>`에 붙음) |
| `md-bold` | 굵게 |
| `md-quote`, `md-alert`, `md-alert-{tag}`, `md-alert-title` | 인용과 alert |
| `md-list`, `md-task` | 목록과 작업 항목 |
| `md-table-wrap`, `md-table` | 표 |
| `md-link`, `md-file-link`, `md-hashtag`, `md-img`, `md-embed` | 링크(`mailto:` / `tel:`은 같은 페이지에서, 나머지는 새 탭에서 열림), 파일 링크(`data-path`, `fileEndpoint`가 설정된 경우에만), 해시태그(`hashtagEndpoint`가 설정된 경우에만), 이미지/동영상, 삽입 플레이어 |
| `md-mermaid`, `md-latex`, `md-math`, `md-math-inline`, `md-chart` | 의존성 렌더링 래퍼 |
| `md-footnote-ref`, `md-footnotes` | 각주 참조와 각주 영역(앵커 `#md-fn-{index}`) |
| `prettyprint`, `copy` | 코드 블록과 복사 버튼 |

***

©️ 2024 [邱敬幃 Pardn Chiu](https://www.linkedin.com/in/pardnchiu)
