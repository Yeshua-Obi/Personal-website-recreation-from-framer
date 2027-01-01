"use client";

import { useState } from "react";
import { RecordSleeve, type RecordInfo, type Performance } from "./record";
import styles from "./manual.module.css";

export function MusicSlides({ performances, record }: { performances: Performance[]; record: RecordInfo }) {
  const count = performances.length + 1;
  const [index, setIndex] = useState(0);
  const item = index === 0 ? record : performances[index - 1];

  function move(delta: number) {
    setIndex(current => (current + delta + count) % count);
  }

  return (
    <section aria-label="Music" aria-roledescription="carousel" className={styles.slides}>
      <figure className={styles.deck}>
        <RecordSleeve key={index} record={item} />
      </figure>
      {count > 1 && <div className={styles.controls} onKeyDown={event => {
        if (event.key === "ArrowLeft") move(-1);
        if (event.key === "ArrowRight") move(1);
      }}>
        <button type="button" aria-label="Previous music slide" onClick={() => move(-1)}>←</button>
        <span aria-live="polite" aria-atomic="true">{String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")} · {item.title}</span>
        <button type="button" aria-label="Next music slide" onClick={() => move(1)}>→</button>
      </div>}
    </section>
  );
}
