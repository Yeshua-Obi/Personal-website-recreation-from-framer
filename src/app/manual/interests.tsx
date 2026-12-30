import { existsSync } from "node:fs";
import { MusicSlides } from "./music-slides";
import { ActionLink } from "@/components/site-ui";
import { Gaming } from "./collection";
import styles from "./manual.module.css";

import { uploadsPlaylist } from "./channel";
import { mediaUrl } from "@/lib/media";

export async function PersonalInterests() {
  const playlist = await uploadsPlaylist();
  const performance = existsSync("public/manual/guitar.mp4") ? mediaUrl("/manual/guitar.mp4") : undefined;
  const cover = "https://cdn-images.dzcdn.net/images/cover/57c1ee5810247893a3fc33500c08d5b8/1000x1000-000000-80-0-0.jpg";
  const spotify = "https://open.spotify.com/search/Asake%20Work%20Of%20Art/albums";
  return <div className={styles.worlds}>
    <nav aria-label="Personal interests">
      {["Gaming", "Writing", "Music", "Fashion"].map(name =>
        <a key={name} href={`#${name.toLowerCase()}`}>{name} ↓</a>)}
    </nav>
    <article id="gaming">
      <div>
        <span className="eyebrow">01 / Gaming</span>
        <h3>One more round.</h3>
        <p>I love gaming for those little moments when the controls finally click. A few minutes ago I was thinking about which button to press. Now I’m in the world.</p>
      </div>
      <Gaming playlist={playlist} />
    </article>
    <article id="writing">
      <div>
        <span className="eyebrow">02 / Writing</span>
        <h3>Little Tommy.</h3>
        <p>I wrote this one after stumbling on a post.</p>
        <img className={styles.illustration} src={mediaUrl("/manual/tommy.webp")} loading="lazy" width="1536" height="1024" alt="A horse watches painted carousel horses at dusk." />
      </div>
      <div className={styles.paper}>
        <blockquote>Tommy said: &quot;The grass is glistening, do you see, the smiles on the faces as they dance continuously. The sky looks bluer from their point of view, do you see, the way the wind brushes their faces as they walk on by.&quot;</blockquote>
        <details>
          <summary><span>Read the rest ↓</span><span>Close poem ↑</span></summary>
          <blockquote>Little Tommy did not notice the silent tears and subtle cracks. The endearing screeching sounds of broken joints and twisting caps, a forgotten dream to be free from a concept, a facade, a nightmare painted in bright colours and glossy strokes.</blockquote>
          <cite>— Yeshua Obi</cite>
        </details>
      </div>
    </article>
    <article id="music">
      <div>
        <span className="eyebrow">03 / Music</span>
        <h3>That part of the song.</h3>
        <p>Sometimes I’ll play a song again for a few seconds of it. A change in the drums, a voice coming in early, the pause before everything comes back.</p>
        <ActionLink href={spotify}>Find Work of Art on Spotify</ActionLink>
      </div>
      <MusicSlides performance={performance}>
        <a className={styles.record} href={spotify} aria-label="Work of Art by Asake on Spotify">
          <img loading="lazy" width="1000" height="1000" src={cover} alt="Asake — Work of Art album cover" />
        </a>
        <figcaption className={styles.caption}><span>Asake — Work of Art</span><span>2023</span></figcaption>
      </MusicSlides>
    </article>
    <article id="fashion">
      <div>
        <span className="eyebrow">04 / Fashion</span>
        <h3>Getting dressed.</h3>
        <p>What I enjoy about fashion is how much you can change with so little. The same trousers fall differently over another pair of shoes. Suddenly the whole outfit makes sense.</p>
      </div>
      <figure>
        <img className={styles.look} src={mediaUrl("/manual/vintage-minimal.webp")} width="1122" height="1402" loading="lazy" alt="Fashion portrait of Yeshua in a black tee, light-wash jeans and high-top Chuck Taylors, seated in a doorway" />
        <figcaption className={styles.caption}><span>Vintage Minimal</span><span>Look B09</span></figcaption>
      </figure>
    </article>
  </div>;
}
