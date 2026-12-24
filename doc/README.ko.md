최종 업데이트: 2026-12-24

> [!NOTE]
> 이 README는 [SKILL](https://github.com/agenvoy/skill-readme-generate)로 생성되었습니다.

---

<p align="center">
<strong>FAST MARKDOWN TO AST AND HTML IN ONE PARSER!</strong>
</p>

<p align="center">
<a href="https://www.npmjs.com/package/@pardnchiu/nanomd"><img src="https://img.shields.io/npm/v/@pardnchiu/nanomd?include_prereleases&style=for-the-badge" alt="npm"></a>
<a href="https://www.jsdelivr.com/package/npm/@pardnchiu/nanomd"><img src="https://img.shields.io/jsdelivr/npm/hm/@pardnchiu/nanomd?include_prereleases&style=for-the-badge" alt="Downloads"></a>
<a href="https://www.npmjs.com/package/@pardnchiu/nanomd"><img src="https://img.shields.io/npm/l/@pardnchiu/nanomd?include_prereleases&style=for-the-badge" alt="License"></a>
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/nanomd/pdklinlfmpobpakengplkhbbneaamijd"><img src="./chrome_web_store.svg" alt="Available in the Chrome Web Store" height="48"></a>
</p>

<p align="center">
<a href="../README.md">English</a> · <a href="./README.zh.md">繁體中文</a> · <a href="./README.ja.md">日本語</a> · <strong>한국어</strong> · <a href="https://nanomd.pardn.io/ko/">문서</a>
</p>

---

> 브라우저와 Node에서 동작하는 Markdown to HTML 파서입니다. script 태그 하나 또는 import 한 줄로 사용하며, JSON AST, 필요할 때만 불러오는 Mermaid/KaTeX/Chart.js 렌더링, 안전하게 정제된 출력을 제공합니다

## 목차

- [기능](#기능)
- [벤치마크](#벤치마크)
- [Chrome 확장 프로그램](#chrome-확장-프로그램)
- [아키텍처](#아키텍처)
- [라이선스](#라이선스)
- [Author](#author)

## 기능

> `npm i @pardnchiu/nanomd` · [문서](./doc.ko.md) · [v1 지원 종료](./v1-deprecated.md) · [문서 사이트](https://nanomd.pardn.io/)

- **단일 패스 라인 파서** — 각 줄을 한 번만 스캔해 전체 트리를 구성합니다. 4 MB 문서를 약 90 ms에 렌더링하며, v1보다 30배 이상, 1 MB에서는 380배 이상 빠릅니다.
- **렌더러에 독립적인 AST** — `Parse()`는 노드 트리를 반환하고 `json()`은 이를 순수 데이터로 복사합니다. 웹과 SSR은 `html()`을 바로 사용하며, iOS나 Flutter용 네이티브 렌더러도 같은 출력 위에 구축할 수 있습니다.
- **GFM을 넘어서는 확장 문법** — 각주, 참조 링크, GitHub alert, 작업 목록, 인라인 및 블록 수식, 이미지 크기 지정, 동영상 삽입, `#tag` 링크, Markdown과 섞어 쓰는 인라인 HTML 태그가 기본으로 내장되어 있습니다.
- **폴백을 갖춘 온디맨드 의존성** — 활성화한 Mermaid, KaTeX, Chart.js, highlight.js만 로드하며, 유효하지 않은 블록은 일반 코드 블록으로 폴백합니다.
- **기본적으로 안전** — 텍스트와 속성은 출력 시 이스케이프되며, 원시 HTML에서는 위험한 태그, 이벤트 속성, `javascript:` URL이 제거됩니다.

## 벤치마크

[문서 사이트](https://nanomd.pardn.io/)의 문서 페이지를 하나의 문서로 합친 뒤 각 크기까지 반복하고, macOS의 headless Chrome 155에서 v1.11.6, v2, marked 18.1.1로 HTML을 렌더링했습니다. 각 케이스는 5회 워밍업한 뒤 최소 1.5초 동안 반복해 평균을 표시합니다. 3초를 넘는 호출은 한 번만 측정하고, 15초를 넘는 호출은 타임아웃으로 기록합니다. 나란히 비교한 렌더링 결과와 브라우저 내 벤치마크는 [NanoMD vs marked](https://nanomd.pardn.io/vs-marked)를 참고하십시오.

| 크기     | v1.11.6 `new MDParser().parse()` | v2 `Parse().html()` | marked `marked.parse()` | v1 / v2 | marked / v2 |
| -------- | -------------------------------- | ------------------- | ----------------------- | ------- | ----------- |
| 6.1 KB   | 3.23 ms                          | 0.097 ms            | 0.127 ms                | 33×     | 1.30×       |
| 42.2 KB  | 26.9 ms                          | 0.87 ms             | 1.08 ms                 | 31×     | 1.24×       |
| 405.2 KB | 1,402 ms                         | 9.15 ms             | 10.2 ms                 | 153×    | 1.11×       |
| 1.00 MB  | 8,853 ms                         | 23.1 ms             | 26.3 ms                 | 383×    | 1.14×       |
| 2.00 MB  | 타임아웃 (15 s 초과)             | 44.6 ms             | 53.9 ms                 | 타임아웃 | 1.21×       |
| 4.00 MB  | 타임아웃 (15 s 초과)             | 88.3 ms             | 101.7 ms                | 타임아웃 | 1.15×       |

Apple Silicon Mac의 Node.js 26에서 v2와 markdown-it 15.0.3을 4 KB부터 40 MB까지 비교했습니다. `bench/sample.md`를 각 크기까지 반복하고, 라이브러리와 크기마다 별도 프로세스에서 실행하며, 합계 1초 이상이 되는 최대 50회의 중앙값을 표시합니다. `npm run bench`로 재현할 수 있으며, 문법 차이와 나란히 렌더링한 결과는 [NanoMD vs markdown-it](https://nanomd.pardn.io/ko/vs-markdown-it)를 참고하십시오.

| 크기 | v2 `Parse().html()` | markdown-it `md.render()` | markdown-it / v2 |
| --- | --- | --- | --- |
| 4 KB | 0.17 ms | 0.32 ms | 1.83× |
| 40 KB | 1.56 ms | 2.49 ms | 1.60× |
| 400 KB | 17.0 ms | 29.1 ms | 1.71× |
| 4 MB | 176 ms | 314 ms | 1.78× |
| 40 MB | 1.90 s | 3.36 s | 1.77× |

## Chrome 확장 프로그램

> [Chrome 웹 스토어](https://chromewebstore.google.com/detail/nanomd/pdklinlfmpobpakengplkhbbneaamijd) · [가이드](https://nanomd.pardn.io/chrome-extension) · [개인정보 처리방침](https://nanomd.pardn.io/chrome-extension-privacy)

Chrome에서 로컬 `.md` 또는 `.markdown` 파일을 열면 NanoMD가 이 파서로 렌더링합니다. 왼쪽 편집기에 원본이, 오른쪽에 입력과 동시에 갱신되는 미리보기가 표시되며, Mermaid, KaTeX, Chart.js와 코드 하이라이트가 확장 프로그램에 번들로 포함되어 있습니다. `Cmd/Ctrl + S`는 편집한 내용을 선택한 파일에 다시 저장하고, 탭 제목의 `●`는 저장하지 않은 변경 사항을 표시합니다.

> [!IMPORTANT]
> Chrome은 기본적으로 확장 프로그램이 `file://` 페이지에 접근하지 못하게 합니다. 설치 후 `chrome://extensions`를 열고 NanoMD의 **세부정보**를 클릭한 다음 **파일 URL에 대한 액세스 허용**을 켜십시오. 그렇지 않으면 파일이 일반 텍스트로 표시됩니다.

## 아키텍처

> [전체 아키텍처](./architecture.ko.md)

```mermaid
graph LR
    Input[Markdown 텍스트] --> Block[블록 파싱 ParseLines]
    Block --> Inline[인라인 파싱 ParseInline]
    Inline --> Post[각주와 참조 링크 후처리]
    Post --> AST[AST]
    AST --> HTML["AST.html()"]
    AST --> JSON["AST.json()"]
    AST --> Native["네이티브 렌더링 iOS/Flutter (직접 구현)"]
    HTML --> Refresh["Refresh() 의존성 렌더링"]
    Init["Init() 의존성 로드"] --> Refresh
```

## 라이선스

이 프로젝트는 [MIT LICENSE](../LICENSE)에 따라 라이선스가 부여됩니다.

## Author

Just [open an issue](https://github.com/pardnchiu/NanoMD/issues/new) to share an idea.

<a href="https://github.com/pardnchiu/NanoMD/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=pardnchiu/NanoMD&cache_bust=2026-10-20" alt="NanoMD contributors" />
</a>

---

©️ 2024 [邱敬幃 Pardn Chiu](https://www.linkedin.com/in/pardnchiu)
