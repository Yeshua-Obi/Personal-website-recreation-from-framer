"use client";

import { useMotion } from "@/components/motion";
import { useEffect, useRef, useState } from "react";
import styles from "./manual.module.css";


export function Fashion({ looks }: { looks: { src: string; name: string; alt: string }[] }) {
  const [index, setIndex] = useState(0);
  const start = useRef<number | null>(null);
  const look = looks[index];
  const gallery = useRef<HTMLElement>(null);
  const { enabled } = useMotion();
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const cycling = looks.length > 1 && enabled && visible && !paused;
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio >= 0.3), { threshold: [0, 0.3] });
    if (gallery.current) observer.observe(gallery.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!cycling) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex(current => (current + 1) % looks.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [cycling, looks.length]);
  function move(step: number) {
    setPaused(true);
    setIndex(current => (current + step + looks.length) % looks.length);
  }

  return (
    <figure ref={gallery} className={styles.slides} aria-label="Fashion" aria-roledescription="carousel"
      onKeyDown={event => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
        <defs>
          <filter id="look-detail" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="1" edgeMode="duplicate" result="soft" />
            <feComposite in="SourceGraphic" in2="soft" operator="arithmetic" k2="1.65" k3="-0.65" />
            <feComponentTransfer>
              <feFuncR type="gamma" amplitude="1" exponent=".91" offset="0" />
              <feFuncG type="gamma" amplitude="1" exponent=".91" offset="0" />
              <feFuncB type="gamma" amplitude="1" exponent=".91" offset="0" />
            </feComponentTransfer>
          </filter>
        </defs>
      </svg>
      <div className={styles.frame} data-look={look.src.split("/").pop()?.slice(0, 8)}
        onTouchStart={event => { start.current = event.touches.length === 1 ? event.touches[0].clientX : null; }}
        onTouchCancel={() => { start.current = null; }}
        onTouchEnd={event => {
          if (start.current === null) return;
          const distance = event.changedTouches[0].clientX - start.current;
          start.current = null;
          if (Math.abs(distance) > 48) move(distance < 0 ? 1 : -1);
        }}>
        <img className={styles.look} src={look.src} alt={look.alt} loading="lazy" />
      </div>
      <figcaption className={styles.controls}>
        <button type="button" aria-label="Previous look" onClick={() => move(-1)}>←</button>
        <span aria-live={cycling ? "off" : "polite"} aria-atomic="true">{String(index + 1).padStart(2, "0")} / {String(looks.length).padStart(2, "0")} · {look.name}</span>
        {enabled && <button type="button" aria-label={paused ? "Resume fashion slideshow" : "Pause fashion slideshow"}
          onClick={() => setPaused(current => !current)}>{paused ? "▶" : "Ⅱ"}</button>}
        <button type="button" aria-label="Next look" onClick={() => move(1)}>→</button>
      </figcaption>
    </figure>
  );
}
