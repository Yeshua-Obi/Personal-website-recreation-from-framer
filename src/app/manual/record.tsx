"use client";

import { useState } from "react";
import { useMotion } from "@/components/motion";
import styles from "./manual.module.css";

type RecordInfo = { cover: string; artist: string; title: string; year: string; spotify?: string | null };

export function RecordSleeve({ record }: { record: RecordInfo }) {
  const { cover, artist, title, year, spotify } = record;
  const href = spotify || "https://open.spotify.com/search/" + encodeURIComponent(artist + " " + title) + "/albums";
  const { enabled } = useMotion();
  const [state, setState] = useState<"ready" | "landed" | "returning" | "stored">("ready");
  const [extended, setExtended] = useState(false);
  const landed = state === "landed";

  return <>
    <button type="button" className={styles.record} data-state={state}
      data-extended={extended} data-landed={landed} data-motion={enabled}
      aria-label={landed ? "Return the record to its sleeve" : "Take the record out of its sleeve"}
      onPointerMove={event => {
        if (event.pointerType !== "mouse") return;
        const button = event.currentTarget;
        const rect = button.getBoundingClientRect();
        button.style.setProperty("--hint-x", Math.min(event.clientX - rect.left + 16, rect.width - 126) + "px");
        button.style.setProperty("--hint-y", Math.min(event.clientY - rect.top + 16, rect.height - 40) + "px");
      }}
      onPointerEnter={() => { if (state === "stored") setState("ready"); }}
      onBlur={() => { if (state === "stored") setState("ready"); }}
      onClick={event => {
        if (landed) {
          setState(enabled ? "returning" : "stored");
        } else if (state !== "returning") {
          setExtended(state === "ready" && (event.detail === 0 || window.matchMedia("(hover: hover)").matches));
          setState("landed");
        }
      }}>
      <span className={styles.vinyl} aria-hidden="true"
        onAnimationEnd={() => { if (state === "returning") setState("stored"); }} />
      <img loading="lazy" width="1000" height="1000" src={cover} alt={artist + " — " + title + " cover"} />
      <small className={styles.hint} aria-hidden="true">{landed ? "to return" : "to spin"}</small>
    </button>
    <figcaption className={styles.caption}>
      <span>{artist} — {title}</span>
      {landed && <a className={styles.listen} aria-label="Listen on Spotify (opens in a new tab)" href={href} target="_blank" rel="noopener noreferrer"><span>Listen on </span>Spotify ↗</a>}
      <span>{year}</span>
    </figcaption>
  </>;
}
