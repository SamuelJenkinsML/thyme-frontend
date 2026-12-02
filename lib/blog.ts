import fs from "node:fs";
import path from "node:path";
import { blog } from "@/.source/server";

export interface BlogPostMeta {
  slug: string;
  title: string;
  description: string;
  date: string;
  author: string;
  kind: "blog" | "case-study";
  series?: string;
  order?: number;
  tags: string[];
  readingTime: string;
  canonical?: string;
  status?: string;
}

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

function parseFrontmatter(raw: string): Record<string, string | string[]> {
  const match = raw.match(/^---\s*\n([\s\S]*?)\n---/);
  if (!match) return {};
  const result: Record<string, string | string[]> = {};
  for (const line of match[1].split("\n")) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim();
    if (!key) continue;
    if (val.startsWith("[") && val.endsWith("]")) {
      result[key] = val
        .slice(1, -1)
        .split(",")
        .map((s) => s.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean);
    } else {
      result[key] = val.replace(/^["']|["']$/g, "");
    }
  }
  return result;
}

function estimateReadingTime(raw: string): string {
  const body = raw.replace(/^---\s*\n[\s\S]*?\n---/, "");
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(2, Math.round(words / 220));
  return `${mins} min read`;
}

function readMetaForSlug(slug: string, fallbackTitle: string, fallbackDesc: string): BlogPostMeta {
  const filePath = path.join(BLOG_DIR, `${slug}.mdx`);
  const raw = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
  const fm = parseFrontmatter(raw);
  const kind = fm.kind === "case-study" ? "case-study" : "blog";
  const tags = Array.isArray(fm.tags) ? fm.tags : [];
  const parsedOrder =
    typeof fm.order === "string" && fm.order.trim() !== ""
      ? Number.parseInt(fm.order, 10)
      : undefined;
  return {
    slug,
    title: typeof fm.title === "string" && fm.title ? fm.title : fallbackTitle,
    description: typeof fm.description === "string" && fm.description ? fm.description : fallbackDesc,
    date: typeof fm.date === "string" && fm.date ? fm.date : "2026-11-29",
    author: typeof fm.author === "string" && fm.author ? fm.author : "Samuel Jenkins",
    kind,
    series: typeof fm.series === "string" ? fm.series : undefined,
    order: parsedOrder !== undefined && Number.isFinite(parsedOrder) ? parsedOrder : undefined,
    tags,
    readingTime: typeof fm.readingTime === "string" ? fm.readingTime : estimateReadingTime(raw),
    canonical: typeof fm.canonical === "string" ? fm.canonical : undefined,
    status: typeof fm.status === "string" ? fm.status : undefined,
  };
}

export function getAllBlogPosts(): BlogPostMeta[] {
  const posts = blog.map((entry) => {
    const slug = entry.info.path.replace(/\.mdx?$/, "");
    return readMetaForSlug(slug, slug, "");
  });
  return posts.sort((a, b) => {
    // Respect explicit reading-series order first so Intro -> Benchmark -> Case Study flows in sequence.
    if (a.order !== undefined && b.order !== undefined) return a.order - b.order;
    if (a.order !== undefined) return -1;
    if (b.order !== undefined) return 1;
    return a.date < b.date ? 1 : -1;
  });
}

export function getBlogEntry(slug: string) {
  const entry = blog.find((item) => item.info.path.replace(/\.mdx?$/, "") === slug);
  if (!entry) return null;
  const meta = readMetaForSlug(slug, slug, "");
  return { meta, body: entry.body, toc: entry.toc };
}

export function getAdjacentBlogPosts(slug: string): {
  prev: BlogPostMeta | null;
  next: BlogPostMeta | null;
} {
  const all = getAllBlogPosts();
  const idx = all.findIndex((p) => p.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? all[idx - 1] : null,
    next: idx < all.length - 1 ? all[idx + 1] : null,
  };
}
