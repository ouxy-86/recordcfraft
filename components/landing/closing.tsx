"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight, AudioLines, Lock, PlayCircle } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Reveal, WordsRise } from "@/components/landing/motion";

const RESOURCES = [
  {
    title: "Getting started",
    tag: "Guide",
    text: "Upload a first recording and read the workspace it produces.",
    icon: PlayCircle,
  },
  {
    title: "Recording formats",
    tag: "Reference",
    text: "Which files are accepted, how large they can be and what happens with silence.",
    icon: AudioLines,
  },
  {
    title: "Security and privacy",
    tag: "Reference",
    text: "Private audio storage, signed links and data isolation between accounts.",
    icon: Lock,
  },
];

export function Resources() {
  return (
    <section id="resources" className="scroll-mt-24 border-t border-border py-24">
      <div className="wrap">
        <Reveal>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Resources</p>
              <h2 className="display-2 mt-4 max-w-[520px] text-balance text-ink">
                Everything you need before the first upload.
              </h2>
            </div>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {RESOURCES.map((r, i) => (
            <Reveal key={r.title} delay={i * 0.07}>
              <article className="group h-full rounded-xl border border-border bg-surface p-5 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-ink/20">
                <span className="grid size-9 place-items-center rounded-lg bg-accent-soft text-accent">
                  <r.icon className="size-4" strokeWidth={1.7} aria-hidden />
                </span>
                <h3 className="mt-4 text-[16px] font-medium text-ink">{r.title}</h3>
                <p className="mt-1.5 text-[13px] leading-[1.65] text-muted-foreground">
                  {r.text}
                </p>
                <p className="mt-5 flex items-center justify-between text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                  {r.tag}
                  <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CallToAction() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 98%", "start 45%"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [44, 10]);

  return (
    <section className="wrap pb-24">
      <motion.div
        ref={ref}
        initial={reduced ? undefined : { opacity: 0, y: 24 }}
        whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.35 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        style={reduced ? undefined : { scale, borderRadius: radius }}
        className="on-deep relative origin-bottom overflow-hidden bg-deep px-6 py-16 text-center text-deep-ink sm:px-12 sm:py-20"
      >
        <span
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(137,132,71,0.35),transparent_72%)]"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-24 right-0 size-[320px] rounded-full bg-[radial-gradient(closest-side,rgba(201,211,184,0.16),transparent_70%)]"
        />
        <div className="relative">
          <p className="text-[11px] uppercase tracking-[0.1em] text-deep-muted">
            Start with one recording
          </p>
          <h2 className="display-2 mx-auto mt-5 max-w-[560px] text-balance text-deep-ink">
            <WordsRise text="Bring every meeting into focus." goldWords={["focus"]} />
          </h2>
          <p className="mx-auto mt-5 max-w-[420px] text-[14.5px] leading-[1.7] text-deep-muted">
            Sign in with your email. Upload a recording and see the transcript, the
            summary, the map and the tasks for yourself.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
            <Link
              href="/login"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-background px-6 text-[14px] font-medium text-ink transition-transform duration-200 hover:-translate-y-px"
            >
              Get Started
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex h-11 items-center rounded-full border border-white/15 px-6 text-[14px] text-deep-ink transition-colors hover:bg-white/5"
            >
              Open the workspace
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

const FOOTER_COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Overview", href: "#product" },
      { label: "Features", href: "#features" },
      { label: "How it works", href: "#workflow" },
    ],
  },
  {
    title: "Workspace",
    links: [
      { label: "Sign in", href: "/login" },
      { label: "Dashboard", href: "/dashboard" },
      { label: "New note", href: "/dashboard" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Getting started", href: "#resources" },
      { label: "Recording formats", href: "#resources" },
      { label: "Security", href: "#resources" },
    ],
  },
];

export function Footer() {
  const reduced = useReducedMotion();
  const wordRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: wordProgress } = useScroll({
    target: wordRef,
    offset: ["start end", "end end"],
  });
  const wordY = useTransform(wordProgress, [0, 1], ["105%", "0%"]);

  return (
    <footer className="border-t border-border pt-16">
      <div className="wrap">
        <div className="grid gap-10 pb-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Link href="/" className="flex items-center gap-2 text-[16px] font-semibold tracking-[-0.03em]">
              <span className="grid size-7 place-items-center rounded-[7px] bg-primary text-primary-foreground">
                <AudioLines className="size-3.5" aria-hidden />
              </span>
              recordcfraft
            </Link>
            <p className="mt-4 max-w-[260px] text-[13px] leading-[1.7] text-muted-foreground">
              An AI notetaker for teams who would rather finish the meeting than write it
              up.
            </p>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                {col.title}
              </p>
              <ul className="mt-3 space-y-2">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-[13.5px] text-foreground/80 transition-colors hover:text-ink"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3 border-t border-border py-6 text-[11.5px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} recordcfraft</span>
          <span>Built with Next.js, Supabase and React Flow.</span>
        </div>
      </div>

      <div ref={wordRef} aria-hidden className="overflow-hidden px-4 pb-6">
        <motion.p
          style={reduced ? undefined : { y: wordY }}
          className="select-none text-center text-[clamp(56px,15vw,200px)] font-medium leading-[0.8] tracking-[-0.05em] text-ink/10"
        >
          recordcfraft
        </motion.p>
      </div>
    </footer>
  );
}
