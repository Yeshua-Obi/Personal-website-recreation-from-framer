import { RecordSleeve } from "./record";
import { Fashion } from "./fashion";
import { MusicSlides } from "./music-slides";
import { Gaming } from "./collection";
import styles from "./manual.module.css";

import { uploadsPlaylist } from "./channel";
import { mediaUrl } from "@/lib/media";

import type { PersonalPages } from "@/lib/content";

export async function PersonalInterests({ pages }: { pages: PersonalPages }) {
  const playlist = await uploadsPlaylist();
  const { record, performances } = pages;
  return <div className={styles.worlds}>
    <nav aria-label="Personal interests">
      {["Gaming", "Writing", "Music", "Fashion"].map(name =>
        <a key={name} href={`#${name.toLowerCase()}`}>{name} ↓</a>)}
    </nav>
    <article id="gaming">
      <div>
        <span className="eyebrow">01 / Gaming</span>
        <h3>{pages.gaming.heading}</h3>
        <p>{pages.gaming.body}</p>
      </div>
      <Gaming playlist={playlist} />
    </article>
    <article id="writing">
      <div>
        <span className="eyebrow">02 / Writing</span>
        <h3>{pages.writing.heading}</h3>
        <p>{pages.writing.body}</p>
        <img className={styles.illustration} src={pages.illustration || mediaUrl("/manual/tommy.webp")} loading="lazy" width="1536" height="1024" alt="A horse watches painted carousel horses at dusk." />
      </div>
      <div className={styles.paper}>
        <blockquote>{pages.poemOpening}</blockquote>
        <details>
          <summary><span>Read the rest ↓</span><span>Close poem ↑</span></summary>
          <blockquote>{pages.poemEnding}</blockquote>
          <cite>— Yeshua Obi</cite>
        </details>
      </div>
    </article>
    <article id="music">
      <div>
        <span className="eyebrow">03 / Music</span>
        <h3>{pages.music.heading}</h3>
        <p>{pages.music.body}</p>
        <p>Right now, I’ve got <em>{record.title}</em> by {record.artist} on repeat.</p>
      </div>
      <MusicSlides performances={performances} recordTitle={record.title}>
        <RecordSleeve record={record} />
      </MusicSlides>
    </article>
    <article id="fashion">
      <div>
        <span className="eyebrow">04 / Fashion</span>
        <h3>{pages.fashion.heading}</h3>
        <p>{pages.fashion.body}</p>
      </div>
      <Fashion looks={pages.looks} />
    </article>
  </div>;
}
