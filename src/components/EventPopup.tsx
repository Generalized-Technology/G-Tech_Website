import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { X, ArrowRight } from "lucide-react";

const POPUP_IMAGE = "/ares26.png";
const POPUP_TITLE = "ARES'26 Registration";
const CTA_LABEL = "Register Now";
const CTA_PATH = "/events/ares26/registrationform/";
const POPUP_DELAY_MS = 450;

// Fixed date window (YYYY-MM-DD, inclusive). Set both to the same date for a single day.
const POPUP_START_DATE = "2026-12-14";
const POPUP_END_DATE = "2026-12-24";

function isWithinPopupDates(now = new Date()): boolean {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const today = `${year}-${month}-${day}`;

  return today >= POPUP_START_DATE && today <= POPUP_END_DATE;
}

export function EventPopup() {
  const isActive = isWithinPopupDates();
  const [isOpen, setIsOpen] = useState(false);

  // Open after a brief delay so the entrance popup animation plays visibly
  useEffect(() => {
    if (!isActive) return;

    const timer = window.setTimeout(() => {
      setIsOpen(true);
    }, POPUP_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [isActive]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  if (!isActive) {
    return null;
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={POPUP_TITLE}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.78, y: 28 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.86, y: 18 }}
            transition={{
              type: "spring",
              stiffness: 320,
              damping: 22,
              mass: 0.9,
            }}
            onClick={(e) => e.stopPropagation()}
            className="relative glass-dark border border-white/15 text-white w-full max-w-md sm:max-w-lg p-3 sm:p-4 rounded-3xl shadow-[0_0_70px_rgba(168,85,247,0.4)] overflow-hidden"
          >
            {/* Ambient Glow */}
            <div className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 bg-neon-purple/25 blur-[100px] rounded-full" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 bg-neon-blue/20 blur-[100px] rounded-full" />

            <div className="relative flex flex-col gap-3 sm:gap-4">
              {/* Close Button */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => setIsOpen(false)}
                aria-label="Close popup"
                className="absolute top-3 right-3 z-20 p-2 rounded-full bg-black/70 hover:bg-black border border-white/20 text-white/80 hover:text-white transition-colors backdrop-blur-md"
              >
                <X className="w-5 h-5" />
              </motion.button>

              {/* Event Poster Image */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.08, duration: 0.3 }}
                className="w-full rounded-2xl overflow-hidden bg-black/40 border border-white/10"
              >
                <img
                  src={POPUP_IMAGE}
                  alt={POPUP_TITLE}
                  className="w-full max-h-[65vh] object-contain mx-auto block"
                />
              </motion.div>

              {/* CTA Button */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.16, duration: 0.25 }}
              >
                <Link
                  to={CTA_PATH}
                  onClick={() => setIsOpen(false)}
                  className="btn-primary w-full py-3.5 sm:py-4 px-6 rounded-2xl font-bold uppercase tracking-widest flex items-center justify-center gap-2 text-sm sm:text-base group no-underline"
                >
                  {CTA_LABEL}
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
