"use client";

import { useState } from "react";
import { ActionLink } from "@/components/site-ui";
import { SourceImage } from "@/components/source-image";
import styles from "./manual.module.css";

type Clip = { id: string; title: string };
type Look = { src: string; caption: string };

function Steps({ count, index, select, label }: {
  count: number; index: number; select: (index: number) => void; label: string;
}) {
  if (count < 2) return null;
  return <div className={styles.steps}>
    <span aria-live="polite">{String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
    <button aria-label={`Previous ${label}`} onClick={() => select((index + count - 1) % count)}>←</button>
    <button aria-label={`Next ${label}`} onClick={() => select((index + 1) % count)}>→</button>
  </div>;
}

export function Gaming({ clips }: { clips: Clip[] }) {
  const [index, select] = useState(0);
  const clip = clips[index];
  const channel = "https://www.youtube.com/@J_TheObi";
  return <div>
    {clip ? <iframe className={styles.screen} key={clip.id} title={clip.title}
      src={`https://www.youtube-nocookie.com/embed/${clip.id}`}
      loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      : <a href={channel} className={styles.arcade}>
        <svg viewBox="0 0 240 150" fill="none" stroke="currentColor" strokeWidth="5" aria-hidden="true">
          <path d="M111 37C91 2 154 30 138 0M78 40C50 31 33 50 25 88S26 148 52 126L77 103H163L188 126C214 148 223 126 215 88S190 31 162 40Z" fill="var(--ink)" />
          <path d="M53 73H87M70 56V90" strokeWidth="10"/>
          <circle cx="161" cy="82" r="8" fill="var(--teal)"/><circle cx="183" cy="64" r="8" fill="var(--lilac)"/>
          <path d="M105 86H115M125 86H135"/>
        </svg>
        <span>Theobi ↗</span>
      </a>}
    <div className={styles.controls}>
      <ActionLink href={channel}>@J_TheObi</ActionLink>
      <Steps count={clips.length} index={index} select={select} label="clip" />
    </div>
  </div>;
}

export function Journal({ looks }: { looks: Look[] }) {
  const [index, select] = useState(0);
  const look = looks[index];
  return <figure>
    <div className={styles.photo}>
      <SourceImage src={look.src} alt={look.caption} fill sizes="(max-width: 760px) 90vw, 44vw" />
    </div>
    <figcaption className={styles.controls}>
      <span className="handwritten">{look.caption}</span>
      <Steps count={looks.length} index={index} select={select} label="look" />
    </figcaption>
  </figure>;
}
