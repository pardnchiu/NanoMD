# 시작하기

이 페이지에서는 NanoMD를 설치하고, 브라우저와 Node.js에서 첫 Markdown을 HTML로 렌더링합니다.

## 사전 요구 사항

| 항목 | 요구 사항 |
|---|---|
| 브라우저 | ES2022, RegExp lookbehind와 `\p{L}`: Chrome, Edge, Firefox, Safari 16.4+ |
| Node.js | 22 이상 (ESM 또는 `require()` 사용 시) |
| 네트워크 | Mermaid, KaTeX, Chart.js 또는 highlight.js를 활성화하면 `cdn.jsdelivr.net`에 접근해야 합니다. [의존성과 Refresh](/ko/runtime-dependencies)를 참고하십시오 |

## 설치

### CDN

```html
<script src="https://cdn.jsdelivr.net/npm/@pardnchiu/nanomd@2.0.16/dist/parser.js"></script>
```

이 스크립트는 전역 `MDParser`를 노출하고, 같은 디렉터리의 `parser.css`를 `<head>`에 삽입합니다.

### npm

```bash
npm i @pardnchiu/nanomd
```

```javascript
import { MDParser } from "@pardnchiu/nanomd";
```

Node.js 22에서는 `require("@pardnchiu/nanomd")`도 사용할 수 있습니다. 번들러 때문에 스타일이 자동으로 로드되지 않으면 `import "@pardnchiu/nanomd/parser.css";`를 추가하십시오.

## 첫 렌더링

`Parse()`는 AST를 반환하고 `html()`은 이를 HTML로 변환합니다. 출력을 `class="nanomd"` 컨테이너에 넣어야 스타일이 적용됩니다.

```demo
<div id="preview" class="nanomd"></div>
<script>
  const md = "# Hello\n\nThis is **NanoMD**.\n\n- [x] Parse\n- [ ] Render";
  document.getElementById("preview").innerHTML = MDParser.Parse(md).html();
</script>
```

## Node.js에서 HTML 출력

`Parse()`와 `html()`은 DOM이 필요 없으므로 SSR과 빌드 파이프라인에서 사용할 수 있습니다.

```javascript
import { MDParser } from "@pardnchiu/nanomd";

const html = MDParser.Parse("## Title\n\n- [x] Done").html();
console.log(html);
```

## 다이어그램, 수식, 하이라이팅 활성화

`Init()`은 활성화한 의존성을 로드하고, `Refresh()`는 이미 문서에 있는 컨테이너 안을 렌더링합니다. 의존성이 로드되기 전까지 해당 블록은 일반 코드 블록으로 표시됩니다.

```demo
<div id="out" class="nanomd"></div>
<script>
  const md = "~~~math\nE = mc^2\n~~~\n\n~~~mermaid\nflowchart LR\n  A[Markdown] --> B[AST] --> C[HTML]\n~~~";
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(md).html();
  MDParser.Init({ enable: { mermaid: true, latex: true } })
    .then(() => MDParser.Refresh(out))
    .then(() => console.log("rendered:", out.querySelectorAll("[data-rendered]").length))
    .catch((err) => console.error(err.message));
</script>
```

## 다음 단계

| 목표 | 페이지 |
|---|---|
| 지원하는 문법 익히기 | [블록](/ko/syntax-blocks), [인라인 서식](/ko/syntax-inline) |
| AST를 직접 렌더링하기 | [AST 노드](/ko/ast) |
| v1에서 업그레이드하기 | [v1 지원 종료](/ko/v1-deprecated) |
