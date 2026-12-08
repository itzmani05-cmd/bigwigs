import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import Container from "@/components/ui/Container";
import { ScrollReveal } from "@/components/scroll";
import { testimonials, type Testimonial } from "./testimonials";

const BADGE_COLORS = ["bg-brand-blue-500", "bg-orange-500", "bg-brand-green-500"];

function TestimonialCard({ item, index }: { item: Testimonial; index: number }) {
  return (
    <figure className="flex h-full w-[82vw] max-w-[440px] shrink-0 flex-col rounded-2xl border border-slate-200 bg-white p-6">
      <figcaption className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-base font-semibold text-slate-900">{item.name}</p>
          <p className="mt-1 text-sm text-slate-500">
            {item.position} at {item.company}
          </p>
        </div>
        <span
          aria-hidden="true"
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${BADGE_COLORS[index % BADGE_COLORS.length]}`}
        >
          <Quote size={20} strokeWidth={0} className="fill-white" />
        </span>
      </figcaption>
      <blockquote className="mt-4 text-[15px] leading-relaxed text-slate-600">
        &ldquo;{item.quote}&rdquo;
      </blockquote>
    </figure>
  );
}

const ARROW_CLASS =
  "flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors enabled:hover:border-brand-blue-500 enabled:hover:bg-brand-blue-500 enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-40";

export default function TestimonialsSection() {
  const rowRef = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  // An arrow is disabled once there is nothing further to scroll to on its side.
  const updateEnds = useCallback(() => {
    const row = rowRef.current;
    if (!row) return;
    setAtStart(row.scrollLeft <= 1);
    setAtEnd(row.scrollLeft + row.clientWidth >= row.scrollWidth - 1);
  }, []);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    // Fires once on observe, then whenever the row's width changes.
    const observer = new ResizeObserver(updateEnds);
    observer.observe(row);
    return () => observer.disconnect();
  }, [updateEnds]);

  // Moves by one card, only when the visitor asks.
  const scrollByCard = (direction: 1 | -1) => {
    const row = rowRef.current;
    const card = row?.firstElementChild;
    if (!row || !card) return;
    row.scrollBy({ left: direction * (card.clientWidth + 16), behavior: "smooth" });
  };

  return (
    <section id="testimonials" className="relative flex min-h-[calc(112svh-4rem)] scroll-mt-16 flex-col justify-center overflow-hidden bg-gradient-to-b from-brand-blue-50/60 via-white to-white py-16 lg:min-h-[calc(112svh-4.5rem)] lg:scroll-mt-18 lg:py-20">
      <Container>
        <ScrollReveal className="mx-auto max-w-4xl text-center">
          <div className="flex items-center justify-center gap-3" aria-hidden="true">
            <span className="h-px w-8 bg-orange-500/50" />
            <span className="text-xs font-bold tracking-[0.2em] text-orange-500 uppercase sm:text-sm">
              Testimonials
            </span>
            <span className="h-px w-8 bg-orange-500/50" />
          </div>
          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Trusted by
            <br />
            <span className="text-brand-blue-500">Innovators Worldwide</span>
          </h2>
          <p className="mt-6 text-base leading-relaxed text-slate-500 sm:text-lg lg:whitespace-nowrap">
            See why global enterprises trust Bigwigs Technologies for high-quality AI
            data solutions.
          </p>
        </ScrollReveal>
      </Container>

      <Container className="mt-10">
        <ul
          ref={rowRef}
          onScroll={updateEnds}
          tabIndex={0}
          aria-label="Client testimonials"
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto [scrollbar-width:none]"
        >
          {testimonials.map((item, i) => (
            <li key={item.id} className="flex snap-start">
              <TestimonialCard item={item} index={i} />
            </li>
          ))}
        </ul>

        <div className="mt-8 flex justify-center gap-3">
          <button type="button" onClick={() => scrollByCard(-1)} disabled={atStart} aria-label="Previous testimonial" className={ARROW_CLASS}>
            <ArrowLeft size={18} />
          </button>
          <button type="button" onClick={() => scrollByCard(1)} disabled={atEnd} aria-label="Next testimonial" className={ARROW_CLASS}>
            <ArrowRight size={18} />
          </button>
        </div>
      </Container>
    </section>
  );
}
