"use client";

import { useState } from "react";
import styles from "./manual.module.css";

type Poem = { title: string; intro: string; opening: string; ending: string; image: string; alt: string };

export function Writing({ poems }: { poems: Poem[] }) {
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const poem = poems[index];
  function move(step: number) {
    setExpanded(false);
    setIndex(current => (current + step + poems.length) % poems.length);
  }

  return <article id="writing">
    <div>
      <span className="eyebrow">02 / Writing</span>
      <h3>{poem.title}</h3>
      <p>{poem.intro}</p>
      <img className={styles.illustration} src={poem.image} loading="lazy" width="1536" height="1024" alt={poem.alt} />
    </div>
    <section className={styles.slides} aria-label="Poems" aria-roledescription="carousel">
      <div className={styles.paper}>
        <blockquote>{poem.opening}</blockquote>
        {expanded && <>
          <blockquote>{poem.ending}</blockquote>
          <cite>— Yeshua Obi</cite>
        </>}
        <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? "Close poem ↑" : "Read the rest ↓"}
        </button>
      </div>
      {poems.length > 1 && <div className={styles.controls} onKeyDown={event => {
        if (event.key === "ArrowLeft") move(-1);
        if (event.key === "ArrowRight") move(1);
      }}>
        <button type="button" aria-label="Previous poem" onClick={() => move(-1)}>←</button>
        <span aria-live="polite" aria-atomic="true">{String(index + 1).padStart(2, "0")} / {String(poems.length).padStart(2, "0")} · {poem.title.replace(/\.$/, "")}</span>
        <button type="button" aria-label="Next poem" onClick={() => move(1)}>→</button>
      </div>}
    </section>
  </article>;
}
