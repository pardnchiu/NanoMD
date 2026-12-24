# NanoMD - 아키텍처

최종 업데이트: 2026-12-24

> [README](./README.ko.md)로 돌아가기

## 개요

```mermaid
graph TB
    Input[Markdown 텍스트] --> Parse["Parse()"]
    Parse --> Reset[각주와 링크 정의 초기화]
    Reset --> Lines[ParseLines 블록 파싱]
    Lines --> Inline[ParseInline 인라인 파싱]
    Lines --> Post[AppendFootnotes / RestoreLinkRefs]
    Post --> AST[AST 배열]
    AST --> JSON["네이티브 렌더러용 JSON (직접 구현)"]
    AST --> HTML["AST.html() HTML 문자열"]
    HTML --> DOM[.nanomd 컨테이너에 기록]
    DOM --> Refresh["Refresh() 의존성 렌더링"]
    Init["Init() 의존성 로드"] --> Refresh
    Load[모듈 로드] --> CSS[parser.css 삽입]
```

## 모듈: 블록 파싱 (ParseLines)

각 줄을 우선순위에 따라 분류합니다. 중첩된 내용(인용, 목록 항목, 각주)은 `ParseLines`를 재귀적으로 호출합니다.

```mermaid
graph TB
    subgraph ParseLines
        Line[현재 줄] --> Blank{빈 줄?}
        Blank -->|예| Break[break 노드, 연속된 빈 줄은 병합]
        Blank -->|아니요| Code[ParseCodeBlock]
        Code --> HTML[원시 HTML 줄, 인라인 태그만 있는 줄 제외]
        HTML --> Table[ParseTableBlock]
        Table --> HR[수평선]
        HR --> Quote[ParseBlockquote alert 포함]
        Quote --> Foot[ParseFootnoteBlock 최상위만]
        Foot --> LinkDef[ParseLinkDefBlock]
        LinkDef --> List[ParseListBlock]
        List --> Heading[ParseHeading ATX / Setext]
        Heading --> Text[일반 줄, 인접한 줄은 문단으로 병합]
    end
    Quote -.재귀.-> ParseLines
    List -.재귀.-> ParseLines
    Foot -.재귀.-> ParseLines
    Text --> ParseInline[ParseInline]
```

## 모듈: 인라인 파싱 (ParseInline)

먼저 줄 전체에서 스타일을 적용하면 안 되는 내용(코드 스팬 포함)을 플레이스홀더로 가린 뒤 스타일을 매칭하므로, 스타일이 코드를 가로질러 적용될 수 있습니다.

```mermaid
graph TB
    subgraph ParseInline
        Seg[줄 전체] --> Mask[ParseLink 마스킹]
        Mask --> M0[코드 스팬, 임의 길이의 백틱]
        M0 --> Path{내용이 경로?}
        Path -->|예| File[link tag=file]
        Path -->|아니요| CodeNode[code 노드]
        Mask --> M1[인라인 수식 $...$]
        Mask --> M2[이스케이프]
        Mask --> M3["각주 참조 [^id]"]
        Mask --> M4[링크 / 이미지 / 참조 링크 / 자동 링크 / 경로 / 일반 URL]
        M4 --> Tags[MaskInlineHTML 짝을 이룬 인라인 HTML 태그, 중첩 가능]
        Tags --> Marks[스타일 매칭 bold italic strike mark sub sup]
        Marks --> Restore[RestoreLinks가 플레이스홀더 복원]
    end
```

## 모듈: 후처리

문서 전체 정보가 필요한 노드는 파싱이 끝난 뒤 한 번에 해석됩니다.

```mermaid
graph LR
    subgraph PostProcessing
        Refs[footnoteRef 노드] --> Number[첫 참조 순서로 번호 매기기]
        Number --> Missing{정의됨?}
        Missing -->|아니요| BackText1["[^id] 텍스트로 복원"]
        Missing -->|예| Section[끝에 footnotes 블록 추가]
        LinkRef[linkRef 노드] --> Def{정의됨?}
        Def -->|예| Link[link 노드]
        Def -->|아니요| BackText2["[label][ref] 텍스트로 복원"]
    end
```

