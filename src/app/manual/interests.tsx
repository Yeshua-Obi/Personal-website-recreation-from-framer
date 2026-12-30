import { ActionLink } from "@/components/site-ui";
import { Gaming, Journal } from "./collection";
import styles from "./manual.module.css";

export function PersonalInterests({ portrait }: { portrait: string }) {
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
      <Gaming clips={[]} />
    </article>
    <article id="writing">
      <div>
        <span className="eyebrow">02 / Writing</span>
        <h3>Little Tommy.</h3>
        <p>I wrote this one after stumbling on a post.</p>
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
      </div>
      <div aria-hidden="true" className={styles.sleeve}><div className={styles.vinyl}><span>YO<br/>33 ⅓</span></div></div>
    </article>
    <article id="fashion">
      <div>
        <span className="eyebrow">04 / Fashion</span>
        <h3>Getting dressed.</h3>
        <p>What I enjoy about fashion is how much you can change with so little. The same trousers fall differently over another pair of shoes. Suddenly the whole outfit makes sense.</p>
        <ActionLink href="https://www.instagram.com/yeshuaobi">More on Instagram</ActionLink>
      </div>
      <Journal looks={[{ src: portrait, caption: "The round frames." }]} />
    </article>
  </div>;
}
