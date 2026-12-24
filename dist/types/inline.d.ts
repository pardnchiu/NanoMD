import type { InlineNode } from "./types";
export declare function ParseInline(text: string): InlineNode[];
export declare function MaskInlineHTML(text: string, links: InlineNode[]): string;
