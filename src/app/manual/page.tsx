import type { Metadata } from "next";
import { ActionLink, SectionTitle } from "@/components/site-ui";
import { ContactSection } from "@/components/site-sections";
import { pageMetadata } from "@/lib/seo";
import { getSiteContent } from "@/lib/content";

export const metadata: Metadata = pageMetadata("A Personal Manual — Practice & Interests", "Yeshua Obi’s personal manual: curiosity, creative practice, visual storytelling, gaming, music and fashion.", "/manual");

const interests = [
  { number: "01", title: "Images that say something.", text: "Film, motion and visual storytelling are part of my practice too. Rhythm, atmosphere and emotion matter as much as the final frame.", href: "/portfolio/gentry", link: "A little visual storytelling" },
  { number: "02", title: "The patterns underneath.", text: "I studied Botany. Observing relationships, patterns and structure still shapes how I look at a brand, a product or a workflow.", href: "/about", link: "The longer story" },
  { number: "03", title: "Tools as a playground.", text: "AI workflows and creative technology give me more ways to explore an idea. The part I keep coming back to is the thinking: what the idea needs, how it feels, and whether it holds meaning.", href: "/portfolio/saka", link: "An experiment in the work" },
  { number: "04", title: "One more round.", text: "I love gaming for those little moments when the controls finally click. A few minutes ago I was thinking about which button to press. Now I’m in the world." },
  { number: "05", title: "That part of the song.", text: "Sometimes I’ll play a song again for a few seconds of it. A change in the drums, a voice coming in early, the pause before everything comes back." },
  { number: "06", title: "Getting dressed.", text: "What I enjoy about fashion is how much you can change with so little. The same trousers fall differently over another pair of shoes. Suddenly the whole outfit makes sense." },
];

export default async function ManualPage() {
  const site = await getSiteContent();
  return <main id="main">
    <section className="page-intro manual-intro shell"><p className="eyebrow">PERSON / A personal manual</p><h1>A person before<br /><span className="annotated">a portfolio.<svg viewBox="0 0 500 30" preserveAspectRatio="none" aria-hidden="true"><path d="M5 17Q240 1 495 13" /></svg></span></h1><div className="page-intro-bottom"><p>A few things about how I see, think and make.<br />Some professional. Some just personal.</p><span className="handwritten">a manual, not a rulebook.</span></div></section>
    <section className="manual-outlook shell"><SectionTitle number="01">A way of seeing</SectionTitle><div className="manual-reading"><h2>Curious first.<br /><span className="muted">Careful with the details.</span></h2>{site.biography.map((paragraph, index) => <p key={index}>{paragraph}</p>)}<blockquote className="personal-note">{site.personalNote}</blockquote></div></section>
    <section className="manual-interests shell"><SectionTitle number="02">Things I keep coming back to</SectionTitle><div className="manual-cards">{interests.map(item => <article key={item.number}><span className="eyebrow">{item.number} / An interest</span><h2>{item.title}</h2><p>{item.text}</p>{item.href && <ActionLink href={item.href}>{item.link}</ActionLink>}</article>)}</div><p className="manual-margin-note handwritten">different interests. same curious mind.</p></section>
    <section className="manual-practice shell"><SectionTitle number="03">Making things together</SectionTitle><div className="manual-reading"><h2>Start with an idea.<br /><span className="muted">Give it room to grow.</span></h2><p>My work moves between brand systems, digital products, AI workflows and visual storytelling. The project decides which of those worlds it needs.</p><p>Have a project in mind, a knot to untangle, or something you think I’d love? I’m listening.</p><ActionLink href="/contact">Start a conversation</ActionLink></div></section>
    <ContactSection />
  </main>;
}
