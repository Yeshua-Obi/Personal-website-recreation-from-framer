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
import { getPersonalPages, getPublishedProjects, getSiteContent } from "@/lib/content";

export const metadata: Metadata = pageMetadata("About — The Creative Nomad", "Meet Yeshua Obi (Joshua Adedotun Obi), Brand & Systems Designer in Lagos and founder of XAI. Explore his background, experience and creative practice.", "/about");


export default async function AboutPage() {
  const [site, projects, pages] = await Promise.all([getSiteContent(), getPublishedProjects(), getPersonalPages()]);
  const experience: Entry[] = projects.map(project => ({
    title: project.title, href: projectHref(project.slug), role: project.role || project.category,
    date: project.date || "", description: project.description,
  }));
  // Some engagements have no standalone case study. Prefer the CMS once one is published.
  const normalize = (title: string) => title.toLowerCase().replace(/[^a-z0-9]/g, "");
  for (const entry of pages.practice ?? []) {
    if (!projects.some(project => normalize(project.title) === normalize(entry.title))) experience.push(entry);
  }
  experience.sort((a, b) => b.date.localeCompare(a.date));
  const portrait = mediaUrl(site.portrait);
  return <main id="main"><section className="about-opening brand-grain" style={brandTextureStyle} aria-labelledby="about-identity-title"><div className="about-intro shell"><header className="about-identity"><p className="eyebrow">02 / PERSON / The Creative Nomad</p><h1 id="about-identity-title">Yeshua Obi.<br /><span className="muted">The person<br />behind the work.</span></h1></header><aside className="about-role"><p>{site.intro}</p><span className="handwritten">a curious mind.<br />a considered practice.</span></aside><div className="about-bio">{site.about.map(paragraph => <p key={paragraph}>{paragraph}</p>)}<ActionLink href="/contact">Get in touch</ActionLink></div><MagneticPortrait source={portrait} alt="Joshua Obi, Brand & Systems Designer" /></div></section><section className="about-philosophy shell"><p className="eyebrow">A way of seeing</p><h2>Curiosity opens the door.<br /><span className="muted">Care makes the work.</span></h2><div>
    {pages.story.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
  </div></section><Experience entries={experience} /><section className="resume-section shell"><SectionTitle number="02">Education & learning</SectionTitle><div className="resume-row"><div><h3>B.Sc. Botany</h3><p>University of Lagos, Nigeria</p><span>2021 / Second Class Upper</span></div><p>Botany developed a systems-oriented way of observing relationships, patterns, and structure. I now apply that thinking to digital products, visual systems, and creative technology workflows.</p></div><div className="resume-row"><div><h3>Continuing to connect the dots.</h3></div><div className="education-list"><p>Foundations of UX Design / Google & Coursera / 2023</p><p>AI & Automation / TS Academy / Jan–May 2026</p></div></div></section><JsonLd data={profileSchema()} /><ContactSection /></main>;
}
