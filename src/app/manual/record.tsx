"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./manual.module.css";

export function RecordSleeve({ cover }: { cover: string }) {
  const [landed, setLanded] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [track, setTrack] = useState("");
  const [error, setError] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const source = useRef("");
  useEffect(() => () => {
    if (source.current) URL.revokeObjectURL(source.current);
  }, []);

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
      <button type="button" className={styles.record} data-landed={landed} data-playing={playing} data-empty={!track}
        aria-label={landed ? label : "Take the record out of its sleeve"}
        onClick={() => landed ? toggle() : setLanded(true)}>
        <span className={styles.vinyl} aria-hidden="true" />
        <img loading="lazy" width="1000" height="1000" src={cover} alt="Asake — Work of Art album cover" />
      </button>
      {landed && <div className={styles.player}>
        <button type="button" onClick={toggle}>
          <span aria-hidden="true">{playing ? "Ⅱ" : "▶"}</span> {label}
        </button>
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
