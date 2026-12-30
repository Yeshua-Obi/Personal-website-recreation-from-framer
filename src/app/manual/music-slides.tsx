"use client";

import { useRef, useState, type ReactNode } from "react";
import styles from "./manual.module.css";

export function MusicSlides({ performance, children }: { performance?: string; children: ReactNode }) {
  const [album, setAlbum] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  if (!performance) return <figure>{children}</figure>;

  function switchSlide() {
    video.current?.pause();
    setAlbum(current => !current);
  }

  return (
    <section aria-label="Music" aria-roledescription="carousel" className={styles.slides}>
      <figure hidden={album}>
        <video ref={video} controls playsInline preload="metadata" src={performance}
          aria-label="Yeshua singing and playing guitar" />
        <figcaption className={styles.caption}>Voice and guitar</figcaption>
      </figure>
      <figure hidden={!album}>{children}</figure>
      <div className={styles.controls}>
        <button type="button" aria-label="Previous music slide" onClick={switchSlide}>←</button>
        <span aria-live="polite" aria-atomic="true">{album ? "02 / 02 · Work of Art" : "01 / 02 · Yeshua Obi"}</span>
        <button type="button" aria-label="Next music slide" onClick={switchSlide}>→</button>
      </div>
    </section>
  );
}
