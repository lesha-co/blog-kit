import Link from "next/link";
import { ThematicBreak } from "./nodes/ThematicBreak.tsx";
import type { FooterLink } from "../config.ts";

export function Footer({ links }: { links: FooterLink[] }) {
  return (
    <footer>
      <ThematicBreak />
      <ul>
        {links.map(({ href, label }) => (
          <li key={href}>
            <Link href={href}>{label}</Link>
          </li>
        ))}
      </ul>
    </footer>
  );
}
