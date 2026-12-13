import { MapPin } from "lucide-react";

const MAP_EMBED_SRC =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d5382.623926218913!2d78.72139737484088!3d10.712436618850697!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baaf367fcdc2acf%3A0xaaccd02b1697ce3!2sBigwigs%20Technologies!5e0!3m2!1sen!2sin!4v1787309795759!5m2!1sen!2sin";

const DIRECTIONS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=Bigwigs+Technologies%2C+Mathur%2C+Tamil+Nadu+622515";

export default function ContactMap() {
  return (
    <section className="grid grid-cols-1 gap-3 rounded-[24px] border border-slate-300 bg-white p-3 shadow-[0_30px_70px_-30px_rgba(15,23,42,0.2)] lg:grid-cols-2">
      <div className="flex flex-col items-start justify-center p-4 sm:p-5">
        <MapPin size={22} strokeWidth={1.75} className="text-brand-blue-500" />
        <h3 className="mt-4 text-2xl font-bold text-slate-900">Visit our office</h3>
        <p className="mt-3 max-w-xs text-base leading-relaxed text-slate-600">
          2nd Floor, Vijaya Mini Hall, 206, Mathur, Tamil Nadu 622515, India
        </p>
        <a
          href={DIRECTIONS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-block font-semibold text-brand-blue-600 underline underline-offset-4 hover:text-brand-blue-700"
        >
          Get directions
        </a>
      </div>

      <div className="h-[300px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 lg:h-auto lg:min-h-[340px]">
        <iframe
          src={MAP_EMBED_SRC}
          title="Bigwigs Technologies location on Google Maps"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          className="h-full w-full"
        />
      </div>
    </section>
  );
}