## 모듈: HTML 출력 (AST.html)

`AST`는 `Array`를 상속하고 `html()`은 그 프로토타입에 있습니다. 출력은 노드 타입에 따라 결정되며, 이스케이프는 출력 시점에 이루어집니다.

```mermaid
graph TB
    subgraph html
        Node[BlockNode] --> Render[render]
        Render --> Block[renderBlockquote / renderTable / renderList / renderFootnote]
        Render --> CodeBlock[renderCodeBlock]
        CodeBlock --> Wrap{lang}
        Wrap -->|mermaid| MW[md-mermaid 래퍼와 폴백 코드]
        Wrap -->|math| LW[md-latex 래퍼와 폴백 코드]
        Wrap -->|chartjs| CW[md-chart canvas, 잘못된 설정은 코드 출력]
        Wrap -->|기타| Pre[prettyprint 코드 블록]
        Render --> Inline[renderInline / renderLink]
        Inline --> FileLink{fileEndpoint 설정됨?}
        FileLink -->|예| FileA[md-file-link 앵커]
        FileLink -->|아니요| FileText[경로 일반 텍스트, 코드 스팬은 code 유지]
        Inline --> TagLink{hashtagEndpoint 설정됨?}
        TagLink -->|예| TagA[md-hashtag 앵커]
        TagLink -->|아니요| TagText[#tag 일반 텍스트]
        Render --> Raw[원시 HTML 정제]
    end
    Escape[escapeHTML / escapeAttr] --> Inline
    Escape --> Pre
```

## 모듈: 의존성과 런타임 (Init / Refresh)

`Init`은 로드만 하고, `Refresh`는 이미 배치된 DOM 위에서 렌더링합니다. 둘 다 의존성을 이미 존재하는 전역에서만 읽습니다.

```mermaid
graph TB
    subgraph Init
        Opt[options.enable] --> Insert[insertHead URL로 중복 제거]
        Insert --> M[mermaid.min.js]
        Insert --> K[katex.min.js와 katex.min.css]
        Insert --> P[highlight.min.js]
        Insert --> C[chart.umd.min.js]
    end
    subgraph Refresh
        Guard{컨테이너가 문서 안에 있음?} -->|아니요| Skip[Invalid 로그 후 건너뜀]
        Guard -->|예| Copy[bindCopy → OnCopyClick 콜백]
        File[bindFile → fileEndpoint fetch]
        Chart[renderChart, 실패 시 코드로 폴백]
        Latex[renderLatex, 블록은 코드로 폴백, 인라인은 $...$ 복원]
        Highlight[renderHighlight, hljs가 인식하는 이름의 코드 블록에 색상 적용]
        Mermaid[renderMermaid, parse로 사전 검사 후 mermaid.render로 SVG 생성, 실패 시 코드로 폴백]
        Done[성공한 래퍼에 data-rendered가 붙어 폴백 코드를 숨김]
    end
    Module[모듈 로드] --> URL[currentScript.src 또는 import.meta.url]
    Module --> Banner[콘솔에 프로젝트 정보 출력]
    URL --> CSS[같은 디렉터리의 parser.css]
```

## 데이터 흐름

```mermaid
sequenceDiagram
    participant App as 호출자
    participant P as MDParser
    participant DOM as .nanomd 컨테이너
    participant CDN as 의존성 CDN
    App->>P: parser.js 로드
    P->>DOM: parser.css 삽입
    App->>P: Parse(markdown)
    P-->>App: AST
    App->>P: ast.html()
    P-->>App: HTML 문자열
    App->>DOM: innerHTML = HTML
    App->>P: Init({ enable })
    P->>CDN: 활성화된 의존성 로드
    CDN-->>P: 로드 완료
    App->>P: Refresh(container)
    P->>DOM: 복사 버튼, 차트, 수식, 하이라이트, Mermaid
```

***

©️ 2024 [邱敬幃 Pardn Chiu](https://www.linkedin.com/in/pardnchiu)
