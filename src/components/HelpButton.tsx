import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HelpCircle, X } from "lucide-react";
import { useCookieConsentVisible } from "@/hooks/useCookieConsentVisible";

const HELP_URL = "/help.html";

export default function HelpButton() {
  const cookieBannerVisible = useCookieConsentVisible();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Close help"
              onClick={() => setIsOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[10001] cursor-default bg-slate-950/20"
            />
            <motion.section
              role="dialog"
              aria-modal="true"
              aria-label="Bigwigs help assistant"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-0 z-[10002] flex h-[100dvh] w-full flex-col overflow-hidden bg-white sm:inset-auto sm:right-6 sm:bottom-20 sm:h-[650px] sm:w-[420px] sm:rounded-2xl sm:border sm:border-blue-100 sm:shadow-[0_28px_70px_-18px_rgba(15,23,42,0.35)]"
            >
              <div className="flex h-12 shrink-0 items-center justify-between border-b border-blue-100 bg-white px-4">
                <span className="text-sm font-bold text-slate-800">Bigwigs Help</span>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close help"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue-300"
                >
                  <X size={19} strokeWidth={2.25} />
                </button>
              </div>
              <iframe
                src={HELP_URL}
                title="Bigwigs help assistant"
                className="min-h-0 w-full flex-1 border-0 bg-white"
              />
            </motion.section>
          </>
        )}
      </AnimatePresence>

      {!isOpen && (
        <motion.button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open help"
          aria-expanded={isOpen}
          initial={{ opacity: 0, y: 40, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          whileHover={{ scale: 1.06, transition: { duration: 0.15 } }}
          whileTap={{ scale: 0.95, transition: { duration: 0.1 } }}
          style={{
            bottom: cookieBannerVisible
              ? "max(6rem, calc(env(safe-area-inset-bottom) + 5rem))"
              : "max(1.25rem, env(safe-area-inset-bottom))",
          }}
          className="fixed right-4 z-[10000] flex h-11 items-center gap-2 rounded-full bg-brand-blue-500 px-4 text-sm font-medium text-white shadow-[0_12px_30px_-8px_rgba(37,99,235,0.6)] transition-colors duration-300 hover:bg-brand-blue-600 hover:shadow-[0_16px_40px_-8px_rgba(37,99,235,0.75)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue-300 focus-visible:ring-offset-2 sm:right-6"
        >
          <HelpCircle size={18} strokeWidth={2.25} />
          <span>Help</span>
        </motion.button>
      )}
    </>
  );
}