"use client";

import { useRef, useState } from "react";
import styles from "./manual.module.css";

const looks = [
  { src: "https://cdn.sanity.io/images/dntp46vk/production/9a1023ec83e5f2be89388111a631d639cc5cfca0-688x931.png?auto=format", name: "Denim", alt: "Yeshua mid-stride in a denim jacket, white tee and tailored trousers" },
  { src: "https://cdn.sanity.io/images/dntp46vk/production/5cf5bc59884c54066e6739cda5d9e776d124c560-733x923.png?auto=format", name: "Off duty", alt: "Yeshua reclining in an armchair in an open shirt, wide trousers and sandals" },
  { src: "https://cdn.sanity.io/images/dntp46vk/production/4edac42847ae161bb40acc1c40ac14448ad40268-814x931.png?auto=format", name: "Utility", alt: "Yeshua in cargo trousers and high-tops by a concrete column, under editorial lettering" },
  { src: "https://cdn.sanity.io/images/dntp46vk/production/dd8e318f25a94efe1ae75a3195f4c97ce97779dd-697x928.png?auto=format", name: "Tailoring", alt: "Studio portrait of Yeshua in a draped black suit" },
];

export function Fashion() {
  const [index, setIndex] = useState(0);
  const start = useRef<number | null>(null);
  const look = looks[index];
  function move(step: number) {
    setIndex(current => (current + step + looks.length) % looks.length);
  }

  return (
    <figure className={styles.slides} aria-label="Fashion" aria-roledescription="carousel"
      onKeyDown={event => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
      <div className={styles.frame} data-look={index}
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
        <span aria-live="polite" aria-atomic="true">0{index + 1} / 0{looks.length} · {look.name}</span>
        <button type="button" aria-label="Next look" onClick={() => move(1)}>→</button>
      </figcaption>
    </figure>
  );
}
