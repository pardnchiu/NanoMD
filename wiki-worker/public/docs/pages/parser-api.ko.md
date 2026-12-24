# API 레퍼런스

`MDParser`의 모든 export입니다. IIFE 빌드는 전역 `MDParser`를 노출하고, ESM 빌드는 `MDParser`와 함께 같은 이름의 named export를 제공합니다.

## Export

| 이름 | 시그니처 | 설명 |
|---|---|---|
| `Parse` | `(content: string) => AST` | Markdown을 AST로 파싱합니다 |
| `AST.html` | `() => string` | 이스케이프와 원시 HTML 정제를 거쳐 AST를 HTML로 렌더링합니다 |
| `AST.json` | `() => BlockNode[]` | `html()` 없이 노드를 깊은 복사한 일반 JSON 데이터를 반환합니다 |
| `Init` | `(options?: InitOptions, endpoint?: DependencyEndpoint) => Promise<void[]>` | 옵션을 설정하고 활성화한 의존성을 로드합니다 |
| `Refresh` | `(container?: ParentNode) => Promise<void>` | 이미 문서에 있는 컨테이너 안에서 의존성을 렌더링하고 복사 버튼과 파일 링크를 바인딩합니다 |
| `OnCopyClick` | `(handler: (success: boolean, pre: HTMLElement) => void) => void` | 내장 `success` / `error` 피드백 뒤에 실행되는 콜백을 등록합니다. 마지막에 등록한 것만 유지됩니다 |
| `DEFAULT_ENDPOINT` | `Required<DependencyEndpoint>` | 기본 의존성 URL |
| `PARSE_OPTIONS` | `{ indent: number; fileEndpoint: string; hashtagEndpoint: string; parseHeading: boolean }` | 현재 적용 중인 옵션 |
| `ParseLines` | `(lines: string[], nested?: boolean) => BlockNode[]` | 블록 파서 자체. 각주나 참조 링크는 해석하지 않습니다 |

## InitOptions

| 필드 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `indent` | `number` | `4` | 탭의 열 너비 |
| `enable` | `{ mermaid?, latex?, highlight?, chartjs? }` | 모두 `false` | 로드할 의존성 |
| `fileEndpoint` | `string` | `""` | 파일 링크용 URL, `{filepath}`를 포함해야 합니다. [파일 링크](/ko/file-links)를 참고하십시오 |
| `hashtagEndpoint` | `string` | `""` | `#tag` 링크용 URL, `{tag}`를 포함해야 합니다. [해시태그 링크](/ko/hashtag-links)를 참고하십시오 |
| `parseHeading` | `boolean` | `false` | 제목을 `<span>` 대신 `<h1>`부터 `<h6>`까지로 렌더링합니다. 불리언 `true`일 때만 활성화됩니다 |

`Init()`을 호출할 때마다 해당 호출의 옵션으로 초기화되며, 생략한 필드는 기본값으로 돌아갑니다.

### 제목 요소

`parseHeading: true`를 쓰면 제목이 실제 heading 요소로 렌더링되며, 같은 `md-h1`부터 `md-h6`까지의 클래스를 유지하므로 모양도 같습니다. 이 옵션 없이 `Init()`을 호출하면 `<span>`으로 돌아갑니다.

```demo
<div id="out" class="nanomd"></div>
<script>
  const out = document.getElementById("out");
  const md = "# Title\n## Section";
  MDParser.Init({ parseHeading: true });
  out.innerHTML = MDParser.Parse(md).html();
  console.log(out.innerHTML);
  MDParser.Init();
  console.log(MDParser.Parse(md).html());
</script>
```

## DependencyEndpoint

| 키 | 기본값 |
|---|---|
| `mermaidjs` | `https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.min.js` |
| `katexjs` | `https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js` |
| `katexcss` | `https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css` |
| `highlightjs` | `https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@11.12.0/highlight.min.js` |
| `chartjs` | `https://cdn.jsdelivr.net/npm/chart.js@4.5.1/dist/chart.umd.min.js` |

v2.0.13부터 `highlightjs`가 `googleprettifyjs`를 대체하며, 이전 키는 더 이상 읽지 않습니다.

## 복사 콜백

```demo
<div id="out" class="nanomd"></div>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse("~~~js\nconst a = 1;\n~~~").html();
  MDParser.OnCopyClick((success, pre) => {
    console.log("copied:", success, pre.getAttribute("name"));
  });
  MDParser.Refresh(out);
  console.log(Object.keys(MDParser).join(", "));
</script>
```

노드 유형은 [AST 노드](/ko/ast)를 참고하십시오.
