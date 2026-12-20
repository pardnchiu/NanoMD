# v1 지원 종료

v2는 Markdown 파서 `MDParser`만 제공합니다. 이 페이지는 제거된 v1 API와 그 대체 방법, 마이그레이션 예제, v1과 v2의 벤치마크를 정리합니다.

## 이전 이름: PDMarkdownKit

NanoMD는 처음에 npm에 `pdmarkdownkit`으로 공개되었습니다. 1.8.1 (2024-11-29)부터 `@pardnchiu/nanomd`로 배포되며, `pdmarkdownkit`은 1.8.2에서 멈췄고 이후의 모든 릴리스는 새 이름으로만 배포됩니다. 아직 `pdmarkdownkit`을 설치하는 프로젝트는 v1 에디터와 뷰어를 받게 되므로, 이 페이지를 따라 v2로 마이그레이션할 수 있습니다.

```bash
npm uninstall pdmarkdownkit
npm i @pardnchiu/nanomd
```

## v1 계속 사용하기

Removed in v2.0.0: v1의 `MDEditor`, `MDViewer`, `MDParser` 클래스는 1.x에만 남아 있으며 새 기능은 추가되지 않습니다. 에디터가 필요한 프로젝트는 1.11.6으로 고정합니다:

```html
<script src="https://cdn.jsdelivr.net/npm/@pardnchiu/nanomd@1.11.6/dist/NanoMD.js"></script>
```

```bash
npm i @pardnchiu/nanomd@1.11.6
```

정확한 버전으로 고정하십시오. `@latest`나 버전이 없는 URL은 v2로 해석됩니다.

## 제거된 API

| v1 | 제거 | v2 대체 방법 |
|---|---|---|
| `MDEditor` | Removed in v2.0.0 | `<textarea>`, CodeMirror, Monaco 등의 에디터를 사용하고 그 내용을 `MDParser.Parse()`에 전달합니다 |
| `MDViewer` | Removed in v2.0.0 | `container.innerHTML = MDParser.Parse(text).html()`을 설정하고 `MDParser.Refresh(container)`를 호출합니다 |
| `new MDParser({ standard }).parse(text)` | Removed in v2.0.0 | `MDParser.Parse(text).html()`; `standard` 옵션은 없어졌으며 전체 문법이 항상 활성화됩니다 |
| `PDMarkdownEditor` | Removed in v2.0.0 | 공개된 대체 방법 없음 |
| ESM export `editor`, `viewer` | Removed in v2.0.0 | `import { MDParser } from "@pardnchiu/nanomd"` |
| `sync.editor`, `sync.delay`, `sync.scroll` | Removed in v2.0.0 | 입력을 직접 감지하고 debounce합니다. 아래 마이그레이션 예제를 참고하십시오 |
| `emptyContent` | Removed in v2.0.0 | 내용이 비었을 때 무엇을 렌더링할지는 호출 측에서 결정합니다 |
| `hashtag.path`, `hashtag.target` | Removed in v2.0.0 | `MDParser.Init({ hashtagEndpoint: "/tags/{tag}" })`; [해시태그 링크](/ko/hashtag-links)를 참고하십시오 |
| `changeMode()`, `style.mode` | Removed in v2.0.0 | `.nanomd` 컨테이너에 `data-mode`를 설정합니다. [테마](/ko/theming)를 참고하십시오 |
| `style.fill` | Removed in v2.0.0 | `.nanomd` 컨테이너에 `data-fill="1"`을 설정합니다 |
| `download()`, `openfile()`, `undo()`, `redo()`, 키보드 단축키와 툴바 | Removed in v2.0.0 | `MDEditor`와 함께 제거되었습니다. 공개된 대체 방법 없음 |

## 파일과 스타일

| v1 | v2 |
|---|---|
| `dist/NanoMD.js` | `dist/parser.js` (전역 `MDParser`) |
| `dist/NanoMD.esm.js` | `dist/parser.esm.js` |
| `dist/NanoMD.css`, `dist/NanoMD-output.css` | `dist/parser.css`; `parser.js`가 같은 디렉터리에서 자동으로 로드합니다 |
| 컨테이너 클래스 `.pd-md-viewer` | `.nanomd` |
| 로드 시 Material Symbols, Mermaid, code-prettify 주입 | `MDParser.Init({ enable })`로 필요할 때 로드합니다. [의존성과 Refresh](/ko/runtime-dependencies)를 참고하십시오 |

## 동작 변경

| 항목 | v1.11.6 | v2 |
|---|---|---|
| 텍스트 안의 `$` | `@dollar@`로 렌더링됨 | 그대로 렌더링되며, `$...$` 쌍은 인라인 수식입니다 |
| YouTube/Vimeo 미리보기 | `hashtag.path` 없이는 생성되지 않음 | 삽입 플레이어가 항상 추가됩니다 |
| 원시 HTML | 정제되지 않음 | 위험한 태그, 이벤트 속성, `javascript:` URL이 제거됩니다 |
| 잘못된 Mermaid 문법 | Mermaid의 오류 그래픽을 표시 | 일반 코드 블록으로 폴백합니다 |
| 실행 환경 | 브라우저 DOM 필요 | `Parse()`와 `html()`은 Node.js와 Workers에서 실행됩니다 |

## v1과 v2 비교

이 사이트의 문서 페이지를 하나의 문서로 합친 뒤 각 크기까지 반복하고, macOS의 headless Chrome 155에서 HTML로 렌더링했습니다. 각 케이스는 5회 워밍업한 뒤 최소 1.5초 동안 반복해 평균을 표시합니다. 3초를 넘는 호출은 한 번만 측정하고, 15초를 넘는 호출은 타임아웃으로 기록합니다.

| 크기 | v1.11.6 `new MDParser().parse()` | v2 `Parse().html()` | v1 / v2 |
|---|---|---|---|
| 6.1 KB | 3.23 ms | 0.097 ms | 33× |
| 42.2 KB | 26.9 ms | 0.87 ms | 31× |
| 405.2 KB | 1,402 ms | 9.15 ms | 153× |
| 1.00 MB | 8,853 ms | 23.1 ms | 383× |
| 2.00 MB | 타임아웃 (15 s 초과) | 44.6 ms | 타임아웃 |
| 4.00 MB | 타임아웃 (15 s 초과) | 88.3 ms | 타임아웃 |

## 마이그레이션 예제

v1의 에디터와 뷰어 조합은 v2에서 임의의 에디터와 debounce된 렌더링으로 바뀝니다:

```demo
<textarea id="editor" rows="4" style="width:100%"># Hello

Edit me, the preview updates after you stop typing.</textarea>
<div id="viewer" class="nanomd"></div>
<script>
  const editor = document.getElementById("editor");
  const viewer = document.getElementById("viewer");
  let timer;

  function render() {
    viewer.innerHTML = MDParser.Parse(editor.value).html();
    MDParser.Refresh(viewer).catch((err) => console.error(err.message));
  }

  editor.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(render, 300);
  });
  render();
  console.log(viewer.querySelector(".md-h1").textContent);
</script>
```
