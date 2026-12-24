# Markdown → HTML: NanoMD와 marked 비교

이 페이지는 같은 Markdown을 NanoMD와 [marked](https://marked.js.org) 18.1.1로 나란히 렌더링한 뒤 파싱 속도를 비교합니다.

## 차이점

| 항목 | NanoMD `Parse().html()` | marked `marked.parse()` |
|---|---|---|
| 출력 구조 | `<span class="md-h1">`, `<span class="md-line">` 같은 클래스가 붙은 요소이며, `.nanomd` 안에서 `parser.css`로 스타일이 적용됩니다. [HTML 출력](/ko/html-output)을 참고하십시오 | 스타일이 없는 일반 `<h1>`, `<p>` 등 표준 태그 |
| `==mark==`, `H~2~O`, `x^2^` | `<mark>`, `<sub>`, `<sup>` | 텍스트로 남으며, `~2~`는 `<del>`이 됩니다 |
| `> [!NOTE]` alert | 제목이 있는 `md-alert` blockquote | `[!NOTE]` 텍스트가 남은 일반 blockquote |
| 각주 `[^1]` | 참조 링크와 각주 섹션 | 텍스트로 남음 |
| 일반 URL | `target="_blank"`가 붙은 링크 | 링크 |
| 원시 HTML의 이벤트 속성 (`onload`) | 제거됨 | 유지되고 실행됨 |
| `javascript:` 링크 | 링크로 변환되지 않음 | `href`로 유지됨 |
| JSON AST | `Parse()`가 `html()` 이전에 트리를 반환합니다. [AST 노드](/ko/ast)를 참고하십시오 | `marked.lexer()`의 토큰 목록 |

## XSS 방어

Markdown은 사용자로부터 들어오는 경우가 많으므로, 댓글이나 메모가 페이지에서 스크립트를 실행할 수 있는지는 렌더러가 결정합니다. NanoMD는 자체 출력을 정제합니다. marked는 [출력을 정제하지 않으며](https://github.com/markedjs/marked#readme) HTML을 DOMPurify 등의 sanitizer에 통과시키도록 요구합니다.

| 입력 | NanoMD | sanitizer 없는 marked |
|---|---|---|
| `[click](javascript:console.log('clicked'))` | 링크가 되지 않습니다. Markdown이 일반 텍스트로 그대로 보이므로 클릭할 수 있는 것이 없고 내용도 사라지지 않습니다 | `<a href="javascript:...">`; 클릭하면 스크립트가 실행됩니다 |
| `<img src="..." onload="...">` | `onload`는 제거되고 이미지는 유지됩니다 | `onload`가 유지되어 이미지 로드 시 실행됩니다 |

`http(s)`, `mailto:`, `tel:`, 상대 경로, `#anchor`만 링크가 됩니다. 아래 예제에서 `[click](javascript:...)` 줄은 NanoMD 쪽에서 텍스트로 표시되고, marked 쪽만 로그에 `onload ran`을 출력합니다. 모든 이스케이프 및 정제 규칙은 [보안](/ko/security)을 참고하십시오.

## 속도

이 사이트의 문서 페이지를 하나의 문서로 합친 뒤 각 크기까지 반복하고, macOS의 headless Chrome 155에서 HTML로 렌더링했습니다. 각 케이스는 5회 워밍업한 뒤 최소 1.5초 동안 반복해 평균을 표시합니다.

| 크기 | NanoMD `Parse().html()` | marked `marked.parse()` | marked / NanoMD |
|---|---|---|---|
| 6.1 KB | 0.097 ms | 0.127 ms | 1.30× |
| 42.2 KB | 0.87 ms | 1.08 ms | 1.24× |
| 405.2 KB | 9.15 ms | 10.2 ms | 1.11× |
| 1.00 MB | 23.1 ms | 26.3 ms | 1.14× |
| 2.00 MB | 44.6 ms | 53.9 ms | 1.21× |
| 4.00 MB | 88.3 ms | 101.7 ms | 1.15× |

두 출력은 구조가 다르므로, 수치는 동일한 작업이 아니라 같은 자릿수의 규모를 보여 줍니다. NanoMD는 AST 구성과 HTML 정제까지 수행하며, 출력이 약 16% 더 큽니다.

## 예제

### 같은 Markdown, 두 렌더러

왼쪽은 NanoMD, 오른쪽은 marked입니다. 이미지의 `onload`는 marked 쪽에서만 실행되어 아래 로그에 출력됩니다.

```demo
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1rem">
  <section><h4>NanoMD</h4><div id="nano" class="nanomd"></div></section>
  <section><h4>marked</h4><div id="marked"></div></section>
</div>
<script type="text/markdown" id="md">
# Release Notes

**Bold**, *italic*, ~~deleted~~, ==marked==, H~2~O, x^2^ and `code`.

> [!NOTE]
> GitHub alert blockquote.

- [x] Task done
- [ ] Task pending
  - Nested item

| Left | Center | Right |
|:---|:---:|---:|
| a | b | c |

Footnote reference[^1] and https://nanomd.pardn.io bare URL.

~~~js
console.log("hello");
~~~

<img src="/static/image/dog-7128749_640.jpg" width="120" onload="console.log('onload ran')">

[click](javascript:console.log('clicked'))

[^1]: Footnote definition.
</script>
<script type="module">
  import { marked } from "https://cdn.jsdelivr.net/npm/marked@18.1.1/lib/marked.esm.js";

  const md = document.getElementById("md").textContent;
  document.getElementById("nano").innerHTML = MDParser.Parse(md).html();
  document.getElementById("marked").innerHTML = marked.parse(md);
</script>
```

### 브라우저에서 측정하는 속도

버튼을 누르면 샘플을 약 10 KB, 100 KB, 1 MB로 반복한 입력에서 두 파서의 시간을 측정합니다. 각 케이스는 1초 동안 실행되며, 결과 표는 NanoMD로 렌더링됩니다.

```demo
<button id="run">Run benchmark</button>
<div id="result" class="nanomd"></div>
<script type="text/markdown" id="md">
## Section

Paragraph with **bold**, *italic*, `code`, a [link](https://nanomd.pardn.io) and ~~deleted~~ text.

- Item one
- Item two
  1. Nested ordered
  2. Another

| Name | Value |
|---|---:|
| alpha | 1 |
| beta | 2 |

> Quoted line with *emphasis*.

~~~js
const sum = (a, b) => a + b;
~~~
</script>
<script type="module">
  import { marked } from "https://cdn.jsdelivr.net/npm/marked@18.1.1/lib/marked.esm.js";

  const base = document.getElementById("md").textContent;
  const button = document.getElementById("run");
  const result = document.getElementById("result");
  const nano = (s) => MDParser.Parse(s).html();
  const mark = (s) => marked.parse(s);

  function bench(fn, input) {
    for (let i = 0; i < 10; i++) fn(input);
    let runs = 0;
    const start = performance.now();
    while (performance.now() - start < 1000) {
      fn(input);
      runs++;
    }
    return (performance.now() - start) / runs;
  }

  button.addEventListener("click", async () => {
    button.disabled = true;
    const rows = ["| Size | NanoMD | marked | marked / NanoMD |", "|---|---|---|---|"];
    for (const kb of [10, 100, 1000]) {
      result.innerHTML = MDParser.Parse(`Running ${kb} KB...`).html();
      await new Promise((r) => setTimeout(r, 50));
      const input = Array(Math.ceil((kb * 1024) / base.length)).fill(base).join("\n");
      const a = bench(nano, input);
      const b = bench(mark, input);
      rows.push(`| ${(input.length / 1024).toFixed(1)} KB | ${a.toFixed(3)} ms | ${b.toFixed(3)} ms | ${(b / a).toFixed(2)}× |`);
    }
    result.innerHTML = MDParser.Parse(rows.join("\n")).html();
    console.log(navigator.userAgent);
    button.disabled = false;
  });
</script>
```
