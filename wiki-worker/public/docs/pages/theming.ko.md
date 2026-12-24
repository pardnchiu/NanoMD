# 테마

NanoMD의 모든 스타일은 `.nanomd` 컨테이너 범위로 한정됩니다. 이 페이지는 스타일이 로드되는 방식, 다크 모드 속성, 고정 글꼴 크기, 재정의할 수 있는 CSS 변수를 다룹니다.

## 로드

| 경우 | 스타일 출처 |
|---|---|
| `<script src=".../parser.js">` | 같은 디렉터리의 `parser.css`가 `<head>`에 자동으로 삽입됩니다 |
| ESM | `import.meta.url`을 통해 같은 디렉터리의 `parser.css`를 로드합니다 |
| 번들러가 파일을 옮기는 경우 | `import "@pardnchiu/nanomd/parser.css"`를 직접 작성합니다 |
| `<script src=".../parser.js" data-nanomd-css="off">` | 아무것도 삽입하지 않습니다. 페이지가 이미 `parser.css`를 인라인하거나 링크할 때 사용합니다 |

### 자동 스타일시트 건너뛰기

`data-nanomd-css="off"`를 붙인 두 번째 `parser.js`는 스타일시트를 추가하지 않고, 이 속성이 없는 같은 파일은 스타일시트를 하나 추가합니다.

```demo
<script>
  const count = () => document.querySelectorAll('link[rel="stylesheet"][href$="parser.css"]').length;
  const load = (off) => new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = document.querySelector('script[src$="parser.js"]').src;
    if (off) s.dataset.nanomdCss = "off";
    s.onload = resolve;
    document.head.appendChild(s);
  });
  console.log("loaded once:", count());
  load(true)
    .then(() => console.log("with data-nanomd-css=off:", count()))
    .then(() => load(false))
    .then(() => console.log("without it:", count()));
</script>
```

## 컨테이너 속성

| 속성 | 효과 |
|---|---|
| `class="nanomd"` | 모든 스타일을 적용합니다. `html()`의 출력을 이 컨테이너 안에 넣습니다 |
| `data-mode="dark"` | 다크 모드를 강제합니다 |
| `data-mode="light"` | 라이트 모드를 강제합니다. 지정하지 않으면 시스템의 `prefers-color-scheme`이 적용됩니다 |
| `data-fill="1"` | 컨테이너를 절대 위치로 배치해 가장 가까운 위치 지정 조상 요소를 채웁니다 |

## CSS 변수

`.nanomd`는 이 변수들을 자기 자신에 정의하므로 조상 요소에 설정한 값은 덮어써집니다. `.nanomd` 요소에서 인라인 `style`이나 `.nanomd[data-mode="dark"]` 이상의 우선순위를 가진 선택자로 재정의해야 다크 모드에서도 재정의가 유지됩니다:

| 변수 | 용도 |
|---|---|
| `--text`, `--text-color`, `--ink` | 본문 텍스트, alert 텍스트, 굵은 글씨와 표 텍스트 |
| `--accent` | 링크, blockquote 테두리, 각주 참조 |
| `--gray`, `--gray-2`, `--gray-3` | 표의 줄무늬 행과 코드 스팬·`<kbd>` 배경, 테두리, 보조 텍스트와 `<small>` |
| `--code-bg`, `--code-hover` | 코드 블록 배경, hover 배경 |
| `--code-success`, `--code-error` | 복사 성공 또는 실패 후의 코드 배경 |
| `--copy-bg` | 복사 버튼 배경 |
| `--mark` | `==mark==` 배경 |
| `--alert-note`, `--alert-tip`, `--alert-important`, `--alert-warning`, `--alert-caution` | 다섯 가지 alert의 색상. `--alert-tip`은 `<ins>` 밑줄에도 쓰입니다 |

```demo
<div id="out" class="nanomd" data-mode="dark" style="--accent:#e11d48;--mark:#f59e0b;padding:16px">
</div>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse("> [!TIP]\n> Dark mode with a custom [accent](https://nanomd.pardn.io) and ==mark==.").html();
  addEventListener("load", () => console.log(getComputedStyle(out.querySelector(".md-link")).color));
</script>
```

## 글꼴 크기

블록 요소는 고정된 `rem` 크기를 사용하므로 호스트 페이지나 `.nanomd` 컨테이너가 어떤 글꼴 크기를 설정하든 동일하게 유지됩니다. 문단과 인라인 서식은 컨테이너를 따릅니다:

| 요소 | 글꼴 크기 |
|---|---|
| 제목 `md-h1`부터 `md-h6` | `1.75rem`, `1.5rem`, `1.25rem`, `1.125rem`, `1rem`, `0.875rem` |
| 목록, 목록 항목, blockquote, alert와 alert 제목 | `1rem` |
| 표 셀 `th`, `td`와 각주 섹션 `md-footnotes` | `0.875rem` |
| 인라인 코드 | `0.875rem`; 표 안에서는 `0.75rem` |
| 코드 블록, 파일 이름 탭과 복사 버튼 | `0.75rem` |
| 문단 `md-line` | `.nanomd`의 글꼴 크기를 상속합니다 |
| `del`, `b`, `strong`, `i`, `em`, `mark` | 부모 요소를 상속합니다 |
| `sub`, `sup` | 부모 요소 기준 `smaller` |
| `kbd`, `small` | 부모 요소 기준 `0.8em` |

`.nanomd`는 `text-size-adjust: 100%`도 설정하므로, iOS Safari 같은 모바일 브라우저가 옆으로 스크롤되는 표처럼 화면보다 넓은 블록 안의 텍스트를 확대하지 않습니다. 핀치 줌과 시스템 텍스트 크기는 그대로 적용됩니다.

아래 컨테이너는 `font-size:20px`을 설정합니다. 문단, 굵은 텍스트, `sub`는 이를 따르고 목록, blockquote, 표, 각주는 고정 크기를 유지합니다.

```demo
<div id="out" class="nanomd" style="font-size:20px"></div>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse("Paragraph with **bold** and H~2~O[^1]\n\n- List item\n\n> Quote\n\n| A |\n|---|\n| cell |\n\n[^1]: Footnote").html();
  addEventListener("load", () => {
    for (const sel of [".md-line", ".md-bold", "sub", ".md-list li", ".md-quote", ".md-table td", ".md-footnotes"]) {
      console.log(sel, getComputedStyle(out.querySelector(sel)).fontSize);
    }
  });
</script>
```
