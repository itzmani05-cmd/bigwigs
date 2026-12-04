import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Users, ShieldCheck, Globe2, Star } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import MagneticButton from "@/components/ui/MagneticButton";
import HeroVisualAnimation from "@/components/hero/HeroVisualAnimation";
import WorkOsCard from "@/components/hero/WorkOsCard";
import { useParallax } from "@/hooks/useParallax";
import appenLogo from "/data/trustedPartners/AppenLogo.webp";
import imeritLogo from "/data/trustedPartners/ImeritLogo.webp";
import ivisionLogo from "/data/trustedPartners/IvisionLogo.webp";
import bigwigsPartnerLogo from "/data/trustedPartners/Logo.webp";
import prudentLogo from "/data/trustedPartners/PrudentLogo.webp";
import tictagLogo from "/data/trustedPartners/TictagLogo.webp";
import wiseplLogo from "/data/trustedPartners/WiseplLogo.webp";
import u2dLogo from "/data/trustedPartners/u2d-logo.webp";

interface PartnerLogo {
  src: string;
  name: string;
  /** max-height only — width is left to scale via object-contain, capped by a shared max-w safety net. */
  maxHClass: string;
}

// Each source file bakes in a different amount of transparent padding around
// its mark (e.g. Prudent/Tictag/ivision are ~45-60% empty canvas), so a single
// shared max-h would make those logos look much smaller than Appen/u2d, which
// are already tightly cropped. max-h is tuned per logo so the actual glyphs
// land at a consistent visual height instead of a consistent canvas height.
const partnerLogos: PartnerLogo[] = [
  { src: appenLogo, name: "Appen", maxHClass: "max-h-[16px] sm:max-h-[23px] lg:max-h-[31px]" },
  { src: imeritLogo, name: "iMerit", maxHClass: "max-h-[17px] sm:max-h-[25px] lg:max-h-[34px]" },
  { src: ivisionLogo, name: "ivision", maxHClass: "max-h-[36px] sm:max-h-[53px] lg:max-h-[72px]" },
  { src: bigwigsPartnerLogo, name: "Partner", maxHClass: "max-h-[18px] sm:max-h-[26px] lg:max-h-[35px]" },
  { src: prudentLogo, name: "Prudent Partners", maxHClass: "max-h-[30px] sm:max-h-[43px] lg:max-h-[58px]" },
  { src: tictagLogo, name: "Tictag", maxHClass: "max-h-[30px] sm:max-h-[44px] lg:max-h-[59px]" },
  { src: wiseplLogo, name: "WISEPL", maxHClass: "max-h-[19px] sm:max-h-[28px] lg:max-h-[38px]" },
  { src: u2dLogo, name: "UP2DATEZ", maxHClass: "max-h-[15px] sm:max-h-[23px] lg:max-h-[31px]" },
];

// Show a handful of logos at a time and rotate through the rest so the row
// stays compact instead of shrinking every logo to fit them all at once.
// Mobile shows fewer per row (3) than sm+ (4) so logos stay legible.
const LOGOS_PER_GROUP_MOBILE = 3;
const LOGOS_PER_GROUP_DESKTOP = 4;
const LOGO_ROTATION_MS = 2000;
const MOBILE_QUERY = "(max-width: 639px)";

function buildLogoGroups(perGroup: number) {
  return Array.from(
    { length: Math.ceil(partnerLogos.length / perGroup) },
    (_, i) => partnerLogos.slice(i * perGroup, i * perGroup + perGroup)
  );
}

const eyebrowVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  },
} as const;

const headingVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] },
  },
} as const;

const descriptionVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] },
  },
} as const;

const statsVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: 0.35, ease: [0.16, 1, 0.3, 1] },
  },
} as const;

const buttonsVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12, delayChildren: 0.28 },
  },
} as const;

const buttonVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  },
} as const;

const illustrationVariants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: {
    opacity: 1,
    scale: 1,
    // No start delay: this wraps the LCP image mosaic, and framer-motion only
    // counts the element as "rendered" once opacity leaves 0 — a delay here
    // directly adds to LCP's element-render-delay window.
    transition: { duration: 0.6, delay: 0, ease: [0.16, 1, 0.3, 1] },
  },
} as const;

