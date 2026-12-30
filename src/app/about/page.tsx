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

const philosophy = [
  "I started XAI in 2020, while I was studying Botany at the University of Lagos. One of my favourite questions to ask when someone wants a website is, “What happens when you finish your next project?” Who picks the photographs? Who writes the story? How does it get onto the site?",
  "At Baron Architecture, those questions took me from the website into the way we put together presentations, tell the story of a building and keep track of the material for the next one. I enjoy figuring out the part someone will have to do again on Monday.",
  "With motion, I can spend just as long on a fraction of a second. In the Mike Adenuga crest animation, a thin line of light travels across the gold. I kept coming back to the sound it should make. When the chimes follow the light, you can almost feel the weight of the metal.",
];

export default async function AboutPage() {
  const [site, projects] = await Promise.all([getSiteContent(), getPublishedProjects()]);
  const experience: Entry[] = projects.map(project => ({
    title: project.title, href: projectHref(project.slug), role: project.role || project.category,
    date: project.date || "", description: project.description,
  }));
  // ECAD is a studio engagement with a year but no published case study.
  if (!projects.some(project => /\becad\b/i.test(project.title))) {
    experience.push({
      title: "ECAD Design Architects", role: "Brand & Systems Designer", date: "2026",
      description: "I developed the digital direction for ECAD’s website, carrying the identity through the typography, colour, patterns and the way each building’s story unfolds.",
    });
  }
  experience.sort((a, b) => b.date.localeCompare(a.date));
  const portrait = mediaUrl(site.portrait);
  return <main id="main"><section className="about-opening brand-grain" style={brandTextureStyle} aria-labelledby="about-identity-title"><div className="about-intro shell"><header className="about-identity"><p className="eyebrow">02 / PERSON / The Creative Nomad</p><h1 id="about-identity-title">Yeshua Obi.<br /><span className="muted">The person<br />behind the work.</span></h1></header><aside className="about-role"><p>{site.intro}</p><span className="handwritten">a curious mind.<br />a considered practice.</span></aside><div className="about-bio">{site.about.map(paragraph => <p key={paragraph}>{paragraph}</p>)}<ActionLink href="/contact">Get in touch</ActionLink></div><MagneticPortrait source={portrait} alt="Joshua Obi, Brand & Systems Designer" /></div></section><section className="about-philosophy shell"><p className="eyebrow">A way of seeing</p><h2>Curiosity opens the door.<br /><span className="muted">Care makes the work.</span></h2><div>{philosophy.map(paragraph=><p key={paragraph}>{paragraph}</p>)}</div></section><Experience entries={experience} /><section className="resume-section shell"><SectionTitle number="02">Education & learning</SectionTitle><div className="resume-row"><div><h3>B.Sc. Botany</h3><p>University of Lagos, Nigeria</p><span>2021 / Second Class Upper</span></div><p>Botany developed a systems-oriented way of observing relationships, patterns, and structure. I now apply that thinking to digital products, visual systems, and creative technology workflows.</p></div><div className="resume-row"><div><h3>Continuing to connect the dots.</h3></div><div className="education-list"><p>Foundations of UX Design / Google & Coursera / 2023</p><p>AI & Automation / TS Academy / Jan–May 2026</p></div></div></section><JsonLd data={profileSchema()} /><ContactSection /></main>;
}
