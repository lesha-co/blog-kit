/**
 * Default component registry.
 *
 * Maps every MDAST node type to a React component.
 * Edit this file to swap a renderer for any node type globally, or pass a
 * `components` prop to <MDRenderer> for per-instance overrides.
 *
 * MDAST node type reference: https://github.com/syntax-tree/mdast#nodes
 */

import { Heading } from "./nodes/Heading.tsx";
import { Paragraph } from "./nodes/Paragraph.tsx";
import { Text } from "./nodes/Text.tsx";
import { Strong } from "./nodes/Strong.tsx";
import { Emphasis } from "./nodes/Emphasis.tsx";
import { Delete } from "./nodes/Delete.tsx";
import { Blockquote } from "./nodes/Blockquote.tsx";
import { Image } from "./nodes/Image.tsx";
import { Link } from "./nodes/Link.tsx";
import { Table } from "./nodes/Table.tsx";
import { List } from "./nodes/List.tsx";
import { ListItem } from "./nodes/ListItem.tsx";
import { Code } from "./nodes/Code.tsx";
import { InlineCode } from "./nodes/InlineCode.tsx";
import { ThematicBreak } from "./nodes/ThematicBreak.tsx";
import { Html } from "./nodes/Html.tsx";
import { Root } from "./nodes/Root.tsx";
import { FootnoteReference } from "./nodes/FootnoteReference.tsx";
import { Yaml } from "./nodes/Yaml.tsx";

export const defaultComponents = {
  root: Root,
  heading: Heading,
  paragraph: Paragraph,
  text: Text,
  strong: Strong,
  emphasis: Emphasis,
  delete: Delete, // ~~strikethrough~~ (GFM)
  blockquote: Blockquote,
  image: Image,
  link: Link,
  // GFM table — only `table` is a top-level MDAST node type.
  // tableRow / tableCell are rendered internally by Table.jsx, not via NodeRenderer.
  table: Table,
  list: List,
  listItem: ListItem,
  code: Code,
  inlineCode: InlineCode,
  thematicBreak: ThematicBreak,
  html: Html,
  footnoteReference: FootnoteReference,
  yaml: Yaml,
};
