# HTML 출력

`AST.html()`은 `Parse()`의 결과를 HTML 문자열로 변환합니다. 이 페이지에서는 출력 구조와 클래스, 그리고 JSON AST와의 역할 분담을 설명합니다.

## 사용법

```javascript
const html = MDParser.Parse(markdown).html();
container.innerHTML = html;
```

`html()`은 DOM이 필요 없으므로 Node.js와 Workers에서도 HTML을 생성합니다. HTML이 문서에 들어간 뒤 `Refresh()`를 호출하면 차트와 수식이 렌더링됩니다. [의존성과 Refresh](/ko/runtime-dependencies)를 참고하십시오.

## 출력 구조

| 노드 | HTML |
|---|---|
| 단락 | `<span class="md-line">` |
| 제목 | `<span class="md-h1">`부터 `<span class="md-h6">`까지. `parseHeading`이 `true`이면 `<h1 class="md-h1">`부터 `<h6 class="md-h6">`까지 |
| 빈 줄 | `<br>`, `parser.css`로 숨김 |
| 원시 HTML 안의 줄바꿈 | `<br class="md-br">`(v2.0.11부터) |
| 굵게 | `<span class="md-bold">`. 다른 인라인 스타일은 `<em>`, `<del>`, `<mark>`, `<sub>`, `<sup>`, `<u>`, `<ins>`, `<kbd>`, `<small>`을 사용합니다 |
| 인용문 / 알림 | `<blockquote class="md-quote">`. 알림에는 `md-alert md-alert-{tag}`와 `md-alert-title`이 추가됩니다 |
| 목록 | `<ul class="md-list">` / `<ol class="md-list">`. 순서 있는 목록이 1에서 시작하지 않으면 `start="N"`이 붙고, 작업 항목은 `<li class="md-task">`입니다 |
| 표 | `<div class="md-table-wrap"><table class="md-table">`. 표는 내용에 맞춰 크기가 정해지고, 더 넓으면 래퍼 안에서 스크롤됩니다 |
| 코드 블록 | `<pre class="prettyprint" name="{lang}">`, 줄마다 `<li>` 하나, 그리고 `<button type="button" class="copy" aria-label="Copy code">` |
| mermaid / math / chartjs | 대체용 코드 블록을 담은 `md-mermaid` / `md-latex` / `md-chart` 래퍼 |
| 링크 | `<a class="md-link" target="_blank" rel="noopener">`. 단 `mailto:` / `tel:` 링크는 `target`과 `rel`을 생략합니다. 이미지와 동영상은 `md-img`이고 YouTube/Vimeo에는 `md-embed`가 추가됩니다. 파일 경로와 `#tag`는 해당 엔드포인트가 설정된 경우에만 `md-file-link` / `md-hashtag`가 됩니다 |
| 각주 | `md-footnote-ref`와 `md-footnotes` |

전체 스타일은 [테마](/ko/theming)를 참고하십시오.

## HTML과 JSON AST

| 필요 | 사용 |
|---|---|
| 웹 페이지나 SSR로 표시 | `html()` |
| iOS나 Flutter 같은 네이티브 렌더러에 전달 | `ast.json()`. 렌더러는 직접 구현합니다 |
| 출력 전에 내용을 검사하거나 수정 | `AST` 배열을 다룬 뒤 `html()`을 호출합니다 |

```demo
<div id="out" class="nanomd"></div>
<script>
  const ast = MDParser.Parse("# Title\n\n> [!NOTE]\n> Edited before output.");
  ast[0].children.push({ type: "text", value: " (edited)" });
  document.getElementById("out").innerHTML = ast.html();
  console.log(ast.html());
</script>
```
