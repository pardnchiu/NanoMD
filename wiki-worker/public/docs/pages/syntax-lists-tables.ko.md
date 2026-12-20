# 목록과 표

이 페이지에서는 순서 없는 목록, 순서 있는 목록, 중첩 목록, 작업 목록, 들여쓰기 너비 설정, 열 정렬이 있는 표를 설명합니다.

## 목록

| 문법 | 출력 |
|---|---|
| `- item`, `* item` | `<ul class="md-list">` |
| `1. item` | `<ol class="md-list">` |
| `3. item` | `<ol class="md-list" start="3">`. 첫 항목의 번호가 목록의 시작 번호가 됩니다(v2.0.12부터) |
| `- [ ] todo`, `- [x] done`, `- [X] done` | 비활성화된 체크박스가 있는 `<li class="md-task">` |
| 부모보다 깊은 들여쓰기 | 중첩 목록. 깊이에 따라 마커가 바뀝니다. `ul`은 disc, circle, square, `+`, `-`, `>`를, `ol`은 decimal, upper-alpha, lower-alpha, upper-roman, lower-roman, `>`를 사용합니다 |
| 다음 줄의 들여쓴 내용 | 같은 항목에 속하며 어떤 블록이든 담을 수 있습니다 |
| 다음 줄의 들여쓰지 않은 텍스트 | 다른 블록이 시작될 때까지 항목의 단락에 이어집니다 |

## 들여쓰기 너비

목록은 열 너비로 중첩을 판단하며, 탭의 너비는 `Init({ indent })`에서 정하고 기본값은 4입니다. 탭으로 중첩한 목록은 `indent: 2`에서 다른 수준으로 해석됩니다. [API 레퍼런스](/ko/parser-api)를 참고하십시오.

## 표

첫 행은 헤더이고 두 번째 행은 구분 행입니다. 각 셀은 `-`로 이루어지며, 양쪽의 `:`로 정렬을 지정합니다.

| 구분자 | 정렬 |
|---|---|
| `---` | 없음 |
| `:---` | 왼쪽 |
| `:---:` | 가운데 |
| `---:` | 오른쪽 |

셀에는 인라인 서식을 쓸 수 있습니다. 표는 내용에 맞춰 크기가 정해지고, 셀은 `40rem`에 도달하면 줄바꿈되며, 페이지보다 넓으면 `md-table-wrap` 안에서 가로로 스크롤됩니다. 셀에 `|` 문자 자체를 쓰려면 `\|`를 사용하십시오. 이는 코드 스팬 안과 행 끝에서도 동작합니다.

## 예제

### 목록

중첩된 글머리 기호, 순서 있는 항목, 3에서 시작하는 순서 있는 목록, 작업 항목입니다.

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
- Item one
- Item two
  - Nested item
- Item three

1. First
2. Second

A list starting at three:

3. Third
4. Fourth

- [ ] Todo
- [x] Done
- [X] Uppercase X also counts
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```

### 중첩 마커

`ul`과 `ol`의 6단계 중첩으로, 단계마다 고유한 마커를 사용합니다.

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
- Level 1
  - Level 2
    - Level 3
      - Level 4
        - Level 5
          - Level 6

1. Level 1
   1. Level 2
      1. Level 3
         1. Level 4
            1. Level 5
               1. Level 6
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```

### Indent 4

탭으로 들여쓴 항목이 내용이 4열에서 시작하는 항목 아래에 중첩됩니다.

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
1.  Ordered item, content starts at column 4
	- Nested item indented with a tab
</script>
<script>
  const out = document.getElementById("out");
  MDParser.Init({ indent: 4 });
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```

### Indent 2

`indent: 2`에서는 같은 탭이 4열에 도달하지 않으므로 목록이 둘로 나뉩니다.

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
1.  Ordered item, content starts at column 4
	- Nested item indented with a tab
</script>
<script>
  const out = document.getElementById("out");
  MDParser.Init({ indent: 2 });
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```

### 표

열 정렬, 셀 안의 인라인 서식, 그리고 한 셀 안에 남는 이스케이프된 `\|`입니다.

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
| Field | Description |
|:---|---:|
| a | **bold** |
| b | `code` |
| c | a \| b |
| d | `x \| y` |
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
  console.log("cells per row:", [...out.querySelectorAll("tr")].map((tr) => tr.children.length).join(" "));
</script>
```
