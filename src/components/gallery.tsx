"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import { isSanityImage } from "@/lib/image-variants";
import { projectHref, type PreviewProject } from "@/lib/projects";
import { mediaUrl, previewUrl } from "@/lib/media";
import { useMotion } from "./motion";
import { Arrow } from "./site-ui";

export function ProjectPreview({ project, index, featured = false, active = true, onComplete }: { project: PreviewProject; index: number; featured?: boolean; active?: boolean; onComplete?: () => void }) {
  const { enabled } = useMotion();
  const frame = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  const [hasVideoFrame, setHasVideoFrame] = useState(false);
  const [imageReady, setImageReady] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [activated, setActivated] = useState(false);
  const [gridIndex, setGridIndex] = useState(0);
  const [loadedGridSources, setLoadedGridSources] = useState<string[]>([]);
  const [tabVisible, setTabVisible] = useState(true);
  const curated = !featured && !!project.gridVisuals?.length;
  const gridVisuals = curated ? project.gridVisuals! : [];
  const previewVideo = curated ? null : project.video;
  const photos = [project.image, ...(project.gallery || []).map(image => image.src)].filter((src): src is string => Boolean(src));
  const slides = curated ? gridVisuals.map(item => item.src) : featured ? [...new Set(photos)].slice(0, 3) : [...new Set(photos)].slice(0, 1);
  const shownSlides = (!previewVideo || failed) && activated && enabled ? slides : slides.slice(0, 1);

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => { if (visible && enabled && active) setActivated(true); }, [visible, enabled, active]);

  useEffect(() => {
    const update = () => setTabVisible(!document.hidden);
    update(); document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  const nextGridIndex = (gridIndex + 1) % Math.max(1, gridVisuals.length);
  const nextGridSrc = gridVisuals[nextGridIndex]?.src;
  const currentGridSrc = gridVisuals[gridIndex]?.src;
  const currentHold = gridVisuals[gridIndex]?.hold ?? 9000;
  const currentLoaded = !!currentGridSrc && loadedGridSources.includes(currentGridSrc);
  const nextLoaded = !!nextGridSrc && loadedGridSources.includes(nextGridSrc);
  useEffect(() => {
    if (!curated || !enabled || !visible || !active || !tabVisible || gridVisuals.length < 2 || !currentLoaded || !nextLoaded) return;
    const timer = window.setTimeout(() => setGridIndex(nextGridIndex), currentHold);
    return () => window.clearTimeout(timer);
  }, [curated, enabled, visible, active, tabVisible, gridVisuals.length, gridIndex, nextGridIndex, currentHold, currentLoaded, nextLoaded]);

  useEffect(() => {
    const media = video.current;
    if (!media) return;
    const update = () => {
      if (enabled && visible && active && !document.hidden) void media.play().catch(() => {});
      else media.pause();
    };
    update();
    document.addEventListener("visibilitychange", update);
    return () => { document.removeEventListener("visibilitychange", update); media.pause(); };
  }, [enabled, visible, active, failed, activated]);

  const unavailable = imageError && !imageReady && !hasVideoFrame;
  return <article ref={frame} className={`project-preview${featured ? " featured-preview" : ""}`} data-playing={enabled && visible && active} data-has-media={imageReady || hasVideoFrame} data-media-unavailable={unavailable} style={{ "--project-index": index, "--project-accent": project.accent || "#7a9abf" } as CSSProperties}>
    <Link className="project-link" href={projectHref(project.slug)}><span className="sr-only">View </span>
      <div className="preview-media" data-slides={shownSlides.length} data-grid-curated={curated ? "true" : undefined} data-grid-active={curated ? (enabled ? gridIndex : 0) : undefined}>
        <span className="media-index" aria-hidden="true">{String(index + 1).padStart(2,"0")} / {project.date?.slice(0,4)}</span>
        <span className="media-placeholder" aria-hidden="true"><span className="placeholder-title">{project.title}</span><Arrow /></span>
        {shownSlides.map((source, slide) => <div key={source} className="preview-slide" style={{ "--slide": slide, "--slides": shownSlides.length, ...(curated ? { animation: "none", opacity: slide === (enabled ? gridIndex : 0) ? 1 : 0, transition: enabled ? "opacity 650ms ease" : "none", background: gridVisuals[slide]?.fit === "contain" ? "#ebece6" : undefined } : {}) } as CSSProperties}>
          <Image src={mediaUrl(source)} alt="" fill sizes={featured ? "(max-width: 600px) 90vw, (max-width: 1200px) 45vw, 40vw" : "(max-width: 600px) 90vw, (max-width: 1000px) 45vw, 30vw"} loading={featured && slide === 0 ? "eager" : "lazy"} fetchPriority={featured && slide === 0 ? "high" : "auto"} className="preview-image" style={curated && gridVisuals[slide]?.fit === "contain" ? { objectFit: "contain", padding: "5%", animation: "none", filter: "drop-shadow(0 8px 16px #152a2026)" } : undefined} unoptimized={mediaUrl(source).startsWith("https:") && !isSanityImage(mediaUrl(source))} onLoad={event => { event.currentTarget.style.visibility = "visible"; setImageReady(true); if (curated) setLoadedGridSources(previous => previous.includes(source) ? previous : [...previous, source]); }} onError={event => { event.currentTarget.style.visibility = "hidden"; setImageError(true); }} />
        </div>)}
        {previewVideo && !failed && <video ref={video} src={activated ? previewUrl(previewVideo) : undefined} muted loop={!onComplete} playsInline preload="none" aria-hidden="true" tabIndex={-1} onEnded={active ? onComplete : undefined}
          onPlaying={() => setHasVideoFrame(true)} onError={() => { setFailed(true); setHasVideoFrame(false); }} className={hasVideoFrame ? "video-ready" : ""} />}
      </div>
      <div className="preview-caption"><div><span>{String(index + 1).padStart(2,"0")} / {project.category}</span><h3>{project.title}</h3>{unavailable && <small>Original media unavailable here</small>}</div><Arrow /></div>
    </Link>
  </article>;
}

export function Gallery({ projects }: { projects: PreviewProject[] }) {
  if (!projects.length) return <p className="empty-gallery">Projects will appear here when their case studies are published.</p>;
  return <div className="project-grid" data-count={projects.length}>{projects.map((project, index) => <ProjectPreview key={project.slug} project={project} index={index} />)}</div>;
}
