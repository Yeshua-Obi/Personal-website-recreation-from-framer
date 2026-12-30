"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./manual.module.css";

export function RecordSleeve({ cover }: { cover: string }) {
  const [state, setState] = useState<"ready" | "landed" | "returning" | "stored">("ready");
  const [extended, setExtended] = useState(false);
  const landed = state === "landed";
  const sleeve = useRef<HTMLButtonElement>(null);
  const [playing, setPlaying] = useState(false);
  const [track, setTrack] = useState("");
  const [error, setError] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const source = useRef("");
  useEffect(() => () => {
    if (source.current) URL.revokeObjectURL(source.current);
  }, []);

  function stop() {
    const player = audio.current;
    if (player) {
      player.pause();
      if (player.readyState) player.currentTime = 0;
    }
    setPlaying(false);
    setState(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "stored" : "returning");
    sleeve.current?.focus({ preventScroll: true });
  }

  function toggle() {
    const player = audio.current;
    if (!player) return;
    if (!source.current || error) return picker.current?.click();
    if (!player.paused) player.pause();
    else void player.play().catch(() => setError(true));
  }

  const label = !track || error ? "Choose audio from this device" : playing ? "Pause" : "Play";
  return (
    <>
      <button type="button" ref={sleeve} className={styles.record}
        data-state={state} data-extended={extended} data-landed={landed} data-playing={playing} data-empty={!track}
        aria-label={landed ? label : "Take the record out of its sleeve"}
        onPointerEnter={() => { if (state === "stored") setState("ready"); }}
        onBlur={() => { if (state === "stored") setState("ready"); }}
        onClick={event => {
          if (state === "returning") return;
          if (landed) return toggle();
          setExtended(state === "ready" && (event.detail === 0 || window.matchMedia("(hover: hover)").matches));
          setState("landed");
          if (source.current && !error) toggle();
        }}>
        <span className={styles.vinyl} aria-hidden="true"
          onAnimationEnd={() => { if (state === "returning") setState("stored"); }}
        />
        <img loading="lazy" width="1000" height="1000" src={cover} alt="Asake — Work of Art album cover" />
      </button>
      {landed && <div className={styles.player}>
        <button type="button" onClick={toggle}>
          <span aria-hidden="true">{playing ? "Ⅱ" : "▶"}</span> {label}
        </button>
        <button type="button" onClick={stop}><span aria-hidden="true">■</span> Stop</button>
        {track && !error && <button type="button" onClick={() => picker.current?.click()}>Change track</button>}
        <small aria-live="polite">{error ? "That file couldn’t play. Try another audio file." : track || "Plays privately in your browser. Nothing is uploaded."}</small>
      </div>}
      <input hidden type="file" accept="audio/*" ref={picker} onChange={event => {
        const file = event.target.files?.[0];
        const player = audio.current;
        if (!file || !player) return;
        event.target.value = "";
        if (source.current) URL.revokeObjectURL(source.current);
        source.current = URL.createObjectURL(file);
        player.src = source.current;
        setTrack(file.name);
        setError(false);
        void player.play().catch(() => setError(true));
      }} />
      <audio ref={audio} onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onWaiting={() => setPlaying(false)} onEnded={() => setPlaying(false)}
        onError={() => { setPlaying(false); setError(true); }} />
    </>
  );
}
