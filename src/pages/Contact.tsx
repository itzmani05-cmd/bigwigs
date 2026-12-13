import ContactForm from "@/components/contact/ContactForm";
import ContactHero from "@/components/contact/ContactHero";
import ContactInfo from "@/components/contact/ContactInfo";
import ContactMap from "@/components/contact/ContactMap";
import SEO from "@/components/seo/SEO";
import Container from "@/components/ui/Container";
import { getRouteMeta } from "@/lib/seo/routes";

function ScreenHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-8 text-center">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-700 sm:text-sm">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{title}</h2>
    </div>
  );
}

export default function Contact() {
  const meta = getRouteMeta("/contact");

  return (
    <main className="relative w-full overflow-x-hidden bg-[#f5f8fd]">
      <SEO title={meta.title} description={meta.description} canonical={meta.path} />

      {/* First screen: intro and form */}
      <section className="flex items-center py-8 lg:py-6 lg:min-h-[calc(100vh-5.25rem)]">
        <Container>
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12">
            <ContactHero />
            <ContactForm />
          </div>
        </Container>
      </section>

      {/* Second and third screens are full viewport height on desktop; the top padding clears the sticky navbar. */}
      <section className="flex items-center py-10 lg:min-h-screen lg:pb-12 lg:pt-28">
        <Container>
          <ScreenHeading eyebrow="Reach us directly" title="Talk to the right team" />
          <ContactInfo />
        </Container>
      </section>

      <section className="flex items-center py-10 lg:min-h-screen lg:pb-12 lg:pt-28">
        <Container>
          <ScreenHeading eyebrow="Our location" title="Where to find us" />
          <ContactMap />
        </Container>
      </section>
    </main>
  );
}
