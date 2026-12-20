# 아키텍처

NanoMD는 파싱과 렌더링을 독립된 계층으로 분리합니다. 파싱은 데이터만 생성하고, HTML 출력과 의존성 렌더링은 선택적인 후속 단계입니다.

다른 JavaScript Markdown 라이브러리도 인접한 영역을 다룹니다. marked는 속도를 위해 만든 파서 겸 컴파일러이고, markdown-it은 문법 플러그인과 함께 CommonMark를 완전히 지원하며, markdown-exit은 markdown-it을 TypeScript로 다시 작성한 것입니다. showdown은 Markdown과 HTML을 양방향으로 변환하고, remark는 unified 생태계의 플러그인 기반 프로세서이며, micromark는 CommonMark를 준수하는 작은 파서입니다. 이들은 모두 플러그인이나 확장으로 핵심 Markdown 이상의 기능을 더합니다. NanoMD는 다른 형태를 취합니다. `Parse()` 한 번으로 AST를 반환하며, 이 AST는 `json()`으로 JSON에, `html()`로 이스케이프와 정제(sanitize)를 거친 HTML에 직렬화됩니다. Mermaid 다이어그램, KaTeX 수식, Chart.js 차트는 내장 문법이며, 해당 라이브러리는 `Init()`으로 활성화했을 때만 CDN에서 로드됩니다.

## 시스템 개요

```mermaid
graph LR
    Input[Markdown text] --> Block[Block parsing ParseLines]
    Block --> Inline[Inline parsing ParseInline]
    Inline --> Post[Footnote and link-ref post-processing]
    Post --> AST[AST]
    AST --> JSON["AST.json() (build your own native renderer)"]
    AST --> HTML["AST.html()"]
    HTML --> DOM[.nanomd container]
    DOM --> Refresh["Refresh() dependency rendering"]
    Init["Init() loads dependencies"] --> Refresh
```

## 계층

| 계층 | 소스 | 역할 | DOM 필요 |
|---|---|---|---|
| 블록 파싱 | `src/parser/index.ts`, `blockquote.ts`, `codeBlock.ts`, `heading.ts`, `list.ts`, `tableBlock.ts`, `footnote.ts` | 각 줄을 분류하고 `BlockNode`를 생성합니다 | 아니요 |
| 인라인 파싱 | `src/parser/inline.ts`, `link.ts` | 코드 스팬, 수식, 링크, 스타일 등 인라인 노드 | 아니요 |
| 후처리 | `footnote.ts`, `link.ts` | 각주 번호 매기기와 참조 링크 해석 | 아니요 |
| HTML 출력 | `src/parser/html.ts` | `AST.html()`, 이스케이프와 원시 HTML 정제 | 아니요 |
| 런타임 | `src/parser/refresh.ts`, `index.ts`의 `Init()` | 의존성 로드, 차트·수식·다이어그램 렌더링, 복사 버튼과 파일 링크 바인딩 | 예 |
| 스타일 | `src/sass/parser.scss` | `.nanomd` 컨테이너 스타일, `parser.css`로 컴파일 | — |

## 설계 원칙

| 원칙 | 설명 |
|---|---|
| 데이터와 렌더링 분리 | `Parse()`는 노드 트리만 반환하며, `json()`은 이를 일반 데이터로 복사해 웹 이외의 렌더러에 넘길 수 있게 합니다 |
| 줄마다 한 번만 처리 | 각 줄을 한 번만 분류하므로 처리 시간이 문서 크기에 비례해 선형으로 증가합니다 |
| 출력 시 이스케이프 | AST는 원본 텍스트를 유지하고, `html()`이 텍스트와 속성을 이스케이프합니다 |
| 자동 의존성 없음 | Mermaid, KaTeX, Chart.js, highlight.js는 `Init()`에서 활성화했을 때만 로드됩니다 |
| 코드로 대체 | 의존성이 없거나 문법이 잘못되면 블록은 일반 코드로 계속 표시됩니다 |

전체 모듈 다이어그램은 [doc/architecture.md](https://github.com/pardnchiu/NanoMD/blob/main/doc/architecture.md)를, 파싱 순서는 [파싱 파이프라인](/ko/parsing-pipeline)을 참고하십시오.

```demo
<script>
  const ast = MDParser.Parse("# Title\n\nText with **bold**.");
  console.log(ast.map((node) => node.type).join(" -> "));
  console.log(ast.html());
</script>
```
