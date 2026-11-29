import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Navbar } from "@/components/landing/navbar";
import { Footer } from "@/components/landing/footer";
import { getAllBlogPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog & Case Studies — Thyme",
  description:
    "Engineering essays, measured decision benchmarks, and interactive Botanical Blueprint explainers from the Thyme team.",
};

export default function BlogIndexPage() {
  const posts = getAllBlogPosts();

  return (
    <div className="min-h-screen bg-thyme-cream text-thyme-ink">
      <Navbar />
      <main className="max-w-5xl mx-auto px-6 pt-28 pb-24">
        <header className="mb-14 border-b border-thyme-rule pb-10">
          <div className="inline-flex items-center gap-2 bg-thyme-ink/10 text-thyme-ink px-4 py-1.5 rounded-full text-xs font-mono uppercase tracking-[0.14em] mb-5">
            <Sparkles size={13} className="text-thyme-leaf" />
            Intro to Thyme · Engineering &amp; Benchmarks
          </div>
          <h1
            className="font-display font-normal leading-[1.08] tracking-[-0.02em] text-thyme-ink mb-4"
            style={{ fontSize: "clamp(2.5rem, 5vw, 4rem)" }}
          >
            Engineering Blog &amp; Case Studies
          </h1>
          <p className="font-body text-lg text-thyme-ink/75 max-w-2xl leading-relaxed">
            Why live context still matters for classical ML, LLM agents, and System One models —
            with interactive Botanical Blueprint diagrams and measured production benchmarks.
          </p>
        </header>

        <div className="grid gap-7">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group block rounded-2xl border border-thyme-rule bg-[#faf7ef] p-7 hover:border-thyme-leaf transition-colors"
            >
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono text-thyme-ink/60 mb-3">
                <span className="uppercase tracking-[0.12em] px-2.5 py-0.5 rounded-full bg-thyme-ink/10 text-thyme-ink font-medium">
                  {post.kind === "case-study" ? "Case Study" : "Engineering"}
                </span>
                {post.series && <span>{post.series}</span>}
                <span>·</span>
                <time dateTime={post.date}>{post.date}</time>
                <span>·</span>
                <span>{post.readingTime}</span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-normal text-thyme-ink group-hover:text-thyme-ink-2 transition-colors mb-2.5">
                {post.title}
              </h2>
              <p className="font-body text-thyme-ink/75 leading-relaxed mb-5 max-w-3xl">
                {post.description}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] font-mono px-2.5 py-0.5 rounded border border-thyme-rule text-thyme-ink/70"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-thyme-ink group-hover:translate-x-0.5 transition-transform">
                  Read article <ArrowRight size={15} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
