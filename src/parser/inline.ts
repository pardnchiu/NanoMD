import { ParseLink, RestoreLinks } from "./link";
import { HTML_INLINE_TYPES, MD_INLINE_TYPES, REGEX_HTML_INLINE, REGEX_MD_INLINE } from "./regex";
import type { InlineNode, MarkType } from "./types";

export function ParseInline(text: string): InlineNode[] {
  const { mask, links } = ParseLink(text);
  return parseStyle(MaskInlineHTML(mask, links), links);
}

export function MaskInlineHTML(text: string, links: InlineNode[]): string {
  let masked = text;
  let previous: string;
  do {
    previous = masked;
    masked = previous.replace(REGEX_HTML_INLINE, (_, tag: string, value: string) => {
      links.push({ type: HTML_INLINE_TYPES[tag.toLowerCase()], children: parseStyle(MaskInlineHTML(value, links), links) });
      return `\u0000${links.length - 1}\u0000`;
    });
  } while (masked !== previous);
  return masked;
}

function parseStyle(masked: string, links: InlineNode[]): InlineNode[] {
  const domMap: InlineNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  REGEX_MD_INLINE.lastIndex = 0;
  while ((match = REGEX_MD_INLINE.exec(masked))) {
    // * not matched, return as text
    if (match.index > last) {
      domMap.push(...RestoreLinks(masked.slice(last, match.index), links));
    }

    // * matched
    const target = match.findIndex((v, k) => k > 0 && v !== undefined);
    const children = RestoreLinks(match[target], links);
    const type = MD_INLINE_TYPES[target] as MarkType | "bem";
    domMap.push(type === "bem" ? { type: "b", children: [{ type: "em", children }] } : { type, children });
    last = REGEX_MD_INLINE.lastIndex;
  }

  // * not matched, return as text
  if (last < masked.length) {
    domMap.push(...RestoreLinks(masked.slice(last), links));
  }
  return domMap;
}
