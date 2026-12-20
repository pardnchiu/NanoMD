# Release Notes

This paragraph has **bold**, *italic*, ~~strike~~, `inline code` and a [link](https://example.com/docs?page=1).
A second line keeps the paragraph going with more **mixed *nested* emphasis** and plain text for realistic density.

## Features

- Parse headings, paragraphs and lists
- Render `code` spans and [references][ref]
  - Nested item with **bold**
  - Another nested item
- Tables and blockquotes

1. First ordered step
2. Second ordered step
3. Third ordered step

> Blockquote line with *emphasis* and `code`.
> Second quoted line.

```js
function add(a, b) {
  return a + b;
}
console.log(add(1, 2));
```

| Name | Type | Default |
|------|------|---------|
| indent | number | 4 |
| parseHeading | boolean | false |
| fileEndpoint | string | "" |

---

![image](https://example.com/image.png)

[ref]: https://example.com/reference

