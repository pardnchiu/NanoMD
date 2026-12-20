# 의존성과 Refresh

`Init()`은 Mermaid, KaTeX, Chart.js, highlight.js를 필요할 때 로드하고, `Refresh()`는 페이지의 컨테이너 안에서 이를 렌더링합니다. 이 페이지에서는 두 함수의 역할 분담과 블록의 대체 표시 방식을 설명합니다.

## Init

```javascript
MDParser.Init({ enable: { mermaid: true, latex: true, highlight: true, chartjs: true } })
  .then(() => MDParser.Refresh(container))
  .catch((err) => console.error(err.message));
```

| `enable` 키 | 로드 | 렌더링 대상 |
|---|---|---|
| `mermaid` | Mermaid 11.4.1 | ` ```mermaid ` |
| `latex` | KaTeX 0.16.11 (JS와 CSS) | ` ```math `, `$...$` |
| `highlight` | highlight.js 11.12.0 (v2.0.13 이전에는 code-prettify) | highlight.js가 언어를 인식하는 코드 블록 |
| `chartjs` | Chart.js 4.5.1 | ` ```chartjs ` |

두 번째 인수로 원하는 URL(`mermaidjs`, `katexjs`, `katexcss`, `highlightjs`, `chartjs`)을 덮어쓸 수 있으며, 나머지는 `DEFAULT_ENDPOINT`를 사용합니다. 각 URL은 한 번만 삽입되며, 로드에 실패하면 Promise가 `[Unavailable] <url>: failed to load`로 reject됩니다. Node.js에서 `Init()`은 옵션만 설정하고 아무것도 로드하지 않습니다.

## Refresh

`Refresh(container)`는 다음 순서로 컨테이너를 처리합니다. 인수가 없으면 `document` 전체를 처리합니다.

| 항목 | 동작 |
|---|---|
| 복사 버튼 | 클릭을 바인딩하고, `pre`에 1초 동안 `success` / `error`를 표시하며, 결과를 `OnCopyClick`에 전달합니다 |
| 파일 링크 | `fileEndpoint`를 호출하는 클릭을 바인딩합니다. [파일 링크](/ko/file-links)를 참고하십시오 |
| Chart.js | `data-chart`로 차트를 그리며, 먼저 페이지에서 사라진 차트를 제거합니다 |
| KaTeX | 블록 수식과 인라인 수식 |
| highlight.js | highlight.js가 인식하는 언어 태그가 있는 코드 블록을 하이라이팅합니다. 태그가 없는 블록은 그대로 둡니다 |
| Mermaid | 문법을 확인한 뒤 SVG를 생성합니다 |

컨테이너는 이미 문서에 있어야 합니다. 그렇지 않으면 아무것도 처리되지 않고 `[Invalid] container: not attached to the document`가 로그에 출력됩니다.

## 대체 표시

| 경우 | 표시 |
|---|---|
| `Refresh()`를 아직 호출하지 않았거나 의존성이 로드되지 않음 | 일반 코드 블록 |
| 렌더링 성공 | 래퍼에 `data-rendered`가 붙고 차트, 수식, 다이어그램이 표시되며 코드 블록은 숨겨집니다 |
| 잘못된 Mermaid 문법, 블록 수식, Chart.js 설정 | 일반 코드 블록으로 대체됩니다 |
| 잘못된 인라인 수식 | `$...$` 텍스트로 복원됩니다 |

```demo
<div id="out" class="nanomd"></div>
<script>
  const md = "~~~math\n\\int_0^1 x\\,dx = \\frac{1}{2}\n~~~\n\nInline $a^2+b^2=c^2$, broken $\\frac{1}{$.";
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(md).html();
  console.log("before:", out.querySelectorAll("[data-rendered]").length);
  MDParser.Init({ enable: { latex: true } })
    .then(() => MDParser.Refresh(out))
    .then(() => console.log("after:", out.querySelectorAll("[data-rendered]").length))
    .catch((err) => console.error(err.message));
</script>
```
