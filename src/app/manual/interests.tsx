import { Writing } from "./writing";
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
    <Writing poems={[{
      title: pages.writing.heading, intro: pages.writing.body,
      opening: pages.poemOpening, ending: pages.poemEnding,
      image: pages.illustration || mediaUrl("/manual/tommy.webp"),
      alt: "A horse watches painted carousel horses at dusk.",
    }, ...(pages.morePoems ?? []).map(poem => ({ ...poem, image: mediaUrl(poem.image) }))]} />
    <article id="music">
      <div>
        <span className="eyebrow">03 / Music</span>
        <h3>{pages.music.heading}</h3>
        <p>{pages.music.body}</p>
      </div>
      <MusicSlides performances={performances} record={record} />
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
