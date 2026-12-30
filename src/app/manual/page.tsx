import styles from "./manual.module.css";
import { PersonalInterests } from "./interests";
import type { Metadata } from "next";
import { ActionLink, SectionTitle } from "@/components/site-ui";
import { ContactSection } from "@/components/site-sections";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("A Personal Manual — Practice & Interests", "Yeshua Obi’s personal manual: curiosity, creative practice, visual storytelling, gaming, poetry, music and fashion.", "/manual");

// Snapshot of @yeshuaobi. Use long-lived Sanity images instead of expiring Instagram URLs.
const posts = [
  { href: "https://www.instagram.com/p/DhYn6lflIzm/", image: "https://cdn.sanity.io/images/dntp46vk/production/90aa5e7172cc23def6d3b3e65dfd969d7f91c878-1080x1440.jpg?w=540&auto=format", alt: "Cape Town portrait in a brown hat, round sunglasses and a patterned scarf" },
  { href: "https://www.instagram.com/p/DhYge2cIDNQ/", image: "https://cdn.sanity.io/images/dntp46vk/production/2bcbb4a296f8a97c8ffe564949a143db1f2ac9da-1440x900.jpg?w=540&auto=format", alt: "Pocket Ledger app" },
  { href: "https://www.instagram.com/p/DhQQM6XAP81/", image: "https://cdn.sanity.io/images/dntp46vk/production/16e9fa8614bf5a11a55b07475e5a5bbdcb1c29b5-1440x1440.jpg?w=540&auto=format", alt: "From drawing to render" },
  { href: "https://www.instagram.com/reel/DhKYve2gCkK/", image: "https://cdn.sanity.io/images/dntp46vk/production/7deab0a9dc6ea707e5354ad46aa0477f3d9f2b02-540x960.jpg?w=540&auto=format", alt: "Eko Drive" },
  { href: "https://www.instagram.com/p/DhIcWboCKvv/", image: "https://cdn.sanity.io/images/dntp46vk/production/f9f387dfb05c667966aee081494d55cfdb590303-1440x1440.jpg?w=540&auto=format", alt: "Same creator, different worlds" },
  { href: "https://www.instagram.com/p/DgcE_K8CGZ0/", image: "https://cdn.sanity.io/images/dntp46vk/production/ee08996a186f60d9c01276229c4aa18476d3a7d0-1440x1800.jpg?w=540&auto=format", alt: "The Things We Swallow" },
  { href: "https://www.instagram.com/p/DgE0z-YiNm4/", image: "https://cdn.sanity.io/images/dntp46vk/production/a92fc864547d24abccf5d9515c86ff3884f18fd8-1440x960.jpg?w=540&auto=format", alt: "Looking up through the atrium" },
  { href: "https://www.instagram.com/p/DfhCRqCDCoE/", image: "https://cdn.sanity.io/images/dntp46vk/production/dbf5e8c8af28137c119967bfa14b7083cb78aa82-1440x1800.jpg?w=540&auto=format", alt: "Designing Through Time" },
  { href: "https://www.instagram.com/p/Dc1BXSNDMfu/", image: "https://cdn.sanity.io/images/dntp46vk/production/7394f3fcece86369af0a1500adeb30b6892e1bed-720x406.jpg?w=540&auto=format", alt: "Cape Town moving postcard II" },
  { href: "https://www.instagram.com/reel/Dc1AfW_s9_k/", image: "https://cdn.sanity.io/images/dntp46vk/production/3f164158d87c95a7d12dd4f09c76d704af442176-640x1136.jpg?w=540&auto=format", alt: "Cape Town moving postcard I" },
];

const interests = [
  { number: "01", title: "Images that say something.", text: "Film, motion and visual storytelling are part of my practice too. Rhythm, atmosphere and emotion matter as much as the final frame.", href: "/portfolio/gentry", link: "A little visual storytelling" },
  { number: "02", title: "The patterns underneath.", text: "I studied Botany. Observing relationships, patterns and structure still shapes how I look at a brand, a product or a workflow.", href: "/about", link: "The longer story" },
  { number: "03", title: "A different way in.", text: "AI workflows and creative technology give me more ways to explore an idea. The part I keep coming back to is the thinking: what the idea needs, how it feels, and whether it holds meaning.", href: "/portfolio/saka", link: "An experiment in the work" },
];

export default async function ManualPage() {
  return <main id="main">
    <section className="page-intro manual-intro shell"><p className="eyebrow">PERSON / A personal manual</p><h1>A person before<br /><span className="annotated">a portfolio.<svg viewBox="0 0 500 30" preserveAspectRatio="none" aria-hidden="true"><path d="M5 17Q240 1 495 13" /></svg></span></h1><div className="page-intro-bottom"><p>A few things about how I see, think and make.<br />Some professional. Some just personal.</p><span className="handwritten">a manual, not a rulebook.</span></div></section>
    <section className="manual-interests shell"><SectionTitle number="01">Things I keep coming back to</SectionTitle><PersonalInterests /><div className="manual-cards">{interests.map(item => <article key={item.number}><span className="eyebrow">{item.number} / An interest</span><h2>{item.title}</h2><p>{item.text}</p>{item.href && <ActionLink href={item.href}>{item.link}</ActionLink>}</article>)}</div><p className="manual-margin-note handwritten">different interests. same curious mind.</p></section>
    <section className="manual-practice shell"><SectionTitle number="02">Making things together</SectionTitle><div className="manual-reading"><h2>Start with an idea.<br /><span className="muted">Give it room to grow.</span></h2><p>My work moves between brand systems, digital products, AI workflows and visual storytelling. The project decides which of those worlds it needs.</p><p>Have a project in mind, a knot to untangle, or something you think I’d love? I’m listening.</p><ActionLink href="/contact">Start a conversation</ActionLink></div></section>
    <section id="instagram" className="manual-practice shell" aria-labelledby="instagram-title">
      <SectionTitle number="03" id="instagram-title">On Instagram</SectionTitle>
      <div className={styles.social}>
        {posts.map(post => (
          <a key={post.href} href={post.href}>
            <img loading="lazy" src={post.image} alt={post.alt} width="540" height="540" />
          </a>
        ))}
      </div>
      <ActionLink href="https://www.instagram.com/yeshuaobi/">See more @yeshuaobi</ActionLink>
    </section>
    <ContactSection />
  </main>;
}
