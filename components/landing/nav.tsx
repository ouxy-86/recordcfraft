"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { AudioLines, ChevronDown, Menu, X } from "lucide-react";

const LINKS = [
  { label: "Product", href: "#product" },
  { label: "Features", href: "#features" },
  { label: "How it Works", href: "#workflow" },
  { label: "Resources", href: "#resources" },
];

export function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] duration-300 ${
        scrolled
          ? "border-b border-border bg-background/85 shadow-[0_1px_0_rgba(221,217,201,0.7)] backdrop-blur-xl"
          : "bg-transparent"
      }`}
    >
      <div className="wrap flex h-16 items-center gap-6">
        <Link href="/" className="flex items-center gap-2 text-[16px] font-semibold tracking-[-0.03em]">
          <span className="grid size-7 place-items-center rounded-[7px] bg-primary text-primary-foreground">
            <AudioLines className="size-3.5" aria-hidden />
          </span>
          recordcfraft
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <a
              key={l.label}
              href={l.href}
              className="flex items-center gap-1 rounded-md px-2.5 py-2 text-[14px] text-foreground/80 transition-colors hover:bg-foreground/5 hover:text-foreground"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/login"
            className="hidden rounded-full px-3 py-2 text-[14px] text-foreground/80 transition-colors hover:text-foreground sm:block"
          >
            Sign in
          </Link>
          <Link
            href="/login"
            className="inline-flex h-9 items-center rounded-full bg-primary px-4 text-[13px] font-medium text-primary-foreground transition-[transform,box-shadow] duration-200 hover:-translate-y-px hover:shadow-[0_12px_24px_-14px_var(--primary)]"
          >
            Get Started
          </Link>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="grid size-9 place-items-center rounded-lg text-foreground md:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <motion.span
        aria-hidden
        style={{ scaleX: reduced ? 1 : progress }}
        className="absolute inset-x-0 bottom-0 block h-[2px] origin-left bg-accent opacity-80"
      />

      <div
        className={`overflow-hidden border-b border-border bg-background transition-[max-height,opacity] duration-300 md:hidden ${
          open ? "max-h-80 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <nav aria-label="Mobile" className="wrap flex flex-col py-2">
          {LINKS.map((l) => (
            <a
              key={l.label}
              href={l.href}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between border-b border-border/70 py-3 text-[15px] last:border-0"
            >
              {l.label}
              <ChevronDown className="size-4 -rotate-90 text-muted-foreground" />
            </a>
          ))}
          <Link href="/login" onClick={() => setOpen(false)} className="py-3 text-[15px]">
            Sign in
          </Link>
        </nav>
      </div>
    </header>
  );
}