const stats = [
  { icon: Users, value: "13+", label: "Years Experience" },
  { icon: ShieldCheck, value: "ISO 27001", label: "Certified" },
  { icon: Globe2, value: "Global", label: "Delivery" },
  { icon: Star, value: "99%", label: "Client Satisfaction" },
];

export default function Hero() {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia(MOBILE_QUERY).matches
  );
  const [logoGroupIndex, setLogoGroupIndex] = useState(0);
  const { ref: visualRef, y: visualY } = useParallax(18);

  useEffect(() => {
    const mql = window.matchMedia(MOBILE_QUERY);
    const update = () => setIsMobile(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, []);

  const trustedPartnerLogoGroups = useMemo(
    () => buildLogoGroups(isMobile ? LOGOS_PER_GROUP_MOBILE : LOGOS_PER_GROUP_DESKTOP),
    [isMobile]
  );

  useEffect(() => {
    setLogoGroupIndex(0);
  }, [trustedPartnerLogoGroups.length]);

  useEffect(() => {
    if (trustedPartnerLogoGroups.length <= 1) return;
    const id = window.setInterval(() => {
      setLogoGroupIndex((i) => (i + 1) % trustedPartnerLogoGroups.length);
    }, LOGO_ROTATION_MS);
    return () => window.clearInterval(id);
  }, [trustedPartnerLogoGroups.length]);

  return (
    <section id="home" className="relative w-full overflow-hidden bg-white">
      <div className="relative">
        {/* Soft blue wave behind the WorkOS card and image mosaic. */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 400"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block [mask-image:linear-gradient(to_right,black_55%,transparent_70%)]"
        >
          <defs>
            <linearGradient id="hero-wave" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#eff6ff" />
              <stop offset="100%" stopColor="#dbe4ff" />
            </linearGradient>
          </defs>
          <path d="M180 400C340 360 420 250 480 150C545 40 660 20 1000 10V400Z" fill="url(#hero-wave)" opacity="0.6" />
          <path d="M300 400C450 370 520 270 600 190C700 95 820 90 1000 70V400Z" fill="url(#hero-wave)" opacity="0.7" />
        </svg>
        <div className="relative mx-auto max-w-[1500px] 2xl:max-w-[1800px] min-[1920px]:max-w-[2200px] px-4 pt-4 pb-2 sm:px-8 lg:px-10 xl:px-12 lg:pt-6 lg:pb-10">
          <div className="grid grid-cols-1 items-center gap-6 sm:gap-8 md:grid-cols-[3fr_2fr] md:gap-8 xl:grid-cols-[minmax(0,1.15fr)_280px_minmax(0,1fr)] xl:gap-6 2xl:gap-12">
            <div className="flex flex-col items-start gap-3 text-left min-[1440px]:max-w-[620px] 2xl:max-w-[740px]">
              <motion.span
                variants={eyebrowVariants}
                initial="hidden"
                animate="visible"
                className="text-xs min-[1920px]:text-sm pl-1 font-bold  tracking-[0.1em] text-brand-blue-600"
              >
                AI. Data. Digital Engineering.
              </motion.span>

              <motion.h1
                variants={headingVariants}
                initial="hidden"
                animate="visible"
                className="text-4xl font-extrabold leading-[1.01] tracking-[-0.03em] text-slate-900 sm:text-5xl lg:text-[58px] xl:text-[50px] min-[1440px]:text-[60px] 2xl:text-[62px] min-[1920px]:text-[78px]"
              >
                <span className="lg:whitespace-nowrap">Building Intelligent</span> <br/>Solutions for a 
                <br />
                <span className="text-brand-blue-600">Global Future</span>
              </motion.h1>

              <motion.p
                variants={descriptionVariants}
                initial="hidden"
                animate="visible"
                className="max-w-[460px] text-sm leading-relaxed text-slate-500 sm:text-base min-[1920px]:max-w-[560px] min-[1920px]:text-lg"
              >
                Partner with Bigwigs Technologies to unlock the power of your
                data, automate operations, and deliver measurable business
                outcomes at scale.
              </motion.p>

              <motion.div
                variants={buttonsVariants}
                initial="hidden"
                animate="visible"
                className="flex flex-wrap items-center gap-3 pt-2"
              >
                <motion.div variants={buttonVariants} className="w-full sm:w-auto">
                  <MagneticButton
                    href="/demo"
                    magnetic={false}
                    className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm min-[1920px]:text-base font-semibold text-white shadow-[0_14px_24px_-10px_rgba(11,23,66,0.55)] transition-colors duration-300 hover:bg-blue-600 select-none"
                  >
                    <span>Talk to an Expert</span>
                    <ArrowRight size={16} />
                  </MagneticButton>
                </motion.div>
                <motion.div variants={buttonVariants} className="w-full sm:w-auto">
                  <MagneticButton
                    href="/services"
                    magnetic={false}
                    className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-[#0b1742]/25 bg-white px-5 py-3 text-sm min-[1920px]:text-base font-semibold text-[#0b1742] transition-colors duration-300 hover:border-[#0b1742]/50 hover:bg-slate-50 select-none"
                  >
                    <span>Explore Our Services</span>
                    <ArrowRight size={16} />
                  </MagneticButton>
                </motion.div>
              </motion.div>
            </div>

            <motion.div
              variants={statsVariants}
              initial="hidden"
              animate="visible"
              className="mx-auto w-full max-w-[320px] md:order-last md:col-span-2 xl:order-none xl:col-span-1"
            >
              <WorkOsCard />
            </motion.div>

            <motion.div
              ref={visualRef}
              variants={illustrationVariants}
              initial="hidden"
              animate="visible"
              style={{ y: visualY }}
              className="relative mx-auto aspect-[3/2] w-full max-w-[620px] sm:aspect-[6/5] xl:aspect-square lg:max-w-none min-[1440px]:mx-0 min-[1440px]:max-w-[720px] min-[1440px]:justify-self-end 2xl:max-w-[860px]"
            >
              <HeroVisualAnimation />
            </motion.div>
          </div>
        </div>
      </div>

      <div className="relative w-full border-t border-slate-100 bg-white">
        <div className="mx-auto grid max-w-[1500px] 2xl:max-w-[1800px] min-[1920px]:max-w-[2200px] grid-cols-1 items-center gap-6 px-4 pb-4 pt-2 sm:grid-cols-[45%_55%] sm:gap-8 sm:px-8 sm:py-2 lg:gap-12 lg:px-10 xl:px-12">
          <motion.div
            variants={statsVariants}
            initial="hidden"
            animate="visible"
            className="grid w-full grid-cols-2 gap-x-2 gap-y-4 sm:gap-x-3 sm:gap-y-5 lg:grid-cols-4 lg:gap-x-3"
          >
           {stats.map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex flex-col items-center text-center gap-1 sm:items-start sm:text-left">
              <div className="flex items-center gap-1">
                <Icon
                  size={20}
                  className="text-brand-blue-600"
                  strokeWidth={1.75}
                />
                <span className="text-sm font-extrabold tracking-tight text-slate-900 sm:text-base min-[1920px]:text-lg">
                  {value}
                </span>
              </div>

              <span className="text-xs leading-snug text-slate-500 min-[1920px]:text-sm">
                {label}
              </span>
            </div>
          ))}
          </motion.div>

          <div className="flex flex-col items-start gap-4 pr-2 pt-5 sm:items-end sm:gap-1 sm:pl-12 sm:pr-6 sm:pt-0 lg:-mt-1 lg:self-start lg:pl-0 lg:pr-10">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-900 min-[1920px]:text-sm">
              Trusted by Global Enterprises
            </span>
            <AnimatePresence mode="wait">
              <motion.div
                key={logoGroupIndex}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
                className="flex flex-wrap items-center gap-x-1 gap-y-2 sm:w-full sm:flex-nowrap sm:justify-end"
              >
                {trustedPartnerLogoGroups[logoGroupIndex].map((logo) => (
                  <span
                    key={logo.src}
                    className="flex h-11 w-24 shrink-0 items-center sm:min-w-0 sm:shrink justify-center rounded-lg sm:h-16 sm:w-28 xl:h-18 xl:w-30 min-[1440px]:w-34"
                  >
                    <img
                      src={logo.src}
                      alt={logo.name}
                      className={`h-auto w-auto max-w-[90px] object-contain sm:max-w-[108px] xl:max-w-[120px] min-[1440px]:max-w-[136px] ${logo.maxHClass}`}
                    />
                  </span>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
