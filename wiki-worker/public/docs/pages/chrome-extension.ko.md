# NanoMD Chrome 확장 프로그램

[NanoMD 확장 프로그램](https://chromewebstore.google.com/detail/nanomd/pdklinlfmpobpakengplkhbbneaamijd)은 이 사이트에서 설명하는 것과 같은 파서로 로컬 Markdown 파일을 렌더링하는 Chrome용 Markdown 뷰어입니다. `.md` 파일을 열면 코드도 서버도 없이 에디터와 실시간 Markdown 미리보기가 나란히 표시됩니다.

<a href="https://chromewebstore.google.com/detail/nanomd/pdklinlfmpobpakengplkhbbneaamijd"><img src="/static/image/chrome_web_store.svg" alt="Available in the Chrome Web Store" height="48"></a>

## 설치

1. [Chrome 웹 스토어](https://chromewebstore.google.com/detail/nanomd/pdklinlfmpobpakengplkhbbneaamijd)에서 NanoMD를 설치합니다.
2. 파일 액세스를 켭니다(아래 참고).
3. `.md` 또는 `.markdown` 파일을 Chrome으로 끌어다 놓거나 해당 `file://` 경로를 엽니다.

## 파일 액세스 켜기

> [!IMPORTANT]
> Chrome은 기본적으로 확장 프로그램이 `file://` 페이지에서 실행되지 않도록 합니다. **파일 URL에 대한 액세스 허용**을 켜기 전까지 NanoMD는 실행되지 않으며 파일은 일반 텍스트로 표시됩니다.

1. `chrome://extensions`를 엽니다.
2. NanoMD의 **세부정보**를 클릭합니다.
3. **파일 URL에 대한 액세스 허용**을 켭니다.

이미 열려 있던 Markdown 탭은 새로고침하십시오.

## 편집과 미리보기

| 영역 | 동작 |
|---|---|
| 왼쪽 | 파일 내용을 담은 소스 에디터 |
| 오른쪽 | `MDParser.Parse().html()`로 렌더링한 미리보기. 입력이 멈추고 200 ms 뒤에 다시 렌더링합니다 |
| 아래쪽 | NanoMD 저장소로 연결되는 푸터 |

이 사이트의 모든 문법은 미리보기에서 동작하며, [Mermaid, 수식, Chart.js 블록](/ko/syntax-code)도 포함됩니다. Mermaid, KaTeX, Chart.js, code-prettify는 확장 프로그램에 번들되어 패키지에서 로드되므로 다이어그램과 수식이 오프라인에서도 렌더링됩니다.

## 저장

| 동작 | 결과 |
|---|---|
| 에디터에 입력 | 탭 제목 앞에 `●`가 표시됩니다 |
| 첫 번째 `Cmd/Ctrl + S` | 현재 파일 이름을 제안하는 저장 대화 상자가 열리고, 선택한 파일에 기록되며 `●`가 사라집니다 |
| 같은 탭에서 이후의 `Cmd/Ctrl + S` | 묻지 않고 같은 파일을 덮어씁니다 |
| 대화 상자 취소 | 아무것도 기록되지 않으며 편집 내용은 에디터에 남습니다 |

Chrome은 `file://` 페이지에 직접 다시 쓸 수 없으므로 첫 저장에서는 항상 대상을 묻습니다. 원본 파일을 선택하면 덮어씁니다. 탭을 닫거나 새로고침하면 저장하지 않은 편집 내용은 사라집니다.

## 범위

- `file:///*.md`와 `file:///*.markdown`에서만 실행되며, 웹사이트에서 제공되는 Markdown은 그대로 둡니다.
- 확장 프로그램 권한을 요청하지 않으며 자체적으로 요청을 보내지 않습니다. 파일에 작성된 원격 이미지, 동영상, YouTube / Vimeo 임베드는 일반 웹 페이지와 마찬가지로 로드됩니다.

전체 데이터 처리는 [개인정보 처리방침](/ko/chrome-extension-privacy)을 참고하십시오.
