# 코드와 다이어그램

이 페이지는 코드 블록의 펜스 규칙과 추가 렌더링이 적용되는 세 가지 블록 `mermaid`, `math`, `chartjs`를 다룹니다.

## 펜스

| 규칙 | 설명 |
|---|---|
| 여는 펜스 | 3개 이상의 `` ` `` 또는 `~`이며, 뒤에 언어 태그를 붙일 수 있습니다 |
| 닫는 펜스 | 같은 문자이며, 여는 펜스 이상의 개수여야 합니다 |
| 중첩 | 바깥쪽에 더 긴 펜스나 다른 문자의 펜스를 사용합니다. 안쪽의 ` ``` `는 블록을 일찍 닫지 않습니다 |
| 언어 태그 | 소문자로 변환되어 왼쪽 위 모서리에 레이블로 표시됩니다. 자주 쓰는 언어에는 `language-xxx` 클래스도 붙습니다 |
| 들여쓰기 | 첫 줄에 맞춰 정렬되며, 모든 줄에서 같은 폭이 제거됩니다 |
| 닫히지 않음 | 문서 끝까지 이어지며, 언어 태그는 없습니다 |

모든 코드 블록에는 복사 버튼이 있으며, 클릭하면 1초 동안 `copied`가 표시되고 `OnCopyClick`이 결과를 받습니다. [API 레퍼런스](/ko/parser-api)를 참고하십시오.

## 하이라이트

`Init()`에서 `highlight`를 활성화하면 `Refresh()`가 highlight.js가 인식하는 언어 태그를 가진 모든 코드 블록에 색을 입힙니다. `yaml`처럼 `language-xxx` 목록에 없는 태그도 포함됩니다 (v2.0.13부터). 태그가 없거나 알 수 없는 태그인 블록은 그대로 유지됩니다. 여러 줄 주석과 문자열은 줄이 바뀌어도 색이 유지됩니다.

````demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
```go
func main() {
	fmt.Println(`raw
string`)
}
```

```yaml
on:
  push:
    branches: [main] # comment
```

```unknownlang
const a = 1;
```

```
const a = 1;
```
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Init({ enable: { highlight: true } })
    .then(() => MDParser.Refresh(out))
    .then(() => {
      for (const pre of out.querySelectorAll("pre")) {
        console.log(pre.getAttribute("name") || "(none)", pre.querySelector(".hljs-keyword, .hljs-string, .hljs-attr") ? "highlighted" : "plain");
      }
    })
    .catch((err) => console.error(err.message));
</script>
````

## 추가 렌더링이 적용되는 블록

언어 태그가 다음 중 하나와 정확히 일치해야 합니다 (`mermaid-js`, `latex` 등은 일반 코드 블록입니다).

| 태그 | 렌더러 | 내용 |
|---|---|---|
| `mermaid` | Mermaid | 플로차트, 시퀀스 다이어그램 등 Mermaid 문법 |
| `math` | KaTeX | 블록 수식 |
| `chartjs` | Chart.js | 문자열 `type`과 객체 `data`를 가진 JSON |

이 블록들은 `Refresh()`가 렌더링하기 전까지 일반 코드 블록으로만 표시됩니다. 문법이 잘못되었거나 `chartjs` 설정이 불완전하거나 의존성이 없으면 계속 코드 블록으로 표시됩니다.

## 예제

### 펜스

백틱 펜스와 틸드 펜스, 중첩 펜스, 더 긴 닫는 펜스, 목록 바로 뒤의 펜스입니다.

``````demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
```js
const a = "<b>not converted</b>";
```

~~~js
const b = "~~~ is also a code block";
~~~

~~~md
Inside ~~~ you can write ``` as is; only ~~~ closes it
```js
const c = 1;
```
~~~

````md
An outer fence of 4 backticks is not closed early by ```
```chartjs
{ "type": "bar" }
```
````

```
A closing fence can be longer
`````

- List item
~~~
~~~ right after a list is not merged into the item
~~~
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Init({ enable: { highlight: true } })
    .then(() => MDParser.Refresh(out))
    .catch((err) => console.error(err.message));
</script>
``````

### Mermaid

플로차트와 시퀀스 다이어그램입니다.

````demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
```mermaid
flowchart LR
  A[Markdown input] --> B{Block?}
  B -->|Yes| C[ParseLines]
  B -->|No| D[ParseInline]
  C --> E["html()"]
  D --> E
```

```mermaid
sequenceDiagram
  User->>Editor: type text
  Editor->>Parser: Parse()
  Parser-->>Editor: AST
```
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Init({ enable: { mermaid: true } })
    .then(() => MDParser.Refresh(out))
    .catch((err) => console.error(err.message));
</script>
````

### 블록 수식

KaTeX 디스플레이 수식입니다.

````demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
```math
\int_0^\infty e^{-x^2} \, dx = \frac{\sqrt{\pi}}{2}
```
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Init({ enable: { latex: true } })
    .then(() => MDParser.Refresh(out))
    .catch((err) => console.error(err.message));
</script>
````

### Chart.js

JSON으로 만든 막대, 원형, 버블 차트입니다.

````demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
```chartjs
{
  "type": "bar",
  "data": {
    "labels": ["Red", "Blue", "Yellow", "Green", "Purple", "Orange"],
    "datasets": [{ "label": "# test", "data": [12, 19, 3, 5, 2, 3] }]
  }
}
```

```chartjs
{
  "type": "pie",
  "data": {
    "labels": ["A", "B", "C"],
    "datasets": [{ "data": [30, 50, 20] }]
  }
}
```

```chartjs
{
  "type": "bubble",
  "data": {
    "datasets": [
      { "label": "A", "data": [{ "x": 10, "y": 20, "r": 8 }, { "x": 25, "y": 35, "r": 15 }, { "x": 40, "y": 10, "r": 5 }] },
      { "label": "B", "data": [{ "x": 15, "y": 30, "r": 10 }, { "x": 30, "y": 15, "r": 12 }, { "x": 45, "y": 40, "r": 6 }] }
    ]
  }
}
```
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Init({ enable: { chartjs: true } })
    .then(() => MDParser.Refresh(out))
    .catch((err) => console.error(err.message));
</script>
````

### 정확한 언어 태그

`mermaid`, `math`, `chartjs`만 추가 렌더링이 적용되며, 다음은 일반 코드 블록으로 유지됩니다.

````demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
```latex
E = mc^2
```

```mathjax
E = mc^2
```

```mermaid-js
flowchart LR
  A --> B
```
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Init({ enable: { mermaid: true, latex: true, highlight: true } })
    .then(() => MDParser.Refresh(out))
    .catch((err) => console.error(err.message));
</script>
````

### 폴백

잘못된 Mermaid, 잘못된 수식, `data`가 없는 차트, 등록되지 않은 차트 유형은 모두 코드 블록으로 폴백합니다.

````demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
```mermaid
This is not Mermaid syntax
```

```math
\frac{1}{
```

```chartjs
{ "type": "bar" }
```

```chartjs
{ "type": "unknown", "data": { "datasets": [{ "data": [1, 2, 3] }] } }
```
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Init({ enable: { mermaid: true, latex: true, chartjs: true } })
    .then(() => MDParser.Refresh(out))
    .then(() => { console.log("rendered:", out.querySelectorAll("[data-rendered]").length, "code blocks:", out.querySelectorAll(".nanomd > pre.prettyprint").length); })
    .catch((err) => console.error(err.message));
</script>
````
