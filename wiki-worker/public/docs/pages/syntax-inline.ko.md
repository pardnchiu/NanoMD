# 인라인 서식

이 페이지에서는 굵게, 기울임, 취소선, 하이라이트, 아래 첨자, 위 첨자, 이스케이프, 코드 스팬, 인라인 수식을 설명합니다.

## 스타일

| 문법 | 출력 | 참고 |
|---|---|---|
| `**bold**`, `__bold__` | `<span class="md-bold">` | 문자나 숫자에 붙은 `__`는 변환되지 않습니다(예: `__init__x`) |
| `*em*`, `_em_` | `<em>` | 문자나 숫자 사이의 `_`는 변환되지 않습니다(예: `snake_case`) |
| `***both***`, `___both___` | 기울임을 감싼 굵게 | |
| `~~del~~` | `<del>` | |
| `==mark==` | `<mark>` | |
| `H~2~O` | `<sub>` | 안쪽에 공백 없음 |
| `x^2^` | `<sup>` | 안쪽에 공백 없음 |

스타일은 `**[link](https://nanomd.pardn.io)**`처럼 링크를 감쌀 수 있습니다.

## 이스케이프

백슬래시 뒤에 ASCII 구두점을 쓰면 그 문자가 그대로 출력됩니다. 예: `\*`, `\_`, `` \` ``, `\[`, `\$`, `\\`.

## 코드 스팬

| 문법 | 참고 |
|---|---|
| `` `code` `` | 내용은 더 이상 파싱되지 않습니다 |
| `` **bold `code`** `` | 코드 스팬은 굵게, 기울임, 취소선 등 스타일 안에 들어갈 수 있으며, 코드 안의 `**`는 스타일을 닫지 않습니다 |
| ```` `` a`b `` ```` | 여는 백틱과 닫는 백틱 수가 같으면 그보다 짧은 백틱 연속을 감쌀 수 있습니다 |
| 내용 양쪽에 공백 하나 | 양쪽에서 공백을 하나씩 제거하므로 내용을 백틱으로 시작할 수 있습니다 |
| 내용이 파일 경로 | `fileEndpoint`가 설정되어 있으면 파일 링크가 됩니다. [파일 링크](/ko/file-links)를 참고하십시오 |

## 인라인 수식

`$...$`는 `md-math-inline`을 출력하며, KaTeX를 활성화하면 `Refresh()`가 이를 렌더링합니다. [의존성과 Refresh](/ko/runtime-dependencies)를 참고하십시오. 다음은 변환되지 않습니다.

| 문법 | 이유 |
|---|---|
| `$5 and $10` | 닫는 `$` 뒤에 숫자가 옵니다 |
| `$ a $` | `$` 안쪽에 공백이 있습니다 |
| `$$a$$` | `$`가 두 개 연속됩니다 |
| `\$` | 이스케이프되었습니다 |

## 예제

### 스타일

모든 인라인 스타일을 한 단락에 담았습니다.

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
Inline: **bold**, __bold__, *italic*, _italic_, ***bold italic***, ___bold italic___, ~~deleted~~, ==marked==, H~2~O, x^2^, `code`
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```

### 이스케이프와 변환되지 않는 경우

이스케이프된 기호와 의도적으로 일반 텍스트로 남는 패턴입니다.

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
Escapes: \*not italic\*, \_\_not bold\_\_, \`not code\`, \[not a link\](https://a.com), \\ a backslash itself

Not converted: snake_case_name, __init__x, 2^10 and 3^ x, `a*b*c`
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```

### 코드 스팬

여러 백틱 코드 스팬, 짝이 맞지 않는 백틱 연속, 스타일 안의 코드입니다.

`````demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
Multi-backtick code: ```abc```, `` a`b ``, `` ``` ``, ``mismatched`, ```` a lone backtick run

Inside styles: **bold `code` here**, *`italic code`*, ~~`struck code`~~, **a `**` b**
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
`````

### 인라인 수식

인라인 수식은 KaTeX로 렌더링되며, 잘못된 수식은 `$...$`로 대체되고 금액은 텍스트로 남습니다.

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
Inline math: $E=mc^2$, $\frac{a}{b}$, $x_1 + x_2^{*}$, $\{a, b\}$, $\frac{1}{$ shows the source when invalid

Not math: prices $5 and $10, \$escaped\$, `$inside code$`, $ spaced $, $$a$$
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Init({ enable: { latex: true } })
    .then(() => MDParser.Refresh(out))
    .catch((err) => console.error(err.message));
</script>
```
