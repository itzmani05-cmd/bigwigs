import { ArrowRight } from "lucide-react";
import { ScrollReveal } from "@/components/scroll";
import Container from "@/components/ui/Container";
import MagneticButton from "@/components/ui/MagneticButton";
import DeliveryGlobe from "./DeliveryGlobe";

export default function GlobalDeliverySection() {
  return (
    <section
      id="global-delivery"
      // A little taller than the screen space under the scrolled navbar (4rem, 4.5rem on desktop).
      className="relative isolate flex min-h-[calc(112svh-4rem)] w-full scroll-mt-16 flex-col overflow-hidden bg-[#111821] pt-8 lg:min-h-[calc(112svh-4.5rem)] lg:scroll-mt-18 lg:py-10"
    >
      {/* On desktop the globe sits behind this column, so only the controls and
          the globe itself take pointer events. */}
      <Container className="pointer-events-none flex flex-1 flex-col items-center gap-6 lg:static lg:items-start lg:justify-center lg:gap-8">
        <ScrollReveal className="pointer-events-auto max-w-xl text-center lg:text-left">
          <div className="flex items-center justify-center gap-3 lg:justify-start" aria-hidden="true">
            <span className="text-xs font-bold tracking-[0.2em] text-orange-500 uppercase sm:text-sm">
              Global Delivery Model
            </span>
            <span className="h-px w-8 bg-orange-500/50" />
          </div>
          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Think Global. <span className="text-sky-400">Deliver Anywhere.</span>
          </h2>
          <p className="mt-6 text-base leading-relaxed text-slate-300 sm:text-lg">
            Our global delivery model combines the best talent, advanced technology, and
            agile processes to deliver exceptional results, anywhere in the world.
          </p>
          <MagneticButton
            href="/demo"
            magnetic={false}
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white transition-colors duration-300 hover:bg-blue-600 select-none"
          >
            <span>Book a Demo</span>
            <ArrowRight size={16} />
          </MagneticButton>
        </ScrollReveal>

        <DeliveryGlobe />
      </Container>
    </section>
  );
}
