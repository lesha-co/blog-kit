import { NodeRenderer } from "../NodeRenderer.tsx";
import type { AlignType } from "mdast";

/**
 * GFM table components.
 *
 * GFM MDAST table structure: table > tableRow* > tableCell*
 * There are no tableHead / tableBody wrapper nodes — the first tableRow is the header.
 *
 * node.align (on table) — array of 'left' | 'right' | 'center' | null, one per column.
 *
 * No-header convention: if every cell in the first row is empty, it is rendered
 * as a regular body row instead of a <thead>. Write:
 *   |  |  |
 *   |--|--|
 *   | a| b|
 */

function isEmptyRow(row: import("mdast").TableRow): boolean {
  return row.children.every((cell) => cell.children.length === 0);
}

export function Table({ node }: { node: import("mdast").Table }) {
  const [head, ...bodyRows] = node.children;
  const skipHead = head && isEmptyRow(head);

  return (
    <div className="table-wrapper">
      <table>
        {head && !skipHead && <TableHead node={head} align={node.align} />}
        {bodyRows.length > 0 && (
          <tbody>
            {bodyRows.map((row, i) => (
              <TableRow
                key={i}
                node={row}
                align={node.align}
                isHeader={false}
              />
            ))}
          </tbody>
        )}
      </table>
    </div>
  );
}

export function TableHead({
  node,
  align,
}: {
  node: import("mdast").TableRow;
  align: import("mdast").Table["align"];
}) {
  return (
    <thead>
      <TableRow node={node} align={align} isHeader />
    </thead>
  );
}

export function TableRow({
  node,
  align,
  isHeader,
}: {
  node: import("mdast").TableRow;
  align: import("mdast").Table["align"];
  isHeader: boolean;
}) {
  return (
    <tr>
      {node.children.map((cell, i) => (
        <TableCell key={i} node={cell} align={align?.[i]} isHeader={isHeader} />
      ))}
    </tr>
  );
}

export function TableCell({
  node,
  align,
  isHeader,
}: {
  node: import("mdast").TableCell;
  align: AlignType | undefined;
  isHeader: boolean;
}) {
  const Tag = isHeader ? "th" : "td";
  return (
    <Tag style={{ textAlign: align ?? undefined }}>
      {node.children.map((child, i) => (
        <NodeRenderer key={i} node={child} />
      ))}
    </Tag>
  );
}
