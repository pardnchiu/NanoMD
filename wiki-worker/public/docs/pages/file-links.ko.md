# 파일 링크

`fileEndpoint`를 설정하면 문서 안의 로컬 파일 경로가 지정한 URL을 호출하는 클릭 가능한 링크가 됩니다. 이 페이지에서는 경로를 인식하는 방식과 엔드포인트 설정 방법을 설명합니다.

## 인식되는 경로

| 문법 | 예 |
|---|---|
| `~/`로 시작 | `~/Desktop/test.md` |
| 디렉터리가 두 개 이상인 절대 경로 | `/Users/pardn/a/b.go` |
| 파일 확장자가 있는 절대 경로 | `/tmp/demo.png` |
| 위의 경로가 코드 스팬 안에 있는 경우 | `` `/tmp/demo.png` `` |

경로에는 중국어, 일본어, 한국어 등의 문자를 쓸 수 있으며, 끝의 `.`이나 `/`는 경로에 포함되지 않습니다.

## 설정

```javascript
MDParser.Init({ fileEndpoint: "http://localhost:3000/v1/file/open?path={filepath}" });
```

| 항목 | 규칙 |
|---|---|
| `{filepath}` | 클릭 시 `encodeURIComponent(path)`로 치환됩니다. 여러 번 나타나도 됩니다 |
| 미설정 | 경로는 링크 없는 일반 텍스트로 렌더링됩니다. 코드 스팬 안의 경로는 `<code>`를 유지합니다 |
| 문자열이 아니거나 `{filepath}`가 없음 | `[Invalid] fileEndpoint: must be a string containing {filepath}`를 로그에 출력하고 미설정으로 취급합니다 |
| 출력 | `<a class="md-link md-file-link" data-path="...">` |
| 클릭 | `Refresh()`가 바인딩한 뒤 `fetch()`로 치환된 URL을 호출합니다 |
| 오류 | 2xx가 아니면 `[Upstream] <url>: HTTP <status>`, 연결에 실패하면 `[Unavailable] <url>: <reason>`을 로그에 출력합니다 |

`fileEndpoint`를 설정한 뒤 `Parse().html()`을 다시 호출해야 경로가 링크로 렌더링됩니다.

## 예제

### fileEndpoint 없이

비 ASCII 문자를 포함한 경로도 일반 텍스트로 남습니다.

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
Paths: ~/Desktop/test.md, /Users/pardn/a/b.go, `/tmp/demo.png`

Non-ASCII paths: /Users/pardn/Desktop/截圖2026-10-19凌晨1.03.32.png, ~/문서/보고서.md, /Users/pardn/ドキュメント/メモ.txt
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```

### fileEndpoint 사용

같은 경로가 `md-file-link` 앵커가 되며, 클릭하면 엔드포인트를 호출합니다.

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
Paths: ~/Desktop/test.md, /Users/pardn/a/b.go, `/tmp/demo.png`

Non-ASCII paths: /Users/pardn/Desktop/截圖2026-10-19凌晨1.03.32.png, ~/문서/보고서.md, /Users/pardn/ドキュメント/メモ.txt
</script>
<script>
  const out = document.getElementById("out");
  MDParser.Init({ fileEndpoint: "https://example.com/open?path={filepath}" });
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
  console.log([...out.querySelectorAll(".md-file-link")].map((a) => a.dataset.path).join("\n"));
</script>
```
