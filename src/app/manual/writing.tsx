"use client";

import { useState } from "react";
import styles from "./manual.module.css";

type Poem = { title: string; intro: string; opening: string; ending: string; image: string; alt: string };

export function Writing({ poems }: { poems: Poem[] }) {
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const poem = poems[index];
  const short = poem.opening.length + poem.ending.length <= 200;

  function move(step: number) {
    setExpanded(false);
    setIndex(current => (current + step + poems.length) % poems.length);
  }

  return <article id="writing">
    <section className={`${styles.slides} ${styles.poemArt}`} aria-label="Poems" aria-roledescription="carousel">
      <span className="eyebrow">02 / Writing</span>
      <h3>{poem.title}</h3>
      <p>{poem.intro}</p>
      <img className={styles.illustration} src={poem.image} loading="lazy" width="1536" height="1024" alt={poem.alt} />
      {poems.length > 1 && <div className={styles.controls} onKeyDown={event => {
        if (event.key === "ArrowLeft") move(-1);
        if (event.key === "ArrowRight") move(1);
      }}>
        <button type="button" aria-label="Previous poem" onClick={() => move(-1)}>←</button>
        <span aria-live="polite" aria-atomic="true">{String(index + 1).padStart(2, "0")} / {String(poems.length).padStart(2, "0")} · {poem.title.replace(/\.$/, "")}</span>
        <button type="button" aria-label="Next poem" onClick={() => move(1)}>→</button>
      </div>}
    </section>
    <div className={styles.paper}>
      <blockquote>{short ? [poem.opening, poem.ending].join("\n") : poem.opening}</blockquote>
      {expanded && <blockquote>{poem.ending}</blockquote>}
      {(expanded || short) && <cite>— Yeshua Obi</cite>}
      {!short && <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        {expanded ? "Close poem ↑" : "Read the rest ↓"}
      </button>}
    </div>
  </article>;
}
