import { ActionLink } from "@/components/site-ui";
import { Gaming, Scores } from "./collection";
import styles from "./manual.module.css";

import { uploadsPlaylist } from "./channel";
import { mediaUrl } from "@/lib/media";

export async function PersonalInterests() {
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
      <Gaming playlist={await uploadsPlaylist()} />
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
        <p>Here are two of my logo films. Listen for the chimes in the first and the little mallet notes in the second.</p>
      </div>
      <Scores />
    </article>
    <article id="fashion">
      <div>
        <span className="eyebrow">04 / Fashion</span>
        <h3>Getting dressed.</h3>
        <p>What I enjoy about fashion is how much you can change with so little. The same trousers fall differently over another pair of shoes. Suddenly the whole outfit makes sense.</p>
        <ActionLink href="https://www.instagram.com/yeshuaobi">More on Instagram</ActionLink>
      </div>
      <iframe className={styles.feed} loading="lazy" title="Yeshua Obi on Instagram"
        src="https://www.instagram.com/yeshuaobi/embed/" />
    </article>
  </div>;
}
