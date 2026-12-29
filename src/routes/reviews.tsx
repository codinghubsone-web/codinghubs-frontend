import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef } from "react";
import { Star, Quote, ArrowRight, ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/site/Layout";
import { useReviewsInfinite, type Review } from "@/api/reviews";

export const Route = createFileRoute("/reviews")({
  head: () => ({
    meta: [
      { title: "Student Reviews — 4.9★ on Google | Coding Hubs Institute" },
      { name: "description", content: "Read 500+ verified student reviews. 4.9 star Google rating. Real experiences from our PGDCA, BCA, Tally, Digital Marketing & MBA students." },
      { property: "og:title", content: "Student Reviews — Coding Hubs Institute" },
      { property: "og:description", content: "4.9★ average rating from 500+ verified students. Read what our alumni say." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/reviews" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/reviews" }],
  }),
  component: ReviewsPage,
});

function starCount(rating?: number) {
  return Math.max(0, Math.min(5, Math.round(rating || 0)));
}

function ReviewsPage() {
  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useReviewsInfinite();

  const reviews = useMemo(
    () => data?.pages.flatMap((page) => page.reviews) ?? [],
    [data],
  );

  const total = data?.pages[0]?.pagination.total ?? reviews.length;
  const avg = reviews.length
    ? (reviews.reduce((sum, review) => sum + (review.rating || 0), 0) / reviews.length).toFixed(1)
    : "4.9";

  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: "240px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasNextPage || isFetchingNextPage) return;
    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight + 240) fetchNextPage();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage, reviews.length]);

  return (
    <Layout>
      <section className="relative text-white" style={{ background: "var(--gradient-hero)" }}>
        <div className="container-x py-14 md:py-20 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-gold/20 border border-gold/40 px-3 py-1 text-xs font-semibold text-gold">
            <ThumbsUp className="h-3.5 w-3.5" /> {total > 0 ? `${total}+ Verified Reviews` : "Verified Reviews"}
          </div>
          <h1 className="mt-4 text-3xl md:text-5xl font-extrabold">Student Reviews</h1>
          <div className="mt-5 inline-flex items-center gap-3 rounded-2xl bg-white/10 backdrop-blur border border-white/20 px-6 py-3">
            <div className="text-4xl font-extrabold text-gold">{avg}</div>
            <div>
              <div className="flex gap-0.5 text-gold">
                {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-gold" />)}
              </div>
              <div className="text-xs text-white/80 mt-1">Google Rating · {total > 0 ? `${total}+` : "500+"} reviews</div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-14">
        {isError && (
          <div className="text-center py-12 text-muted-foreground">Unable to load reviews. Please try again.</div>
        )}

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {isLoading &&
            Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-56 rounded-2xl border bg-muted/50 animate-pulse" />
            ))}

          {!isLoading && reviews.map((r: Review) => (
            <figure key={r.id} className="rounded-2xl border bg-card p-6 hover:shadow-elegant transition relative">
              <Quote className="absolute top-4 right-4 h-8 w-8 text-primary/10" />
              <div className="flex gap-0.5 text-gold">
                {Array.from({ length: starCount(r.rating) }).map((_, i) => <Star key={i} className="h-4 w-4 fill-gold" />)}
              </div>
              <blockquote className="mt-3 text-sm leading-relaxed text-foreground/90">"{r.review}"</blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t pt-4">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground font-bold">
                  {(r.reviewedBy || "?").charAt(0)}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold truncate">{r.reviewedBy}</div>
                  <div className="text-xs text-muted-foreground truncate">{r.courseName}</div>
                </div>
              </figcaption>
            </figure>
          ))}

          {isFetchingNextPage &&
            Array.from({ length: 3 }).map((_, index) => (
              <div key={`next-${index}`} className="h-56 rounded-2xl border bg-muted/50 animate-pulse" />
            ))}
        </div>

        <div ref={sentinelRef} className="h-8" />

        {!isLoading && !isError && reviews.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">No reviews yet.</div>
        )}

        <div className="mt-14 rounded-3xl p-8 md:p-14 text-white text-center" style={{ background: "var(--gradient-primary)" }}>
          <h3 className="text-2xl md:text-4xl font-extrabold">Ready to Join 5000+ Happy Students?</h3>
          <p className="mt-3 text-white/85 max-w-xl mx-auto">Start your career with Punjab's most trusted computer & university institute.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild variant="cta" size="xl"><Link to="/admission">Apply Now <ArrowRight className="h-4 w-4" /></Link></Button>
            <Button asChild variant="gold" size="xl"><Link to="/courses">View Courses</Link></Button>
          </div>
        </div>
      </section>
    </Layout>
  );
}
