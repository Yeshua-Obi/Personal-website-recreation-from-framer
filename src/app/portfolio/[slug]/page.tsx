import { LiftMeResearch } from "@/components/liftme-research";
import { SourceImage } from "@/components/source-image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { nativeGalleryWidth, projectHref, projectSummary, arrangeCaseGallery } from "@/lib/projects";
import { getProject, getPublishedProjects } from "@/lib/content";
import { pageMetadata, projectSchema, breadcrumbSchema } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { imageVariantUrl } from "@/lib/image-variants";
import { mediaUrl } from "@/lib/media";
import { ActionLink, Arrow, SectionTitle } from "@/components/site-ui";

export const dynamicParams = false;
export async function generateStaticParams() { return (await getPublishedProjects()).map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: "Project not found", robots: { index: false, follow: false } };
  return pageMetadata(project.title, projectSummary(project), projectHref(slug));
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();
  const projects = await getPublishedProjects();
  const next = projects[(projects.findIndex(p => p.slug === slug) + 1) % projects.length];
  const image = project.image ? mediaUrl(project.image) : undefined;
  const {grouped, remaining, poster} = arrangeCaseGallery(project);
  const projectTitle = project.title;
  const filmChapter = project.sections?.find(section => /^chapter-\d{2}-film$/.test(section.key || ""))?.key;
  const filmPoster = poster?.asset.src || (filmChapter && grouped.get(filmChapter)?.[0]?.asset.src) || image;
  const caseFilm = project.film && <div className="case-film"><video src={mediaUrl(project.film)} poster={filmPoster ? imageVariantUrl(mediaUrl(filmPoster), 1600) : undefined} controls playsInline preload="none" aria-label={`${project.title} project film`} /><p>{project.title} / {filmChapter ? "Website walkthrough" : "Film & motion"}</p></div>;
  function renderGallery(entries: typeof remaining, chapter = false) {
    if (!entries.length) return null;
    return <div className={chapter ? "case-gallery case-gallery-chapter" : "case-gallery"}>{entries.map(({asset, index}) => {
      const src = mediaUrl(asset.src);
      const nativeWidth = nativeGalleryWidth(asset);
      const portrait = asset.height > asset.width * 1.08;
      const galleryClass = [portrait && "case-gallery-tall", nativeWidth && "case-gallery-native-portrait", entries.length === 1 && "case-gallery-solo"].filter(Boolean).join(" ");
      return <figure key={asset.key || asset.src} className={galleryClass || undefined} style={nativeWidth ? { maxWidth: nativeWidth } : undefined}>
        <a className="case-gallery-image-link" href={src} target="_blank" rel="noopener noreferrer" aria-label={`View larger: ${asset.alt || projectTitle}`}><SourceImage src={src} alt={asset.alt} width={asset.width} height={asset.height} sizes={nativeWidth ? `(max-width: ${nativeWidth}px) 46vw, ${nativeWidth}px` : portrait ? "(max-width: 600px) 46vw, 32vw" : entries.length === 1 ? "(max-width: 800px) 95vw, 85vw" : "(max-width: 600px) 95vw, 46vw"} loading="lazy" unoptimized={src.startsWith("https:")} /></a>
        <figcaption>{chapter ? asset.alt : `${projectTitle} / ${String(index + 1).padStart(2,"0")}`}</figcaption>
      </figure>;
    })}</div>;
  }
  return <main id="main" className="project-page">
    <div className="case-heading shell"><Link href="/portfolio" className="text-link"><Arrow direction="left" /> All projects</Link><p className="eyebrow">{project.category}</p><h1>{project.title}</h1>{project.disclosure && <p className="project-disclosure">{project.disclosure}</p>}<div className="case-meta"><p>{project.location}<span>{project.date && new Date(`${project.date}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</span></p><ul>{project.services?.map(service => <li key={service}>{service}</li>)}</ul><p>{project.credit}<span>{project.role}</span></p></div></div>
    {image && <div className="case-cover shell"><SourceImage src={image} alt={`${project.title} — project overview`} fill preload sizes="(max-width: 1300px) 95vw, 1280px" unoptimized={image.startsWith("https:")} /></div>}
    <article className="case-content shell"><section className="case-section"><SectionTitle number="I">Project Overview</SectionTitle><p className="case-overview">{project.description}</p></section>
      {!filmChapter && caseFilm}
      {!project.sections?.length && project.content.filter(paragraph => paragraph.trim() && paragraph.trim() !== project.description.trim()).map((paragraph, index) => <section className="case-section" key={`story-${index}`}><p>{paragraph}</p></section>)}
      {project.sections?.map((section, index) => <div className={section.key && (grouped.has(section.key) || section.key === filmChapter) ? "case-story-chapter has-chapter-gallery" : "case-story-chapter"} key={section.key || `${section.heading}-${index}`}><section className="case-section"><h2>{section.heading}</h2>{section.paragraphs.map((paragraph, p) => <p key={p}>{paragraph}</p>)}</section>{section.key && section.key === filmChapter && caseFilm}{project.slug === "liftme" && section.key === "chapter-02" && <LiftMeResearch />}{renderGallery(section.key ? grouped.get(section.key) || [] : [], true)}</div>)}
      {renderGallery(remaining)}
    </article>
    <section className="next-project shell"><p className="eyebrow">Next project</p><h2>{next.title}</h2><ActionLink href={projectHref(next.slug)}>View project</ActionLink></section>
    <JsonLd data={projectSchema(project)} /><JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Work", path: "/portfolio" }, { name: project.title, path: projectHref(slug) }])} />
  </main>;
}
