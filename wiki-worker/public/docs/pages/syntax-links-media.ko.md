# 링크와 미디어

이 페이지는 인라인 링크, 참조 링크, 상대 링크, 일반 URL과 자동 링크, 이미지 크기 지정, 동영상, YouTube 또는 Vimeo 삽입을 다룹니다.

## 링크

| 문법 | 설명 |
|---|---|
| `[text](https://example.com)` | 인라인 링크이며, 새 탭에서 열립니다 |
| `[text](https://example.com "title")` | 제목에는 큰따옴표나 작은따옴표를 사용할 수 있습니다 |
| `[![alt](badge.svg)](https://example.com)`, `[![alt](badge.svg)][ref]`, ``[`code` and $x$](https://example.com)`` | 인라인 링크와 참조 링크 모두 링크 텍스트에 이미지 (크기 포함), 인라인 코드, 인라인 수식을 넣을 수 있습니다 |
| `[text](./a.md)`, `[text](../b.md)`, `[text](/c)`, `[text](#anchor)` | 상대 경로와 앵커 |
| `[mail](mailto:a@example.com)`, `[call](tel:+886912345678)` | `mailto:`와 `tel:` 링크는 `target="_blank"` 없이 같은 페이지에서 열립니다. 참조 정의에서도 동작합니다 |
| `https://example.com` | 일반 URL은 링크가 되며, 끝의 문장 부호는 텍스트로 남습니다 |
| `<https://example.com>` | 자동 링크입니다. 꺾쇠괄호는 문법의 일부이므로 렌더링되지 않습니다 (v2.0.12부터) |
| `[text][ref]`와 `[ref]: https://example.com "title"` | 참조 링크입니다. `ref`는 대소문자를 구분하지 않으며, 정의 줄은 출력되지 않습니다 |

다른 스킴 (`javascript:`, `ftp:` 등)의 URL은 링크가 되지 않고 일반 텍스트로 남습니다. 스킴은 소문자여야 하며 (`MAILTO:`는 텍스트로 남습니다), 단독 `mailto:` 주소는 링크가 되지 않습니다.

## 이미지와 동영상

| 문법 | 출력 |
|---|---|
| `![alt](a.png "title")` | `<img class="md-img">` |
| `![a](a.png)(300x200)` | 너비 300px, 높이 200px |
| `![a](a.png)(50%x)` | 너비만 지정합니다. `%`가 붙은 숫자는 백분율입니다 |
| `![a](a.png)(x120)` | 높이만 지정합니다 |
| `![a](a.png)(120)` | 너비와 높이가 같습니다 |
| `![a](a.mp4)`, `![a](a.mov)` | `<video controls>`이며, 크기 지정도 같은 방식으로 동작합니다 |

## 삽입 플레이어

링크가 YouTube (`youtube.com/watch?v=`, `youtu.be/`, `/embed/`) 또는 Vimeo를 가리키면 링크 뒤에 삽입 플레이어가 붙습니다.

## 예제

### 링크

인라인 링크, 일반 URL, 자동 링크, URL을 감싸는 스타일, 상대 경로, 제목입니다.

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
Links: [NanoMD](https://nanomd.pardn.io), bare URL https://github.com/pardnchiu/NanoMD.

Autolinks: <https://nanomd.pardn.io>, <https://github.com/pardnchiu/NanoMD>

Styles around bare URLs: **https://nanomd.pardn.io**, ~~https://github.com~~, *https://nanomd.pardn.io*, _https://github.com_

Relative: [same dir](./other.md), [parent](../README.md), [root](/docs/a.md), [anchor](#md-fn-1), [javascript: rejected](javascript:alert(1))

Same page: [mail](mailto:dev@pardn.io), [call](tel:+886912345678), bare mailto:dev@pardn.io

Titles: [NanoMD](https://nanomd.pardn.io "NanoMD docs"), [GitHub](https://github.com/pardnchiu/NanoMD 'single-quoted title')
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```

### 링크가 걸린 이미지

링크 텍스트 안의 이미지는 배지처럼 클릭할 수 있는 이미지가 되며, 링크 텍스트 안의 인라인 코드와 수식도 렌더링됩니다.

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
Badge: [![Awesome Go](https://awesome.re/mentioned-badge.svg)](https://github.com/avelino/awesome-go)

Image with text: [dog ![dog](/static/image/dog-7128749_640.jpg)(x40) photo](https://nanomd.pardn.io)

Code and math: [`Parse()`](https://nanomd.pardn.io/parser-api), [formula $E=mc^2$](https://nanomd.pardn.io/syntax-inline)
</script>
<script>
  MDParser.Init({ enable: { latex: true } }).then(() => {
    const out = document.getElementById("out");
    out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
    MDParser.Refresh(out);
    console.log(out.querySelectorAll("a > img").length, "linked images");
  });
</script>
```

### 참조 링크

대소문자를 구분하지 않는 레이블, 제목, 상대 경로 대상, 참조를 감싸는 스타일, 정의되지 않은 레이블입니다.

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
References: [NanoMD][nanomd], [different case][NANOMD], [with title][gh], [relative][rel], **[bold around][nanomd]**, [undefined][missing]

[nanomd]: https://nanomd.pardn.io
[gh]: https://github.com/pardnchiu/NanoMD "GitHub source"
[rel]: ./other.md
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```

### 이미지와 동영상

제목, 두 크기 지정, 너비만, 높이만, 단일 정사각형 값, 그리고 동영상입니다.

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
Image: ![dog](/static/image/dog-7128749_640.jpg "dog")

Size: ![flamingo](/static/image/flamingo-9190160_640.jpg)(300x200)

Width only: ![hippopotamus](/static/image/hippopotamus-9147023_640.jpg)(50%x)

Height only: ![stilt](/static/image/stilt-8593487_640.jpg)(x120)

Square: ![corn](/static/image/corn-9135131_640.jpg)(120) one value sets both

Video: ![video](/static/image/233867_tiny.mp4 "video title")(320x)
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```

### YouTube와 Vimeo

YouTube 또는 Vimeo를 가리키는 링크와 일반 URL에는 삽입 플레이어가 붙습니다.

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
YouTube: [Me at the zoo](https://www.youtube.com/watch?v=jNQXAC9IVRw)

YouTube bare URL: https://youtu.be/jNQXAC9IVRw

Vimeo: [The New Vimeo Player](https://vimeo.com/76979871)
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```
