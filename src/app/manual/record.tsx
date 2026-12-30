"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./manual.module.css";

export function RecordSleeve({ href, cover }: { href: string; cover: string }) {
  const [dropping, setDropping] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <a className={styles.record} href={href} aria-label="Open Work of Art by Asake on Spotify"
      data-dropping={dropping}
      onClick={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        event.preventDefault();
        if (dropping) return;
        setDropping(true);
        timer.current = window.setTimeout(() => {
          window.location.assign(href);
          setDropping(false);
        }, 1050);
      }}>
      <span className={styles.vinyl} aria-hidden="true" />
      <img loading="lazy" width="1000" height="1000" src={cover} alt="Asake — Work of Art album cover" />
    </a>
  );
}
