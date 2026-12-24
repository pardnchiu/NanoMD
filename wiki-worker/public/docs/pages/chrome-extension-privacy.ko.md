# NanoMD Chrome 확장 프로그램 개인정보 처리방침

시행일: 2026-10-21

이 방침은 Pardn Chiu가 게시한 Chrome용 NanoMD 확장 프로그램(Chrome 웹 스토어 ID `pdklinlfmpobpakengplkhbbneaamijd`)에 적용됩니다.

## 요약

NanoMD는 브라우저 안에서 로컬 Markdown 파일을 렌더링합니다. 개인 데이터나 사용자 데이터를 수집, 저장, 판매 또는 전송하지 않습니다.

## 확장 프로그램이 접근하는 데이터

| 데이터 | 목적 | 기기 밖으로 전송 |
|---|---|---|
| `file://`로 연 로컬 `.md` / `.markdown` 파일의 내용 | 페이지에서 HTML로 렌더링 | 아니요 |
| `Cmd/Ctrl + S`를 누른 뒤 저장 대화 상자에서 선택한 파일 | 편집한 내용을 기록 | 아니요 |

이 확장 프로그램은 `file:///*.md`와 `file:///*.markdown` 페이지에서만 실행됩니다. 백그라운드 서비스가 없고, 확장 프로그램 권한을 요청하지 않으며, 쿠키, `localStorage`, `chrome.storage`, 분석 또는 추적을 사용하지 않습니다.

## 네트워크 요청

Mermaid, KaTeX, Chart.js, code-prettify는 확장 프로그램에 번들되어 서버가 아닌 확장 프로그램 패키지에서 로드됩니다.

확장 프로그램은 자체적으로 요청을 보내지 않습니다. 사용자가 연 Markdown 파일에 원격 이미지, 동영상 또는 YouTube / Vimeo 임베드가 있으면, 브라우저는 일반 웹 페이지와 마찬가지로 해당 파일에 적힌 주소에서 리소스를 로드합니다. 이러한 서비스에는 각 서비스의 개인정보 처리방침이 적용됩니다.

## 데이터 공유

어떤 데이터도 제3자와 공유하거나 판매하거나 이전하지 않습니다. 어떤 데이터도 광고, 신용도 평가 또는 사용자가 연 파일의 렌더링과 관계없는 목적에 사용하지 않습니다.

## 변경

이 방침의 변경 사항은 새로운 시행일과 함께 이 페이지에 게시됩니다.

## 문의

이 방침에 관한 문의: [github.com/pardnchiu/NanoMD](https://github.com/pardnchiu/NanoMD/issues)에 이슈를 등록하거나 [dev@pardn.io](mailto:dev@pardn.io)로 이메일을 보내십시오.
