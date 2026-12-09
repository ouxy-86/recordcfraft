"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUp } from "lucide-react";

export function BackToTop() {
  const [show, setShow] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.button
      type="button"
      onClick={() =>
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })
      }
      aria-label="Kembali ke atas"
      aria-hidden={!show}
      tabIndex={show ? 0 : -1}
      initial={false}
      animate={{ opacity: show ? 1 : 0, y: show ? 0 : 12 }}
      style={{ pointerEvents: show ? "auto" : "none" }}
      transition={{ duration: 0.2 }}
      className="fixed bottom-6 right-5 z-30 grid size-10 place-items-center rounded-full border border-border bg-surface text-ink shadow-soft transition-colors hover:border-ink/30 sm:right-8"
    >
      <ArrowUp className="size-4" aria-hidden />
    </motion.button>
  );
}
