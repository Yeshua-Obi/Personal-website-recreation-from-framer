"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { SectionTitle } from "@/components/site-ui";
import styles from "./experience.module.css";

export type Entry = { title: string; date: string; role: string; description: string; href?: string };
const pageSize = 5;

function label(date: string) {
  if (!date) return null;
  if (date.length === 4) return date;
  return new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(date));
}

export function Experience({ entries }: { entries: Entry[] }) {
  const [page, setPage] = useState(0);
  const section = useRef<HTMLElement>(null);
  const pages = Math.ceil(entries.length / pageSize);
  const start = page * pageSize;

  function change(next: number) {
    if (next === page) return;
    setPage(next);
    section.current?.focus({ preventScroll: true });
    section.current?.scrollIntoView({ behavior: "instant" });
  }

  return <section className="resume-section shell" ref={section} tabIndex={-1} aria-labelledby="experience-title">
    <SectionTitle id="experience-title" number="01">Experience &amp; practice</SectionTitle>
    <div className={styles.status} aria-live="polite">
      {start + 1}–{Math.min(start + pageSize, entries.length)} of {entries.length} works
    </div>
    {entries.slice(start, start + pageSize).map(entry =>
      <article className="resume-row" key={entry.href || entry.title}>
        <div>
          <p className="eyebrow">{entry.role}</p>
          <h3>{entry.href ? <Link href={entry.href}>{entry.title} <span aria-hidden="true">↗</span></Link> : entry.title}</h3>
          {entry.date && <span><time dateTime={entry.date}>{label(entry.date)}</time></span>}
        </div>
        <p>{entry.description}</p>
      </article>)}
    {pages > 1 && <nav className={styles.pages} aria-label="Experience pages">
      <button disabled={!page} onClick={() => change(page - 1)}>← Newer</button>
      {Array.from({ length: pages }, (_, i) => <button key={i} aria-label={`Page ${i + 1}`}
        aria-current={i === page ? "page" : undefined} onClick={() => change(i)}>{i + 1}</button>)}
      <button disabled={page === pages - 1} onClick={() => change(page + 1)}>Older →</button>
    </nav>}
  </section>;
}
