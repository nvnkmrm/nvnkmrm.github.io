import { useEffect, useRef, useState } from "react";
import type { MarkdownHeading } from "../utils/markdownHeadings";

export function useBlogPostReadingState(headings: MarkdownHeading[]) {
  const [activeHeading, setActiveHeading] = useState(headings[0]?.id ?? "");
  const [readingProgress, setReadingProgress] = useState(0);
  const articleRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (headings.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const activeEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (first, second) =>
              first.boundingClientRect.top - second.boundingClientRect.top,
          )[0];

        if (activeEntry) {
          setActiveHeading(activeEntry.target.id);
        }
      },
      { rootMargin: "-96px 0px -70% 0px" },
    );

    headings.forEach(({ id }) => {
      const heading = document.getElementById(id);
      if (heading) {
        observer.observe(heading);
      }
    });

    return () => observer.disconnect();
  }, [headings]);

  useEffect(() => {
    const article = articleRef.current;
    if (!article) {
      return;
    }

    let animationFrame = 0;
    const updateProgress = () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }

      animationFrame = requestAnimationFrame(() => {
        const articleTop = article.getBoundingClientRect().top + window.scrollY;
        const articleHeight = article.offsetHeight;
        const visibleArticleHeight =
          window.scrollY + window.innerHeight - articleTop;
        const progress =
          articleHeight === 0
            ? 0
            : Math.min(
                100,
                Math.max(0, (visibleArticleHeight / articleHeight) * 100),
              );

        setReadingProgress(Math.round(progress));
        animationFrame = 0;
      });
    };

    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();

    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, []);

  return { activeHeading, setActiveHeading, readingProgress, articleRef };
}
