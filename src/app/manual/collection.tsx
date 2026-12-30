"use client";

import { useEffect, useRef, useState } from "react";
import { ActionLink } from "@/components/site-ui";
import { mediaUrl } from "@/lib/media";
import styles from "./manual.module.css";

function ReactionGame() {
  const [status, setStatus] = useState("Tap to start");
  const [ready, setReady] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const start = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  function play() {
    if (ready) {
      setStatus(Math.round(performance.now() - start.current) + " ms · Play again");
      setReady(false);
    } else if (timer.current !== undefined) {
      clearTimeout(timer.current);
      timer.current = undefined;
      setStatus("Too soon · Try again");
    } else {
      setStatus("Wait for GO");
      timer.current = window.setTimeout(() => {
        timer.current = undefined;
        start.current = performance.now();
        setReady(true);
        setStatus("GO!");
      }, 1200 + Math.random() * 2600);
    }
  }

  return <button type="button" className={styles.arcade} data-ready={ready} onClick={play}>
    <small>Reaction time</small>
    <span aria-live="polite">{status}</span>
  </button>;
}

export function Gaming({ playlist }: { playlist: string | null }) {
  return <div>
    {playlist ? <iframe className={styles.screen} title="Theobi gaming uploads"
      src={`https://www.youtube-nocookie.com/embed/videoseries?list=${playlist}`}
      loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      : <ReactionGame />}
    <div className={styles.controls}>
      <ActionLink href="https://www.youtube.com/@J_TheObi">Watch @J_TheObi on YouTube</ActionLink>
    </div>
  </div>;
}

const films = [
  { slug: "crest", title: "Mike Adenuga — Bull Crest" },
  { slug: "institut", title: "Institut Français Abuja" },
];

export function Scores() {
  const [index, select] = useState(0);
  const film = films[index];
  return <div>
    <video key={film.slug} className={styles.screen} controls playsInline preload="none"
      aria-label={film.title} poster={mediaUrl(`/films/${film.slug}.webp`)}
      src={mediaUrl(`/films/${film.slug}.mp4`)} />
    <div className={styles.controls}>
      <span aria-live="polite">{film.title}</span>
      <div className={styles.steps}>
        <button aria-label="Previous score" onClick={() => select((index + films.length - 1) % films.length)}>←</button>
        {index + 1} / {films.length}
        <button aria-label="Next score" onClick={() => select((index + 1) % films.length)}>→</button>
      </div>
    </div>
  </div>;
}
