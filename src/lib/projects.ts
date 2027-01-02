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

export type GridVisual = { src: string; hold: number; fit?: "contain" };

// Work tiles are an independently curated visual edit of the published case.
// Match known artwork by immutable asset hash (not mutable gallery position).
// Future/unknown cases default to their chosen cover or real motion preview.
const gridVisualPlan: Record<string, { asset: string; hold: number; fit?: "contain" }[]> = {
  "liftme": [
    {
      "asset": "cover",
      "hold": 9000
    },
    {
      "asset": "256e098b95d925734f6786feebcae9c59190be3b",
      "hold": 4000
    },
    {
      "asset": "229dd32217f1868732a1e0e3725b793b8b2039d6",
      "hold": 4000
    }
  ],
  "pocket-ledger": [
    {
      "asset": "f12546aad4009101cea504be2dd4b9d0e0c9ed0f",
      "hold": 9000,
      "fit": "contain"
    },
    {
      "asset": "cover",
      "hold": 4000
    }
  ],
  "nibss": [
    {
      "asset": "cover",
      "hold": 9000
    },
    {
      "asset": "d2582130d5e0cd5b82b0cdda1690842b87f8271c",
      "hold": 4000
    },
    {
      "asset": "ceffa4b33cc746b7f3710fbe3d01e1a95cca6dd6",
      "hold": 4000
    }
  ],
  "baron-architecture": [
    {
      "asset": "e8d842e7bccddfca054444778e7a1cabc4846d10",
      "hold": 9000
    },
    {
      "asset": "f2bd9dfe96fb42a6b8f0be8a2df775321b744cef",
      "hold": 4000
    },
    {
      "asset": "c18f53049859a37dcbf03d5a6df4bceac29e2555",
      "hold": 4000
    }
  ],
  "closer-than-we-know": [
    {
      "asset": "cover",
      "hold": 9000
    },
    {
      "asset": "070cb38a033d316834b571e03159351392f683b4",
      "hold": 4000
    },
    {
      "asset": "e01eeb0fd3a031a3727efcc55ea9f9e004d475a1",
      "hold": 4000
    }
  ],
  "gentry": [
    {
      "asset": "cover",
      "hold": 9000
    },
    {
      "asset": "4c7e88cd499ff562280c60cb14513ed061e96e6e",
      "hold": 4000
    },
    {
      "asset": "dfba8c7c68317c58eb3886b55bbc4afb4babdd90",
      "hold": 4000
    }
  ],
  "leanne-pero-foundation": [
    {
      "asset": "4e6366b16bda212d925f8793ea643ab7f0f8d75b",
      "hold": 9000
    },
    {
      "asset": "64a6822bf0eb29bbf02ef091e85c065b27f31421",
      "hold": 4000
    },
    {
      "asset": "b601da9a62c64e52131a8caf705e4143d6ed451c",
      "hold": 4000
    }
  ],
  "numenhaus": [
    {
      "asset": "81971f2f06c3d52068d00d40258a0e8a147b6b79",
      "hold": 9000
    },
    {
      "asset": "e2c0fb34a385e6eeed823f5a26475f04608fa5c5",
      "hold": 4000
    },
    {
      "asset": "43cb30b0b38e991ae5a7de61401f558e1b6a4483",
      "hold": 4000
    }
  ],
  "oyntcda": [
    {
      "asset": "cover",
      "hold": 9000
    },
    {
      "asset": "c057ca612519b077c8e07a691d5070ccae7de601",
      "hold": 4000
    },
    {
      "asset": "0be9bae79c999d97a9bd43124fc50d5266232990",
      "hold": 4000
    }
  ],
  "ozithy-nylon-depot": [
    {
      "asset": "cover",
      "hold": 9000
    },
    {
      "asset": "e64e66cad560909ee5bd3541222eeb5ed4463cfa",
      "hold": 4000
    },
    {
      "asset": "056f48c26f52084db5836f180260652bed3bdc41",
      "hold": 4000
    }
  ],
  "saka": [
    {
      "asset": "cover",
      "hold": 9000
    },
    {
      "asset": "04bb8f7e109f21765bda7c52adee9d0b037e45a9",
      "hold": 4000
    },
    {
      "asset": "6441817b6d59e5ddb58fd524873da99a1830ca6b",
      "hold": 4000
    }
  ],
  "taikez": [
    {
      "asset": "36122be6a4ce310629fff3611c4b08d4ee809de0",
      "hold": 9000
    },
    {
      "asset": "63eeee441754879cd1c14caa2fdf20c004f649e2",
      "hold": 4000
    },
    {
      "asset": "8e9b634b310423623cb0025925f520d3e213af3d",
      "hold": 4000
    }
  ]
};

export function selectGridVisuals(project: Pick<Project, "slug" | "image" | "gallery">): GridVisual[] | undefined {
  const plan = gridVisualPlan[project.slug];
  if (!plan) return undefined;
  const result: GridVisual[] = [];
  for (const { asset, hold, fit } of plan) {
    const src = asset === "cover" ? project.image : project.gallery?.find(item => item.src.includes(asset))?.src;
    if (src && !result.some(item => item.src === src)) result.push({ src, hold, ...(fit ? { fit } : {}) });
  }
  if (!result.length && project.image) result.push({ src: project.image, hold: 9000 });
  return result;
}

export type PreviewProject = Pick<Project, "slug" | "title" | "category" | "categories" | "date" | "image" | "video" | "accent"> & {
  gallery?: { src: string }[];
  gridVisuals?: GridVisual[];
};

// Card/reel clients never need a case study's full copy or complete gallery.
export function toProjectPreview(project: Project): PreviewProject {
  return {
    slug: project.slug, title: project.title, category: project.category,
    categories: project.categories, date: project.date, image: project.image,
    video: project.video, accent: project.accent,
    gallery: project.gallery?.slice(0, 3).map(({ src }) => ({ src })),
    gridVisuals: selectGridVisuals(project),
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
