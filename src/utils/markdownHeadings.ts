export interface MarkdownHeading {
  id: string;
  title: string;
  level: number;
  line: number;
}

function slugifyHeading(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function extractMarkdownHeadings(markdown: string): MarkdownHeading[] {
  const headings: MarkdownHeading[] = [];
  const usedIds = new Set<string>();
  let activeFence: { character: string; length: number } | null = null;

  for (const [index, line] of markdown.split("\n").entries()) {
    const fence = line.match(/^ {0,3}(`{3,}|~{3,})/);

    if (fence) {
      const marker = fence[1];
      if (!activeFence) {
        activeFence = { character: marker[0], length: marker.length };
      } else if (
        marker[0] === activeFence.character &&
        marker.length >= activeFence.length
      ) {
        activeFence = null;
      }
      continue;
    }

    if (activeFence) {
      continue;
    }

    const match = line.match(/^ {0,3}(#{1,6})[ \t]+(.+?)\s*$/);
    if (!match) {
      continue;
    }

    const title = match[2]
      .replace(/[ \t]+#+[ \t]*$/, "")
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/`([^`]*)`/g, "$1")
      .replace(/<[^>]*>/g, "")
      .replace(/[*_~]/g, "")
      .trim();

    if (!title) {
      continue;
    }

    const baseId = slugifyHeading(title) || `section-${headings.length + 1}`;
    let id = baseId;
    let suffix = 1;
    while (usedIds.has(id)) {
      id = `${baseId}-${suffix}`;
      suffix += 1;
    }
    usedIds.add(id);

    headings.push({
      id,
      title,
      level: match[1].length,
      line: index + 1,
    });
  }

  return headings;
}
