# Blocks

This page covers headings, paragraphs and blank lines, blockquotes with GitHub alerts, horizontal rules and raw HTML lines.

## Headings

| Syntax | Output |
|---|---|
| `#` to `######`, a space and text | `md-h1` to `md-h6` |
| `## heading ##` | A closing run of `#` after whitespace is removed: `heading` (since v2.0.12) |
| `## C#` | A `#` with no whitespace before it is part of the text: `C#` |
| Text followed by a `===` line | `md-h1` (Setext) |
| Text followed by a `---` line | `md-h2` (Setext) |
| Any heading with `Init({ parseHeading: true })` | `<h1>` to `<h6>` with the same class instead of `<span>`; see [API Reference](/parser-api) |

Headings accept every inline format.

## Paragraphs and Blank Lines

| Syntax | Result |
|---|---|
| Two adjacent lines of text | Merged into one paragraph joined by a newline, shown as a space |
| One or more blank lines | One `break` node; consecutive blank lines are output once |
| Blank lines at the end of the document | Not output |

## Blockquotes and Alerts

Lines that start with `>` form a blockquote whose content can hold any block; `>>` nests a blockquote.

When the first line is only `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` or `[!CAUTION]` (case-insensitive), the blockquote becomes the matching alert. With other text on the same line, or inside a nested blockquote, it stays a normal blockquote.

## Horizontal Rules

`***`, `---` or `___`: three or more of the same character, with optional spaces in between (such as `- - -`).

## Raw HTML

A whole line that starts with an HTML tag is kept as an `html` node; at output, dangerous tags, event attributes and `javascript:` URLs are removed. See [Security](/security).

A line that starts with a paired inline tag such as `<mark>` or `<sup>` is parsed as a paragraph instead, as long as it contains no tags other than those inline tags and `<br>`; see [HTML Tags](/syntax-inline#html-tags). Markdown inside a raw HTML line is not parsed.

Line breaks written inside raw HTML (`<br>`, `<br/>`, `<br />`) are output as `<br class="md-br">` and stay visible; the bare `<br>` the parser emits for blank lines is hidden by `parser.css`. Before v2.0.11 both were hidden, so a `<br>` between two badges did not break the line.

## Examples

### Headings

ATX headings 1 to 6 with inline formatting, and Setext headings.

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
# Heading H1 *(1)*
## Heading H2 _(1)_
### Heading ~~H3~~
#### Heading ==H4==
##### Heading H5
###### Heading H6

## Closing hashes are removed ##
### C# stays in the text

Setext H1^(2)^
===

Setext H2~(2)~
---
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```

### Paragraphs and Breaks

Adjacent lines merge into one paragraph; three blank lines still produce a single break.

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
Paragraph merge: two adjacent lines
become one paragraph joined by a soft break.

Three blank lines below produce a single break.



This line follows the merged break.
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```

### Blockquotes and Alerts

Nested quotes, the five GitHub alerts, and markers that stay plain blockquotes.

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
> First quote line
> Second quote line **bold**
>> Nested quote **bold**

> [!NOTE]
> Useful information users should know, even when skimming.

> [!TIP]
> Helpful advice, with **bold** and `code`.

> [!IMPORTANT]
> Key information users need to know.
>
> - Lists work inside
> - Second item

> [!WARNING]
> Urgent info that needs immediate attention.

> [!CAUTION]
> Advises about risks or negative outcomes.

Not alerts (marker only, text on the marker line, nested in a quote):

> [!NOTE]

> [!TIP] text on the same line

> Outer quote
>> [!WARNING]
>> Marker inside a nested quote
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```

### Raw HTML Line Breaks

A `<br>` inside a raw HTML block breaks the line, while the blank line between blocks adds no visible break.

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
<p align="center">
<a href="https://github.com/pardnchiu/NanoMD"><img src="https://img.shields.io/badge/NANOMD-PARSER-blue?style=for-the-badge" alt="NanoMD"></a><br>
<a href="https://www.npmjs.com/package/@pardnchiu/nanomd"><img src="https://img.shields.io/npm/v/@pardnchiu/nanomd?style=for-the-badge" alt="npm"></a>
</p>

<div>line one<br/>line two<br />line three</div>
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
  console.log(out.querySelectorAll("br.md-br").length + " author <br> kept, " + out.querySelectorAll("br:not(.md-br)").length + " blank-line <br> hidden");
</script>
```

### Horizontal Rules and Pipes

The three rule styles, and lines that contain `|` but are not tables.

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
Lines containing | that are not tables keep their block type:

# Heading A | B

> Quote a | b

***

- - -

___
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```
