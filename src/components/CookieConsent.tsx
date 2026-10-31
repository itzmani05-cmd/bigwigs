import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { announceCookieConsentVisibility } from "@/hooks/useCookieConsentVisible";
import HashLink from "@/components/ui/HashLink";

const STORAGE_KEY = "bigwigs-cookie-consent";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function CookieConsent() {
  const [status, setStatus] = useState<"checking" | "hidden" | "visible">("checking");
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (localStorage.getItem(STORAGE_KEY)) {
      setStatus("hidden");
      return;
    }
    const timer = window.setTimeout(() => setStatus("visible"), 800);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    announceCookieConsentVisibility(status === "visible");
  }, [status]);

  useLayoutEffect(() => {
    if (status !== "visible") return;
    const el = barRef.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { yPercent: 100 },
        { yPercent: 0, duration: 0.6, ease: "power3.out" }
      );
    });
    return () => ctx.revert();
  }, [status]);

  const acceptCookies = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ accepted: true, timestamp: Date.now() }));
    const el = barRef.current;
    if (el && !prefersReducedMotion()) {
      gsap.to(el, {
        yPercent: 100,
        duration: 0.45,
        ease: "power2.in",
        onComplete: () => setStatus("hidden"),
      });
    } else {
      setStatus("hidden");
    }
  };

  if (status !== "visible") return null;

  return (
    <div
      ref={barRef}
      role="region"
      aria-label="Cookie notice"
      className="fixed inset-x-3 bottom-3 z-[9999] rounded-xl border border-slate-200 bg-white p-4 shadow-[0_8px_30px_rgba(15,23,42,0.12)] sm:inset-x-auto sm:bottom-5 sm:left-5 sm:w-[380px] sm:p-5"
    >
      <p className="text-sm leading-relaxed text-slate-600">
        We use cookies to remember your preferences and improve your experience. Learn more in
        our{" "}
        <HashLink href="/privacy-policy" className="font-medium text-brand-blue-600 underline underline-offset-2 hover:text-brand-blue-700">
          Privacy Policy
        </HashLink>{" "}
        and{" "}
        <HashLink href="/cookie-policy" className="font-medium text-brand-blue-600 underline underline-offset-2 hover:text-brand-blue-700">
          Cookie Policy
        </HashLink>
        .
      </p>

      <button
        type="button"
        onClick={acceptCookies}
        className="mt-4 flex min-h-11 w-full items-center justify-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue-500"
      >
        Accept
      </button>
    </div>
  );
}
