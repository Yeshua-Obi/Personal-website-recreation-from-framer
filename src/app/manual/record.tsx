"use client";

import { useState } from "react";
import { useMotion } from "@/components/motion";
import styles from "./manual.module.css";

export function RecordSleeve({ cover }: { cover: string }) {
  const { enabled } = useMotion();
  const [state, setState] = useState<"ready" | "landed" | "returning" | "stored">("ready");
  const [extended, setExtended] = useState(false);
  const landed = state === "landed";

  return (
    <button type="button" className={styles.record} data-state={state}
      data-extended={extended} data-landed={landed} data-motion={enabled}
      aria-label={landed ? "Return the record to its sleeve" : "Take the record out of its sleeve"}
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
      <img loading="lazy" width="1000" height="1000" src={cover} alt="Asake — Work of Art album cover" />
    </button>
  );
}
