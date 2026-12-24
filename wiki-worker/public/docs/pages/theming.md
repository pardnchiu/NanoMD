# Theming

All NanoMD styles are scoped to the `.nanomd` container; this page covers how the styles load, the dark mode attributes, the fixed font sizes and the CSS variables you can override.

## Loading

| Case | Style source |
|---|---|
| `<script src=".../parser.js">` | `parser.css` from the same directory is inserted into `<head>` automatically |
| ESM | `parser.css` is loaded from the same directory via `import.meta.url` |
| A bundler moves the files | `import "@pardnchiu/nanomd/parser.css"` yourself |
| `<script src=".../parser.js" data-nanomd-css="off">` | Nothing is inserted; use it when the page already inlines or links `parser.css` |

### Skip the Automatic Stylesheet

A second copy of `parser.js` with `data-nanomd-css="off"` adds no stylesheet; the same copy without it adds one.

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

## Container Attributes

| Attribute | Effect |
|---|---|
| `class="nanomd"` | Applies all styles; put the output of `html()` inside this container |
| `data-mode="dark"` | Forces dark |
| `data-mode="light"` | Forces light; without it the system `prefers-color-scheme` applies |
| `data-fill="1"` | Positions the container absolutely to fill the nearest positioned ancestor |

## CSS Variables

`.nanomd` defines these variables on itself, so values set on an ancestor are replaced; override them on the `.nanomd` element, with an inline `style` or a selector at least as specific as `.nanomd[data-mode="dark"]` so the override also holds in dark mode:

| Variable | Used for |
|---|---|
| `--text`, `--text-color`, `--ink` | Body text, alert text, bold and table text |
| `--accent` | Links, blockquote border, footnote references |
| `--gray`, `--gray-2`, `--gray-3` | Striped table rows and code span and `<kbd>` background, borders, secondary text and `<small>` |
| `--code-bg`, `--code-hover` | Code block background, hover background |
| `--code-success`, `--code-error` | Code background after a successful or failed copy |
| `--copy-bg` | Copy button background |
| `--mark` | `==mark==` background |
| `--alert-note`, `--alert-tip`, `--alert-important`, `--alert-warning`, `--alert-caution` | Colors of the five alerts; `--alert-tip` also colors the `<ins>` underline |

```demo
<div id="out" class="nanomd" data-mode="dark" style="--accent:#e11d48;--mark:#f59e0b;padding:16px">
</div>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse("> [!TIP]\n> Dark mode with a custom [accent](https://nanomd.pardn.io) and ==mark==.").html();
  addEventListener("load", () => console.log(getComputedStyle(out.querySelector(".md-link")).color));
</script>
```

## Font Sizes

Block elements use fixed `rem` sizes, so they stay the same whatever font size the host page or the `.nanomd` container sets; paragraphs and inline formatting follow the container:

| Element | Font size |
|---|---|
| Headings `md-h1` to `md-h6` | `1.75rem`, `1.5rem`, `1.25rem`, `1.125rem`, `1rem`, `0.875rem` |
| Lists, list items, blockquotes, alerts and alert titles | `1rem` |
| Table cells `th`, `td` and the footnote section `md-footnotes` | `0.875rem` |
| Inline code | `0.875rem`; `0.75rem` inside tables |
| Code blocks, file name tab and copy button | `0.75rem` |
| Paragraphs `md-line` | Inherit the font size of `.nanomd` |
| `del`, `b`, `strong`, `i`, `em`, `mark` | Inherit their parent |
| `sub`, `sup` | `smaller`, relative to their parent |
| `kbd`, `small` | `0.8em`, relative to their parent |

`.nanomd` also sets `text-size-adjust: 100%`, so mobile browsers such as iOS Safari do not enlarge text inside blocks wider than the screen, for example a table that scrolls sideways. Pinch zoom and the system text size still apply.

The container below sets `font-size:20px`; the paragraph, bold text and `sub` follow it while the list, blockquote, table and footnotes keep their fixed sizes.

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
