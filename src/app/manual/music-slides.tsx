"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./manual.module.css";

type Performance = { src: string; title: string; caption: string };

export function MusicSlides({ performances, children }: { performances: Performance[]; children: ReactNode }) {
  const count = performances.length + 1;
  const [index, setIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(false);
  const section = useRef<HTMLElement>(null);
  const record = useRef<HTMLElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const album = index === performances.length;
  const cycling = running && visible && pageVisible && count > 1;

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    setRunning(!motion.matches);
    const onMotion = () => { if (motion.matches) setRunning(false); };
    motion.addEventListener("change", onMotion);
    const onVisibility = () => setPageVisible(!document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    const observer = new IntersectionObserver(entries => setVisible(entries[0].isIntersecting), { threshold: 0.25 });
    if (section.current) observer.observe(section.current);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    if (!album || !cycling) return;
    const timer = window.setTimeout(() => setIndex(current => (current + 1) % count), 3000);
    return () => window.clearTimeout(timer);
  }, [album, count, cycling, index]);

  useEffect(() => {
    if (!album || !pageVisible || !visible) record.current?.querySelector("audio")?.pause();
    videos.current.forEach((video, i) => {
      if (!video) return;
      if (i !== index || !cycling) video.pause();
      else {
        if (video.ended) video.currentTime = 0;
        // Muted initially; users may opt in to sound with native controls.
        video.play().catch(() => { /* Native controls still allow manual play. */ });
      }
    });
  }, [index, cycling, album, pageVisible, visible]);

  function move(delta: number) {
    const video = videos.current[index];
    if (video) {
      video.pause();
      if (video.readyState > 0) video.currentTime = 0;
    }
    setIndex(current => (current + delta + count) % count);
  }

  return (
    <section ref={section} aria-label="Music" aria-roledescription="carousel" className={styles.slides}>
      {performances.map((performance, i) => (
        <figure key={performance.src} hidden={index !== i}>
          <video ref={el => { videos.current[i] = el; }} controls playsInline muted
            preload={index === i ? "metadata" : "none"} src={performance.src}
            aria-label={performance.caption}
            onEnded={() => { if (index === i && cycling) move(1); }} />
          <figcaption className={styles.caption}>{performance.caption}</figcaption>
        </figure>
      ))}
      <figure ref={record} hidden={!album}
        onPointerDownCapture={() => setRunning(false)}
        onFocusCapture={() => setRunning(false)}>{children}</figure>
      {count > 1 && <div className={styles.controls}>
        <button type="button" aria-label="Previous music slide" onClick={() => move(-1)}>←</button>
        <span aria-live={cycling ? "off" : "polite"} aria-atomic="true">{String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")} · {album ? "Work of Art" : performances[index].title}</span>
        <button type="button" aria-label={running ? "Pause music slideshow" : "Play music slideshow"} onClick={() => setRunning(current => !current)}>{running ? "Ⅱ" : "▶"}</button>
        <button type="button" aria-label="Next music slide" onClick={() => move(1)}>→</button>
      </div>}
    </section>
  );
}
