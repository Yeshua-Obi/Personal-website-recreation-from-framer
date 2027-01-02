import films from "../content/films.json";
import records from "../content/projects.json";
import type { ProjectCategory } from "./project-categories";

export type Project = {
  slug: string;
  title: string;
  category: string;
  categories?: ProjectCategory[];
  description: string;
  status: "draft" | "published";
  showOnHome?: boolean;
  showInCarousel?: boolean;
  showInHomeGrid?: boolean;
  sortOrder?: number;
  orderRank?: string;
  content: string[];
  image?: string;
  video?: string | null;
  film?: string | null;
  sections?: { key?: string; heading: string; paragraphs: string[] }[];
  gallery?: { key?: string; src: string; alt: string; width: number; height: number }[];
  services?: string[];
  location?: string;
  date?: string;
  role?: string;
  credit?: string;
  disclosure?: string;
  sourceUrl?: string;
  updatedAt?: string;
  accent?: string;
};

export type PreviewProject = Pick<Project, "slug" | "title" | "category" | "categories" | "date" | "image" | "video" | "accent"> & {
  gallery?: { src: string }[];
};

// Card/reel clients never need a case study's full copy or complete gallery.
export function toProjectPreview(project: Project): PreviewProject {
  return {
    slug: project.slug, title: project.title, category: project.category,
    categories: project.categories, date: project.date, image: project.image,
    video: project.video, accent: project.accent,
    gallery: project.gallery?.slice(0, 3).map(({ src }) => ({ src })),
  };
}

// Chapter-assigned assets use an explicit chapter-NN key prefix. Older case studies
// keep their existing ungrouped gallery. An explicitly tagged film poster is used
// on the video element only, not repeated as a standalone figure.
export function arrangeCaseGallery(project: Pick<Project, "sections" | "gallery" | "film">) {
  const chapters = project.sections || [];
  const images = (project.gallery || []).map((asset, index) => ({asset, index}));
  const validKeys = new Set(chapters.map(section => section.key).filter((key): key is string => Boolean(key && /^chapter-\d{2}(?:-film)?$/.test(key))));
  const grouped = new Map<string, typeof images>();
  const remaining: typeof images = [];
  const filmChapter = project.film && chapters.find(section => /^chapter-\d{2}-film$/.test(section.key || ""))?.key;
  const poster = filmChapter ? images.find(entry => entry.asset.key === `${filmChapter}-poster`) : undefined;
  for (const entry of images) {
    if (entry === poster) continue;
    const group = entry.asset.key?.match(/^(chapter-\d{2}(?:-film)?)-/)?.[1];
    if (!group || !validKeys.has(group)) remaining.push(entry);
    else grouped.set(group, [...(grouped.get(group) || []), entry]);
  }
  return { grouped, remaining, poster };
}

export const projectHref = (slug: string) => `/portfolio/${slug}`;
// Narrow portrait captures (such as phone UI screenshots) lose legibility when
// enlarged into the editorial gallery. Preserve the supplied native width.
// Larger portraits and landscape artwork retain the existing gallery treatment.
export function nativeGalleryWidth(asset: { width: number; height: number }): number | undefined {
  return Number.isFinite(asset.width) && Number.isFinite(asset.height)
    && asset.width > 0 && asset.width <= 480 && asset.height > asset.width * 1.2
    ? asset.width : undefined;
}


export function projectSummary(project: Project): string {
  const text = project.description.replace(/\s+/g, " ").trim();
  return text.length <= 160 ? text : `${text.slice(0, 157).replace(/\s+\S*$/, "")}…`;
}

// The gallery, routes and sitemap all use this exact publication gate.
// A project needs real page content before it can appear anywhere publicly.
export function selectPublishedProjects(input: readonly Project[]): Project[] {
  const slugs = new Set<string>();
  return [...input].sort((a,b) => a.orderRank && b.orderRank ? (a.orderRank < b.orderRank ? -1 : a.orderRank > b.orderRank ? 1 : 0) : (a.sortOrder ?? Number.MAX_SAFE_INTEGER) - (b.sortOrder ?? Number.MAX_SAFE_INTEGER)).filter((project) => {
    const eligible = project.status === "published"
      && typeof project.slug === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug)
      && typeof project.title === "string" && project.title.trim().length > 0
      && typeof project.description === "string" && project.description.trim().length > 0
      && Array.isArray(project.content) && project.content.some((paragraph) => typeof paragraph === "string" && paragraph.trim().length > 0);
    if (!eligible || slugs.has(project.slug)) return false;
    slugs.add(project.slug);
    return true;
  });
}

// Sanity takes precedence once a film has a matching project, including hidden entries.
export function withPortfolioFilms(projects: Project[], managedSlugs: string[] = []): Project[] {
  const managed = new Set([...managedSlugs, ...projects.map(project => project.slug)]);
  const additions = (films as Project[]).filter(film => !managed.has(film.slug));
  return [...projects, ...selectPublishedProjects(additions)];
}

export function getPublishedProjects(): Project[] {
  return withPortfolioFilms(selectPublishedProjects(records as Project[]));
}

export function selectHomepageProjects(input: readonly Project[]): Project[] {
  // Every published project is available for automatic backfill.
  return selectPublishedProjects(input);
}

export function getHomepageProjects(): Project[] {
  return selectHomepageProjects(records as Project[]);
}

export function getProject(slug: string): Project | undefined {
  return getPublishedProjects().find((project) => project.slug === slug);
}

// Manual choices come first; each group retains the shared project priority.
function homepageOrder(input: readonly Project[], field: "showInCarousel" | "showInHomeGrid") {
  const published = selectPublishedProjects(input);
  return [...published.filter(project => project[field] === true), ...published.filter(project => project[field] !== true)];
}

export function homepageGridLimit(publishedCount: number): number {
  // Reserve at least one complete row for Work. The fourth homepage row
  // unlocks only when there are two more rows (18 projects) in the catalogue.
  if (publishedCount >= 18) return 12;
  if (publishedCount >= 12) return 9;
  return Math.max(0, Math.floor((publishedCount - 3) / 3) * 3);
}

export function selectHeroProjects(input: readonly Project[]): Project[] {
  return homepageOrder(input, "showInCarousel").slice(0, 6);
}
export function selectHomepageGrid(input: readonly Project[]): Project[] {
  const ordered = homepageOrder(input, "showInHomeGrid");
  return ordered.slice(0, homepageGridLimit(ordered.length));
}
