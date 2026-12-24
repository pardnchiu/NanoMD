# Markdown → HTML: NanoMD와 markdown-it 비교

이 페이지는 같은 Markdown을 NanoMD와 [markdown-it](https://github.com/markdown-it/markdown-it) 15.0.3으로 나란히 렌더링하고, 4 KB부터 40 MB까지 렌더링 속도를 비교합니다.

## 차이점

markdown-it은 기본 설정인 `markdownit()`으로 비교합니다. CommonMark와 GFM 테이블 이외의 문법은 `markdown-it-footnote` 같은 플러그인이 필요합니다.

| 항목 | NanoMD `Parse().html()` | markdown-it `md.render()` |
|---|---|---|
| 출력 구조 | `<span class="md-h1">`, `<span class="md-line">`처럼 클래스가 붙은 요소이며, `.nanomd` 안에서 `parser.css`로 스타일이 적용됩니다. [HTML 출력](/ko/html-output)을 참고하십시오 | 스타일이 없는 `<h1>`, `<p>` 등 표준 태그 |
| `==mark==`, `H~2~O`, `x^2^` | `<mark>`, `<sub>`, `<sup>` | 텍스트 그대로 |
| `~~deleted~~` | `<del>` | `<s>` |
| `> [!NOTE]` 알림 | 제목이 있는 `md-alert` blockquote | `[!NOTE]` 텍스트가 남은 일반 blockquote |
| 작업 목록 `- [x]` | 비활성화된 체크박스 | `[x]` 텍스트가 남은 목록 항목 |
| 각주 `[^1]` | 참조 링크와 각주 섹션 | `[^1]: 텍스트`가 링크 참조 정의로 처리되어 `[^1]`이 `텍스트`로 가는 링크가 됩니다 |
| 인라인 수식 `$x^2$` | KaTeX용 `md-math-inline` span | 텍스트 그대로 |
| 일반 URL | `target="_blank"`가 붙은 링크 | 텍스트 그대로. `linkify: true`가 필요합니다 |
| 원시 HTML | 유지하되 이벤트 속성과 위험한 태그는 제거 | 텍스트로 이스케이프. `html: true`이면 그대로 출력 |
| `javascript:` 링크 | 링크로 변환하지 않음 | 링크로 변환하지 않음 |
| JSON AST | `Parse()`가 `html()` 이전에 트리를 반환합니다. [AST 노드](/ko/ast)를 참고하십시오 | `md.parse()`의 평평한 token 배열 |

## 원시 HTML과 XSS

두 라이브러리 모두 기본적으로 `javascript:`를 링크로 만들지 않습니다. 차이는 원시 HTML입니다. markdown-it은 기본적으로 모두 이스케이프하고, `html: true`를 넘기면 이벤트 속성까지 작성된 그대로 출력하므로 사용자 입력에는 [외부 새니타이저를 권장합니다](https://github.com/markdown-it/markdown-it/blob/master/docs/safety.md). NanoMD는 원시 HTML을 유지하고 스크립트를 실행할 수 있는 부분만 제거합니다.

| 입력 | NanoMD | markdown-it 기본값 | markdown-it `html: true` |
|---|---|---|---|
| `[click](javascript:console.log('clicked'))` | 일반 텍스트 | 일반 텍스트 | 일반 텍스트 |
| `<img src="..." onload="...">` | 이미지는 유지, `onload`는 제거 | 이스케이프된 텍스트로 표시되고 이미지는 없음 | 이미지는 유지되고 로드될 때 `onload` 실행 |

모든 이스케이프와 정제 규칙은 [보안](/ko/security)을 참고하십시오.

## 속도

저장소의 `bench/sample.md`(제목, 인라인 서식, 중첩 목록, 코드 블록, 테이블, 인용, 이미지, 참조 링크 포함)를 각 크기까지 반복한 뒤 Apple Silicon Mac의 Node.js 26에서 HTML로 렌더링했습니다. 라이브러리와 크기마다 별도 프로세스에서 실행하며, 합계 1초 이상이 되는 최대 50회의 중앙값을 표시합니다. 따라서 40 MB는 한 번만 측정했습니다.

| 크기 | NanoMD `Parse().html()` | markdown-it `md.render()` | markdown-it / NanoMD | NanoMD 처리량 | markdown-it 처리량 |
|---|---|---|---|---|---|
| 4 KB | 0.17 ms | 0.32 ms | 1.83× | 22.4 MB/s | 12.2 MB/s |
| 40 KB | 1.56 ms | 2.49 ms | 1.60× | 25.1 MB/s | 15.7 MB/s |
| 400 KB | 17.0 ms | 29.1 ms | 1.71× | 23.0 MB/s | 13.4 MB/s |
| 4 MB | 176 ms | 314 ms | 1.78× | 22.7 MB/s | 12.8 MB/s |
| 40 MB | 1.90 s | 3.36 s | 1.77× | 21.1 MB/s | 11.9 MB/s |

측정 중 메모리 증가량은 4 MB에서 NanoMD 499 MB, markdown-it 818 MB였고, 40 MB에서는 각각 1,246 MB와 2,471 MB였습니다. 두 출력은 구조가 다르므로, 수치는 동일한 작업이 아니라 각 라이브러리의 전체 렌더링을 비교한 것입니다. NanoMD는 AST 구성과 HTML 정제까지 수행하며, 출력은 class 속성 때문에 약 52% 더 큽니다. 저장소에서 `npm run bench`를 실행하면 같은 측정을 재현할 수 있습니다.

## 예제

### 같은 Markdown, 두 렌더러

왼쪽은 NanoMD, 오른쪽은 기본 설정의 markdown-it입니다.

```demo
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1rem">
  <section><h4>NanoMD</h4><div id="nano" class="nanomd"></div></section>
  <section><h4>markdown-it</h4><div id="mdit"></div></section>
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
  import markdownit from "https://cdn.jsdelivr.net/npm/markdown-it@15.0.3/dist/browser/markdown-it.esm.min.mjs";

  const md = document.getElementById("md").textContent;
  document.getElementById("nano").innerHTML = MDParser.Parse(md).html();
  document.getElementById("mdit").innerHTML = markdownit().render(md);
</script>
```

### 브라우저에서 측정하는 속도

버튼을 누르면 샘플을 약 10 KB, 100 KB, 1 MB로 반복한 입력에서 두 라이브러리의 시간을 측정합니다. 각 케이스는 1초 동안 실행되며, 결과 표는 NanoMD로 렌더링됩니다.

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
  import markdownit from "https://cdn.jsdelivr.net/npm/markdown-it@15.0.3/dist/browser/markdown-it.esm.min.mjs";

  const base = document.getElementById("md").textContent;
  const button = document.getElementById("run");
  const result = document.getElementById("result");
  const md = markdownit();
  const nano = (s) => MDParser.Parse(s).html();
  const mdit = (s) => md.render(s);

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
    const rows = ["| Size | NanoMD | markdown-it | markdown-it / NanoMD |", "|---|---|---|---|"];
    for (const kb of [10, 100, 1000]) {
      result.innerHTML = MDParser.Parse(`Running ${kb} KB...`).html();
      await new Promise((r) => setTimeout(r, 50));
      const input = Array(Math.ceil((kb * 1024) / base.length)).fill(base).join("\n");
      const a = bench(nano, input);
      const b = bench(mdit, input);
      rows.push(`| ${(input.length / 1024).toFixed(1)} KB | ${a.toFixed(3)} ms | ${b.toFixed(3)} ms | ${(b / a).toFixed(2)}× |`);
    }
    result.innerHTML = MDParser.Parse(rows.join("\n")).html();
    console.log(navigator.userAgent);
    button.disabled = false;
  });
</script>
```
