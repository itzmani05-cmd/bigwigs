import { useState, useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { Menu, X, Phone, Users, ArrowUpRight } from "lucide-react";
import { MotionConfig } from "framer-motion";
import { navItems, ctaItem, workOsItem } from "./navbar/navConfig";
import DesktopNav from "./navbar/DesktopNav";
import MobileNav from "./navbar/MobileNav";
import UserMenu from "./navbar/UserMenu";
import HashLink from "@/components/ui/HashLink";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeHash, setActiveHash] = useState(() => window.location.hash);
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Plain in-page anchor clicks (already on "/") change window.location.hash
  // natively without going through react-router, so useLocation()'s hash
  // doesn't update for that case — track the real hash directly too.
  useEffect(() => {
    setActiveHash(window.location.hash);
  }, [pathname, hash]);

  useEffect(() => {
    const onHashChange = () => setActiveHash(window.location.hash);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <MotionConfig reducedMotion="user">
      <header
        className={`sticky top-0 left-0 right-0 z-50 transition-all duration-300 ease-out ${
          scrolled
            ? "bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-[0_1px_0_0_rgba(15,23,42,0.05)]"
            : "bg-white border-b border-transparent"
        }`}
      >
        <div
          className={`mx-auto max-w-[1500px] 2xl:max-w-[1800px] min-[1920px]:max-w-[2200px] px-4 sm:px-6 lg:px-8 flex items-center justify-between transition-[height] duration-300 ease-out ${
            scrolled ? "h-16 lg:h-18" : "h-19 lg:h-21"
          }`}
        >
          <HashLink href="/" className="flex items-center group shrink-0">
            <img
              src="/assets/Logo.webp"
              alt="BigWigs Technologies Logo"
              width={296}
              height={74}
              className={`w-auto object-contain transition-all duration-300 ease-out group-hover:scale-[1.02] ${
                scrolled ? "h-12 md:h-13 lg:h-15" : "h-14 md:h-15 lg:h-18"
              }`}
            />
          </HashLink>

          <DesktopNav items={navItems} pathname={pathname} activeHash={activeHash} />

          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <a
              href={workOsItem.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={workOsItem.name}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-indigo-100 bg-gradient-to-r from-blue-50 to-violet-100 px-3 xl:px-5 py-2.5 text-sm min-[1920px]:text-base font-semibold text-slate-900 whitespace-nowrap shadow-sm transition-all duration-300 hover:border-indigo-300 hover:shadow-md"
            >
              <Users size={16} />
              <span className="hidden xl:inline">{workOsItem.name}</span>
              <ArrowUpRight size={14} className="hidden xl:block" />
            </a>
            <HashLink
              href={ctaItem.href}
              className="inline-flex items-center justify-center gap-2 border hover:border-slate-200 text-slate-700 px-5 py-2.5 rounded-md text-sm min-[1920px]:text-base font-semibold transition-all duration-300 hover:border-slate-900 bg-slate-900 text-white"
            >
              <Phone size={16} />
              Contact us
            </HashLink>
          </div>

          <button
            className="lg:hidden flex h-11 w-11 items-center justify-center rounded-full text-slate-600 hover:text-slate-950 hover:bg-slate-100 transition-colors duration-200 focus:outline-none"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-panel"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        <MobileNav
          id="mobile-nav-panel"
          items={navItems}
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />
      </header>
    </MotionConfig>
  );
}
