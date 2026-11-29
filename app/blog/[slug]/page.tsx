import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/landing/navbar";
import { Footer } from "@/components/landing/footer";
import { blogMdxComponents } from "@/components/blog/mdx-components";
import { getAdjacentBlogPosts, getAllBlogPosts, getBlogEntry } from "@/lib/blog";

export function generateStaticParams() {
  return getAllBlogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = getBlogEntry(slug);
  if (!entry) return { title: "Blog — Thyme" };
  return {
    title: `${entry.meta.title} — Thyme`,
    description: entry.meta.description,
    alternates: entry.meta.canonical ? { canonical: entry.meta.canonical } : undefined,
    openGraph: {
      title: entry.meta.title,
      description: entry.meta.description,
      type: "article",
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = getBlogEntry(slug);
  if (!entry) notFound();

  const MDX = entry.body;
  const { prev, next } = getAdjacentBlogPosts(slug);

  return (
    <div className="min-h-screen bg-thyme-cream text-thyme-ink">
      <Navbar />
      <article className="max-w-4xl mx-auto px-6 pt-28 pb-24">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-mono text-thyme-ink/70 hover:text-thyme-ink mb-8"
        >
          <ArrowLeft size={14} /> All posts &amp; case studies
        </Link>

        <header className="mb-10 pb-8 border-b border-thyme-rule">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono text-thyme-ink/65 mb-4">
            <span className="uppercase tracking-[0.12em] px-2.5 py-0.5 rounded-full bg-thyme-ink text-thyme-cream">
              {entry.meta.kind === "case-study" ? "Case Study" : "Engineering"}
            </span>
            {entry.meta.series && <span>{entry.meta.series}</span>}
            <span>·</span>
            <time dateTime={entry.meta.date}>{entry.meta.date}</time>
            <span>·</span>
            <span>{entry.meta.readingTime}</span>
            <span>·</span>
            <span>By {entry.meta.author}</span>
          </div>

          <h1
            className="font-display font-normal leading-[1.1] tracking-[-0.02em] text-thyme-ink mb-4"
            style={{ fontSize: "clamp(2.2rem, 4.4vw, 3.4rem)" }}
          >
            {entry.meta.title}
          </h1>
          <p className="font-body text-lg text-thyme-ink/75 leading-relaxed">
            {entry.meta.description}
          </p>
        </header>

        <div className="prose prose-lg max-w-none font-body prose-headings:font-display prose-headings:font-normal prose-headings:text-thyme-ink prose-p:text-thyme-ink/85 prose-strong:text-thyme-ink prose-a:text-thyme-ink-2 prose-code:font-mono prose-pre:bg-[#0a1a12] prose-pre:text-[#eef2e6] prose-blockquote:border-thyme-leaf prose-blockquote:text-thyme-ink/80 prose-th:text-thyme-ink prose-td:text-thyme-ink/85 prose-hr:border-thyme-rule">
          <MDX components={blogMdxComponents} />
        </div>

        {(prev || next) && (
          <nav
            aria-label="Series navigation"
            className="mt-14 pt-8 border-t border-thyme-rule grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {prev ? (
              <Link
                href={`/blog/${prev.slug}`}
                className="group rounded-xl border border-thyme-rule bg-[#faf7ef] p-5 hover:border-thyme-leaf transition-colors"
              >
                <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.12em] text-thyme-ink/60 mb-1.5">
                  <ArrowLeft size={12} /> Previous
                </div>
                <div className="font-display text-lg text-thyme-ink group-hover:text-thyme-ink-2 transition-colors">
                  {prev.title}
                </div>
              </Link>
            ) : (
              <div />
            )}
            {next && (
              <Link
                href={`/blog/${next.slug}`}
                className="group rounded-xl border border-thyme-rule bg-[#faf7ef] p-5 hover:border-thyme-leaf transition-colors sm:text-right"
              >
                <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.12em] text-thyme-ink/60 mb-1.5 sm:justify-end">
                  Next <ArrowRight size={12} />
                </div>
                <div className="font-display text-lg text-thyme-ink group-hover:text-thyme-ink-2 transition-colors">
                  {next.title}
                </div>
              </Link>
            )}
          </nav>
        )}

        <footer className="mt-10 pt-8 border-t border-thyme-rule flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-display text-xl text-thyme-ink">
              Want to try Thyme on your own events and decisions?
            </div>
            <p className="font-body text-sm text-thyme-ink/70 mt-1">
              Tell us what your models or agents decide and we will help you set up an early-access workspace.
            </p>
          </div>
          <a
            href="mailto:support@realthyme.io?subject=Thyme%20Early%20Access"
            className="bg-thyme-ink text-thyme-cream px-5 py-2.5 rounded-full text-sm font-medium hover:bg-thyme-ink-2 transition-colors"
          >
            Join Early Access
          </a>
        </footer>
      </article>
      <Footer />
    </div>
  );
}
