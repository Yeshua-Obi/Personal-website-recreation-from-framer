"use client";

import { useRef, useState } from "react";
import { useMotion } from "@/components/motion";
import styles from "./manual.module.css";

export type Performance = { title: string; caption: string; src: string; coverTime?: number | null };
export type RecordInfo = { cover: string; artist: string; title: string; year: string; spotify?: string | null };

function WatchVideo({ performance }: { performance: Performance }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  return <>
    <button type="button" className={styles.listen} aria-haspopup="dialog" onClick={() => {
      dialog.current?.showModal();
      video.current?.play().catch(() => { /* Native controls remain available. */ });
    }}>Watch video ↗</button>
    <dialog ref={dialog} className={styles.player} aria-label={performance.title}
      onClose={() => video.current?.pause()} onClick={event => {
        if (event.target === dialog.current) dialog.current.close();
      }}>
      <button type="button" onClick={() => dialog.current?.close()}>Close ×</button>
      <video ref={video} controls playsInline preload="none" src={performance.src} aria-label={performance.caption} />
      <p>{performance.caption}</p>
    </dialog>
  </>;
}

export function RecordSleeve({ record }: { record: RecordInfo | Performance }) {
  const [failed, setFailed] = useState(false);
  const album = "cover" in record;
  const labelHue = Array.from(record.title).reduce((hue, char) => (hue * 31 + char.charCodeAt(0)) % 360, 0);
  const href = album ? record.spotify || "https://open.spotify.com/search/" + encodeURIComponent(record.artist + " " + record.title) + "/albums" : undefined;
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
        style={album ? undefined : { color: `hsl(${labelHue} 36% 71%)` }}
        onAnimationEnd={() => { if (state === "returning") setState("stored"); }} />
      {album ? <img className={styles.art} width="1000" height="1000" src={record.cover} alt={record.artist + " — " + record.title + " cover"} />
        : failed ? <strong className={styles.art}>{record.title}</strong>
        : <video className={styles.art} muted playsInline preload="metadata" aria-hidden="true"
            src={record.src} onError={() => setFailed(true)}
            onLoadedMetadata={({ currentTarget: video }) => {
              video.currentTime = Math.min(record.coverTime ?? 1, Math.max(0, video.duration - .05));
            }} />}
      <small className={styles.hint} aria-hidden="true">{landed ? "to return" : "to spin"}</small>
    </button>
    <figcaption className={styles.caption}>
      <span>{album ? record.artist : "Yeshua Obi"} — {record.title}</span>
      {landed && (album ? <a className={styles.listen} aria-label="Listen on Spotify (opens in a new tab)" href={href} target="_blank" rel="noopener noreferrer"><span>Listen on </span>Spotify ↗</a> : <WatchVideo performance={record} />)}
      <span>{album ? record.year : "Video"}</span>
    </figcaption>
  </>;
}
