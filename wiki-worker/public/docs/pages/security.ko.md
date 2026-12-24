# 보안

`AST.html()`은 출력 시 내용을 이스케이프하고 원시 HTML을 정제합니다. 이 페이지에서는 입력 유형별 처리 방식을 나열합니다.

## 이스케이프

| 위치 | 처리 |
|---|---|
| 텍스트, 코드 스팬, 수식, 코드 블록 | `&`와 `<`가 엔티티로 바뀝니다 |
| 속성(`href`, `src`, `title`, `alt`, `data-*`, 언어 태그) | `&`, `<`, `"`가 엔티티로 바뀝니다 |
| 속성이 없는 인라인 HTML 태그(예: `<sup>...</sup>`) | 태그로 출력하고 내용은 이스케이프합니다. [HTML 태그](/ko/syntax-inline)를 참고하십시오 |
| 줄 중간의 다른 HTML 태그 | 텍스트로 출력합니다 |

AST는 원본 텍스트를 유지하며 이스케이프는 `html()`에서만 일어납니다. AST를 직접 렌더링하는 코드는 스스로 이스케이프해야 합니다.

## 링크와 URL

| 입력 | 결과 |
|---|---|
| `[x](javascript:alert(1))` 및 `http(s)`, `mailto:`, `tel:` 이외의 스킴 | 링크가 되지 않고 일반 텍스트로 남습니다 |
| 상대 경로, `#anchor` | 링크로 렌더링됩니다 |
| `mailto:` / `tel:` 링크 | `target`과 `rel`이 없으며 같은 페이지에서 열립니다 |
| 그 밖의 링크 | `target="_blank" rel="noopener"`가 붙습니다 |

## 원시 HTML 정제

HTML 태그로 시작하는 줄은 출력 전에 다음 규칙을 거칩니다.

| 규칙 | 예 |
|---|---|
| 위험한 태그 제거(짝을 이루는 내용 포함) | `<script>`, `<style>`, `<iframe>`, `<object>`, `<embed>`, `<form>`, `<link>`, `<meta>`, `<base>` |
| 이벤트 속성 제거 | `onclick`, `onerror` 등 공백 뒤에 오는 모든 `on*`(작은따옴표, 큰따옴표, 따옴표 없는 형태 모두). 태그 이름과 `/`로 이어진 속성(예: `<svg/onload=...>`)은 매칭되지 않습니다 |
| 위험한 URL 속성 제거 | 값이 문자 그대로 `javascript:`, `vbscript:`, `data:text/html`로 시작하는 `href`, `src`, `xlink:href`, `action`, `formaction`. 값은 먼저 엔티티 디코딩되지 않으므로 `jav&#x61;script:`는 유지됩니다 |

이는 규칙 기반 정제입니다. 전혀 신뢰할 수 없는 콘텐츠를 표시할 때는 DOMPurify 같은 전용 sanitizer와 함께 사용하십시오.

## 예제

### 원시 HTML

원시 HTML 줄에서 이벤트 속성과 `javascript:` URL이 제거됩니다.

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
<div onclick="alert(1)">raw HTML (onclick removed)</div>
<a href="javascript:alert(1)">javascript: href (removed)</a>

[x](javascript:alert(1)) stays text, and an unpaired <b> in text is escaped
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
  console.log(out.innerHTML);
</script>
```
