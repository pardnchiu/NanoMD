# Markdown to HTML: NanoMD vs markdown-it

This page renders the same Markdown with NanoMD and [markdown-it](https://github.com/markdown-it/markdown-it) 15.0.3 side by side, then compares render speed from 4 KB to 40 MB.

## Differences

markdown-it is compared with its default preset, `markdownit()`; syntax beyond CommonMark and GFM tables comes from plugins such as `markdown-it-footnote`.

| Item | NanoMD `Parse().html()` | markdown-it `md.render()` |
|---|---|---|
| Output structure | Classed elements such as `<span class="md-h1">` and `<span class="md-line">`, styled by `parser.css` inside `.nanomd`; see [HTML Output](/html-output) | Plain `<h1>`, `<p>` and other standard tags with no styles |
| `==mark==`, `H~2~O`, `x^2^` | `<mark>`, `<sub>`, `<sup>` | Left as text |
| `~~deleted~~` | `<del>` | `<s>` |
| `> [!NOTE]` alerts | `md-alert` blockquote with a title | Plain blockquote with the `[!NOTE]` text |
| Task lists `- [x]` | Disabled checkbox | List item with the `[x]` text |
| Footnotes `[^1]` | Reference link and a footnote section | `[^1]: text` is read as a link reference definition, so `[^1]` becomes a link to `text` |
| Inline math `$x^2$` | `md-math-inline` span for KaTeX | Left as text |
| Bare URL | Link with `target="_blank"` | Left as text; needs `linkify: true` |
| Raw HTML | Kept, with event attributes and dangerous tags removed | Escaped as text; `html: true` passes it through unchanged |
| `javascript:` link | Not converted to a link | Not converted to a link |
| JSON AST | `Parse()` returns a tree before `html()`; see [AST Nodes](/ast) | Flat token list from `md.parse()` |

## Raw HTML and XSS

Both libraries refuse `javascript:` links by default. They differ on raw HTML: markdown-it escapes all of it unless you pass `html: true`, and then it outputs the HTML as written, event attributes included, so it [recommends an external sanitizer](https://github.com/markdown-it/markdown-it/blob/master/docs/safety.md) for user input. NanoMD keeps raw HTML and removes what can run script.

| Input | NanoMD | markdown-it default | markdown-it `html: true` |
|---|---|---|---|
| `[click](javascript:console.log('clicked'))` | Plain text | Plain text | Plain text |
| `<img src="..." onload="...">` | Image kept, `onload` removed | Shown as escaped text, no image | Image kept, `onload` runs when it loads |

See [Security](/security) for every escaping and sanitizing rule.

## Speed

`bench/sample.md` in the repository, which mixes headings, inline formatting, nested lists, a code block, a table, a blockquote, an image and a reference link, is repeated to each size and rendered to HTML in Node.js 26 on an Apple Silicon Mac. Each library and size runs in its own process; the table shows the median of up to 50 runs that add up to at least one second, so 40 MB is a single run.

| Size | NanoMD `Parse().html()` | markdown-it `md.render()` | markdown-it / NanoMD | NanoMD throughput | markdown-it throughput |
|---|---|---|---|---|---|
| 4 KB | 0.17 ms | 0.32 ms | 1.83× | 22.4 MB/s | 12.2 MB/s |
| 40 KB | 1.56 ms | 2.49 ms | 1.60× | 25.1 MB/s | 15.7 MB/s |
| 400 KB | 17.0 ms | 29.1 ms | 1.71× | 23.0 MB/s | 13.4 MB/s |
| 4 MB | 176 ms | 314 ms | 1.78× | 22.7 MB/s | 12.8 MB/s |
| 40 MB | 1.90 s | 3.36 s | 1.77× | 21.1 MB/s | 11.9 MB/s |

Memory growth during the run at 4 MB was 499 MB for NanoMD and 818 MB for markdown-it, and at 40 MB 1,246 MB and 2,471 MB. The two outputs differ in structure, so the numbers compare the full render of each library rather than identical work: NanoMD also builds the AST and sanitizes HTML, and its output is about 52% larger because of the class attributes. Run `npm run bench` in the repository to repeat the measurement.

## Examples

### Same Markdown, Two Renderers

The left side is NanoMD, the right side is markdown-it with its default preset.

```demo
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1rem">
  <section><h4>NanoMD</h4><div id="nano" class="nanomd"></div></section>
  <section><h4>markdown-it</h4><div id="mdit"></div></section>
</div>
<script type="text/markdown" id="md">
# Release Notes

**Bold**, *italic*, ~~deleted~~, ==marked==, H~2~O, x^2^ and `code`.

> [!NOTE]
> GitHub alert blockquote.

- [x] Task done
- [ ] Task pending
  - Nested item

| Left | Center | Right |
|:---|:---:|---:|
| a | b | c |

Footnote reference[^1] and https://nanomd.pardn.io bare URL.

~~~js
console.log("hello");
~~~

<img src="/static/image/dog-7128749_640.jpg" width="120" onload="console.log('onload ran')">

[click](javascript:console.log('clicked'))

[^1]: Footnote definition.
</script>
<script type="module">
  import markdownit from "https://cdn.jsdelivr.net/npm/markdown-it@15.0.3/dist/browser/markdown-it.esm.min.mjs";

  const md = document.getElementById("md").textContent;
  document.getElementById("nano").innerHTML = MDParser.Parse(md).html();
  document.getElementById("mdit").innerHTML = markdownit().render(md);
</script>
```

### Speed in Your Browser

Press the button to time both libraries on the sample repeated to about 10 KB, 100 KB and 1 MB; each case runs for one second and the result table is rendered by NanoMD.

```demo
<button id="run">Run benchmark</button>
<div id="result" class="nanomd"></div>
<script type="text/markdown" id="md">
## Section

Paragraph with **bold**, *italic*, `code`, a [link](https://nanomd.pardn.io) and ~~deleted~~ text.

- Item one
- Item two
  1. Nested ordered
  2. Another

| Name | Value |
|---|---:|
| alpha | 1 |
| beta | 2 |

> Quoted line with *emphasis*.

~~~js
const sum = (a, b) => a + b;
~~~
</script>
<script type="module">
  import markdownit from "https://cdn.jsdelivr.net/npm/markdown-it@15.0.3/dist/browser/markdown-it.esm.min.mjs";

  const base = document.getElementById("md").textContent;
  const button = document.getElementById("run");
  const result = document.getElementById("result");
  const md = markdownit();
  const nano = (s) => MDParser.Parse(s).html();
  const mdit = (s) => md.render(s);

  function bench(fn, input) {
    for (let i = 0; i < 10; i++) fn(input);
    let runs = 0;
    const start = performance.now();
    while (performance.now() - start < 1000) {
      fn(input);
      runs++;
    }
    return (performance.now() - start) / runs;
  }

  button.addEventListener("click", async () => {
    button.disabled = true;
    const rows = ["| Size | NanoMD | markdown-it | markdown-it / NanoMD |", "|---|---|---|---|"];
    for (const kb of [10, 100, 1000]) {
      result.innerHTML = MDParser.Parse(`Running ${kb} KB...`).html();
      await new Promise((r) => setTimeout(r, 50));
      const input = Array(Math.ceil((kb * 1024) / base.length)).fill(base).join("\n");
      const a = bench(nano, input);
      const b = bench(mdit, input);
      rows.push(`| ${(input.length / 1024).toFixed(1)} KB | ${a.toFixed(3)} ms | ${b.toFixed(3)} ms | ${(b / a).toFixed(2)}× |`);
    }
    result.innerHTML = MDParser.Parse(rows.join("\n")).html();
    console.log(navigator.userAgent);
    button.disabled = false;
  });
</script>
```
