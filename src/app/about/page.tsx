import type { Metadata } from "next";
import { brandTextureStyle } from "@/lib/brand-texture";
import { MagneticPortrait } from "@/components/magnetic-portrait";
import { ActionLink, SectionTitle } from "@/components/site-ui";
import { ContactSection } from "@/components/site-sections";
import { pageMetadata, profileSchema } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { mediaUrl } from "@/lib/media";
import { Experience, type Entry } from "./experience";
import { projectHref } from "@/lib/projects";
import { getPublishedProjects, getSiteContent } from "@/lib/content";

export const metadata: Metadata = pageMetadata("About — The Creative Nomad", "Meet Yeshua Obi (Joshua Adedotun Obi), Brand & Systems Designer in Lagos and founder of XAI. Explore his background, experience and creative practice.", "/about");

const practice: (Entry & { match: RegExp })[] = [
  {
    title: "LiftMe", role: "Brand guidelines & social design", date: "2026-12-23", match: /lift\s*me/i,
    description: "I built a guide around LiftMe’s existing logo and designed editable templates for posts, stories and video. The team also got four weeks of launch artwork and captions.",
  },
  {
    title: "Isioma — The Good Question", role: "UX portfolio design", date: "2026-12-23", match: /isioma|the good question/i,
    description: "I designed Isioma’s research portfolio in Figma, from the first wireframes to the final layouts. Each case study gives the reader a way to follow her thinking from the question she asked to what she found.",
  },
  {
    title: "C.S. Construction", role: "Company profile & presentation design", date: "2026-12-16", match: /c[.\s]*s[.\s]*construction/i,
    description: "I designed a company profile around photographs of completed buildings. I delivered a PDF for sharing and an editable PowerPoint so the team can add new projects.",
  },
  {
    title: "Eko Drive", role: "Film editing & sound", date: "2026-12-20", match: /eko drive/i,
    href: "https://www.instagram.com/reel/DhKYve2gCkK/",
    description: "I cut a 78-second film about cars in Lagos, moving between street-level details and aerial footage.",
  },
  {
    title: "Lagos Sunset Drive", role: "Game design & development", date: "2026-12-12", match: /lagos sunset drive/i,
    description: "I built and playtested a browser driving game set in Lagos at sunset.",
  },
  {
    title: "ECAD Design Architects", role: "Brand & Systems Designer", date: "2026-10-16", match: /\becad\b/i,
    description: "I designed the website and put together a brand guide and CMS training materials so the studio could publish its own projects.",
  },
];

export default async function AboutPage() {
  const [site, projects] = await Promise.all([getSiteContent(), getPublishedProjects()]);
  const experience: Entry[] = projects.map(project => ({
    title: project.title, href: projectHref(project.slug), role: project.role || project.category,
    date: project.date || "", description: project.description,
  }));
  // Some engagements have no standalone case study. Prefer the CMS once one is published.
  for (const entry of practice) {
    if (!projects.some(project => entry.match.test(project.title))) {
      const { match: _match, ...work } = entry;
      experience.push(work);
    }
  }
  experience.sort((a, b) => b.date.localeCompare(a.date));
  const portrait = mediaUrl(site.portrait);
  return <main id="main"><section className="about-opening brand-grain" style={brandTextureStyle} aria-labelledby="about-identity-title"><div className="about-intro shell"><header className="about-identity"><p className="eyebrow">02 / PERSON / The Creative Nomad</p><h1 id="about-identity-title">Yeshua Obi.<br /><span className="muted">The person<br />behind the work.</span></h1></header><aside className="about-role"><p>{site.intro}</p><span className="handwritten">a curious mind.<br />a considered practice.</span></aside><div className="about-bio">{site.about.map(paragraph => <p key={paragraph}>{paragraph}</p>)}<ActionLink href="/contact">Get in touch</ActionLink></div><MagneticPortrait source={portrait} alt="Joshua Obi, Brand & Systems Designer" /></div></section><section className="about-philosophy shell"><p className="eyebrow">A way of seeing</p><h2>Curiosity opens the door.<br /><span className="muted">Care makes the work.</span></h2><div>
    <p>I started XAI while I was studying Botany at the University of Lagos. If you’d told me then how much of my working life I’d spend around architects, I’d have had a few questions.</p>
    <p>At Baron Architecture, I’ve led the studio’s brand direction, redesigned its website and made films about the work. I also built the system we use to track projects. I get as curious about how the team works as I do about the buildings we’re working on.</p>
    <p>I’ve always loved taking pictures, especially for myself. Somewhere along the way, it started to feel like work. Looking back at my Cape Town photos, I remembered how much I enjoy capturing a little piece of the world God made.</p>
    <p>I want to grow XAI, photograph more buildings and build tools for other designers. One thing I’m exploring is how AI can help an architect try out different façades without losing the details that make the building theirs.</p>
  </div></section><Experience entries={experience} /><section className="resume-section shell"><SectionTitle number="02">Education & learning</SectionTitle><div className="resume-row"><div><h3>B.Sc. Botany</h3><p>University of Lagos, Nigeria</p><span>2021 / Second Class Upper</span></div><p>Botany developed a systems-oriented way of observing relationships, patterns, and structure. I now apply that thinking to digital products, visual systems, and creative technology workflows.</p></div><div className="resume-row"><div><h3>Continuing to connect the dots.</h3></div><div className="education-list"><p>Foundations of UX Design / Google & Coursera / 2023</p><p>AI & Automation / TS Academy / Jan–May 2026</p></div></div></section><JsonLd data={profileSchema()} /><ContactSection /></main>;
}
