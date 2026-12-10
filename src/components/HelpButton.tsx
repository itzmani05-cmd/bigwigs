import { motion } from "framer-motion";
import { HelpCircle } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useCookieConsentVisible } from "@/hooks/useCookieConsentVisible";

export default function HelpButton() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const cookieBannerVisible = useCookieConsentVisible();

  if (pathname === "/help") return null;

  return (
    <motion.button
      type="button"
      onClick={() => navigate("/help")}
      aria-label="Open help"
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
  );
}