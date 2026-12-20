# 각주

이 페이지에서는 각주 참조와 정의, 번호 매기기 규칙, 여러 줄 정의, 해석되지 않는 참조를 설명합니다.

## 문법

| 문법 | 참고 |
|---|---|
| `text[^1]`, `text[^note]` | 참조. `id`는 숫자나 단어일 수 있으며 대소문자를 구분하지 않습니다 |
| `[^1]: content` | 정의. 최상위에서만 확인합니다. 내용에는 인라인 서식을 쓸 수 있고 다른 각주를 참조할 수 있습니다 |
| 정의 뒤의 들여쓴 줄 | 같은 각주에 속하며 여러 단락에 걸쳐 이어질 수 있습니다 |
| 정의 뒤의 들여쓰지 않은 텍스트 | 다른 블록이 시작될 때까지 같은 단락에 이어집니다 |

## 출력

| 경우 | 결과 |
|---|---|
| 정의가 있는 참조 | `#md-fn-{index}`로 연결되는 `<sup class="md-footnote-ref">` |
| 번호 매기기 | 처음 참조된 순서대로 1, 2, 3...이며, 같은 각주를 다시 참조하면 같은 번호를 재사용합니다 |
| 각주 섹션 | 끝에 붙는 `<section class="md-footnotes">`. 각 항목에 `id="md-fn-{index}"`가 붙습니다 |
| 정의가 없는 참조 | `[^id]` 텍스트 그대로 출력됩니다 |
| 한 번도 참조되지 않은 정의 | 출력되지 않습니다 |
| 코드 안이나 이스케이프된 `[^1]` | 참조로 취급하지 않습니다 |

## 예제

### 각주

번호 각주와 이름 각주, 반복 참조와 대소문자가 다른 참조, 정의되지 않은 참조, 각주 안의 각주, 사용되지 않은 정의입니다.

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
Footnotes: first[^1], named[^note], again[^1], different case[^NOTE], undefined[^missing], not in code `[^1]`, escaped \[^1]

[^note]: Named footnote content with **bold**, referencing another footnote[^nested]
    Indented second paragraph

[^1]: First footnote content
continuing the same paragraph

[^nested]: A footnote referenced from a footnote

[^unused]: Unreferenced footnotes are not output
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```
