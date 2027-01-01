"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./manual.module.css";

type Performance = { src: string; title: string; caption: string };

export function MusicSlides({ performances, recordTitle, children }: { performances: Performance[]; recordTitle: string; children: ReactNode }) {
  const count = performances.length + 1;
  const [index, setIndex] = useState(0);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const album = index === performances.length;

  useEffect(() => {
    const pause = () => { if (document.hidden) videos.current[index]?.pause(); };
    document.addEventListener("visibilitychange", pause);
    return () => document.removeEventListener("visibilitychange", pause);
  }, [index]);

  function move(delta: number) {
    const video = videos.current[index];
    if (video) {
      video.pause();
      if (video.readyState > 0) video.currentTime = 0;
    }
    setIndex(current => (current + delta + count) % count);
  }

  return (
    <section aria-label="Music" aria-roledescription="carousel" className={styles.slides}>
      {performances.map((performance, i) => (
        <figure key={performance.src} hidden={index !== i}>
          <video ref={el => { videos.current[i] = el; }} controls playsInline
            preload={index === i ? "metadata" : "none"} src={performance.src}
            aria-label={performance.caption} />
          <figcaption className={styles.caption}>{performance.caption}</figcaption>
        </figure>
      ))}
      {album && <figure>{children}</figure>}
      {count > 1 && <div className={styles.controls} onKeyDown={event => {
        if (event.key === "ArrowLeft") move(-1);
        if (event.key === "ArrowRight") move(1);
      }}>
        <button type="button" aria-label="Previous music slide" onClick={() => move(-1)}>←</button>
        <span aria-live="polite" aria-atomic="true">{String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")} · {album ? recordTitle : performances[index].title}</span>
        <button type="button" aria-label="Next music slide" onClick={() => move(1)}>→</button>
      </div>}
    </section>
  );
}
