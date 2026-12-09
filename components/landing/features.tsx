"use client";

import { useRef } from "react";
import {
  CalendarDays,
  Check,
  Minus,
  Plus,
  Search,
  Sparkles,
  User,
} from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Reveal } from "@/components/landing/motion";

function Panel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "start 40%"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [0.96, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [36, 16]);

  return (
    <motion.div
      ref={ref}
      style={reduced ? undefined : { scale, borderRadius: radius }}
      className={`relative min-w-0 overflow-hidden border border-border bg-surface p-5 shadow-[0_24px_60px_-46px_rgba(22,60,58,0.5)] sm:p-7 ${className ?? ""}`}
    >
      {children}
    </motion.div>
  );
}

function Speaker({ name }: { name: string }) {
  return (
    <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
      {name}
    </span>
  );
}

function TranscriptArt() {
  const rows = [
    {
      speaker: "Speaker A",
      time: "02:14",
      text: "We start with the release status. The weekly recording cuts out in the first ten minutes.",
      active: false,
    },
    {
      speaker: "Speaker B",
      time: "02:41",
      text: "Then the transcript we use for decision notes is incomplete. I will test on mobile tomorrow.",
      active: true,
    },
    {
      speaker: "Speaker C",
      time: "03:58",
      text: "I would rather move the release two weeks than ship onboarding that QA has not finished.",
      active: false,
    },
  ];

  return (
    <Panel>
      <div className="flex items-center gap-2 rounded-md border border-border px-2.5 py-2 text-[12px] text-muted-foreground">
        <Search className="size-3.5" aria-hidden />
        Search the transcript
        <span className="tabular ml-auto text-[11px]">12 results</span>
      </div>
      <ul className="mt-3 space-y-1">
        {rows.map((r) => (
          <li
            key={r.time}
            className={`rounded-lg border-l-2 px-3 py-2.5 ${
              r.active ? "border-accent bg-accent-soft/60" : "border-transparent"
            }`}
          >
            <div className="flex items-center gap-2">
              <Speaker name={r.speaker} />
              <span className="tabular text-[10.5px] text-muted-foreground">{r.time}</span>
            </div>
            <p className="mt-1 text-[13px] leading-[1.65] text-ink/90">{r.text}</p>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="size-1 rounded-full bg-accent" aria-hidden /> Click a timestamp to
        move the audio there
      </p>
    </Panel>
  );
}

function SummaryArt() {
  return (
    <Panel>
      <div className="rounded-xl border border-accent/25 bg-accent-soft/70 p-4">
        <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-accent">
          <Sparkles className="size-3" aria-hidden /> Executive overview
        </p>
        <p className="mt-2 text-[13px] leading-[1.7] text-ink">
          The team moves the Q4 release to December 20 so QA can finish testing the new
          onboarding flow. Priorities shift from new features to stability, and the tools
          budget is capped at 12 percent.
        </p>
      </div>

      <div className="mt-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Key discussion points
        </p>
        <ul className="mt-2 space-y-1.5">
          {[
            "Weekly recordings cut out in the first ten minutes.",
            "Two usability rounds finished with eight participants.",
            "Analytics licences rise 18 percent unless two dashboards move.",
          ].map((p) => (
            <li key={p} className="flex gap-2 text-[12.5px] leading-[1.6]">
              <span aria-hidden className="mt-[7px] size-1 shrink-0 rounded-full bg-accent" />
              {p}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5 rounded-lg border border-border p-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Decisions
        </p>
        <ul className="mt-1.5 space-y-1">
          {["Release moves to December 20.", "Design freeze on Friday."].map((d) => (
            <li key={d} className="flex items-center gap-2 text-[12.5px]">
              <Check className="size-3.5 text-success" strokeWidth={3} aria-hidden />
              {d}
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}

function Node({ label, tone = "default" }: { label: string; tone?: "root" | "default" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] ${
        tone === "root"
          ? "border-accent/35 bg-accent-soft font-semibold text-ink"
          : "border-border bg-surface text-foreground/90"
      }`}
    >
      {label}
      <span className="grid size-4 place-items-center rounded border border-border text-muted-foreground">
        <Minus className="size-2.5" aria-hidden />
      </span>
    </span>
  );
}

function MindMapArt() {
  return (
    <Panel className="bg-gradient-to-b from-surface to-sidebar/60">
      <div className="flex items-start justify-center overflow-x-auto py-4">
        <div className="flex items-center">
          <Node label="Q4 release" tone="root" />
          <div className="relative ml-6 flex flex-col gap-2.5">
            <span aria-hidden className="absolute -left-6 top-1/2 h-px w-6 bg-border" />
            <span aria-hidden className="absolute left-0 top-[18px] bottom-[18px] w-px bg-border" />
            {[
              { label: "Timeline", kids: ["December 20", "Design freeze"] },
              { label: "Budget", kids: ["12% cap", "Open source"] },
            ].map((b) => (
              <div key={b.label} className="relative flex items-center">
                <span aria-hidden className="absolute -left-6 top-1/2 h-px w-6 bg-border" />
                <Node label={b.label} />
                <div className="relative ml-6 flex flex-col gap-1.5">
                  <span aria-hidden className="absolute -left-6 top-1/2 h-px w-6 bg-border" />
                  <span aria-hidden className="absolute left-0 top-[14px] bottom-[14px] w-px bg-border" />
                  {b.kids.map((k) => (
                    <div key={k} className="relative flex items-center">
                      <span aria-hidden className="absolute -left-6 top-1/2 h-px w-6 bg-border" />
                      <Node label={k} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between border-t border-border pt-3 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Plus className="size-3" aria-hidden /> Open a branch
        </span>
        <span className="inline-flex items-center gap-1 rounded-md border border-border px-1.5 py-0.5">
          <Minus className="size-3" aria-hidden /> 100%
          <Plus className="size-3" aria-hidden />
        </span>
      </div>
    </Panel>
  );
}

function ActionsArt() {
  const rows = [
    { task: "Test recording quality on Android and iPhone", owner: "Budi", due: "Dec 11", done: true },
    { task: "Prepare the changelog for December 20", owner: "Sari", due: "Dec 18", done: false },
    { task: "Send the cost comparison to finance", owner: "Budi", due: null, done: false },
  ];
  const done = rows.filter((r) => r.done).length;

  return (
    <Panel>
      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span className="font-semibold uppercase tracking-[0.08em]">Action items</span>
        <span className="tabular">
          {done} of {rows.length} completed
        </span>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-border">
        <div className="h-full w-1/3 rounded-full bg-accent" />
      </div>
      <ul className="mt-3 space-y-1">
        {rows.map((r) => (
          <li
            key={r.task}
            className="flex items-start gap-2.5 rounded-lg border border-transparent px-2 py-2.5 transition-colors hover:border-border"
          >
            <span
              className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-[4px] border-[1.5px] ${
                r.done ? "border-primary bg-primary text-primary-foreground" : "border-border"
              }`}
            >
              {r.done && <Check className="size-2.5" strokeWidth={4} aria-hidden />}
            </span>
            <span className="min-w-0 flex-1">
              <span
                className={`block text-[12.5px] leading-[1.55] ${
                  r.done ? "text-muted-foreground line-through" : "text-ink"
                }`}
              >
                {r.task}
              </span>
              <span className="mt-1 flex flex-wrap gap-1.5">
                {r.owner && (
                  <span className="inline-flex items-center gap-1 rounded border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground">
                    <User className="size-2.5" aria-hidden /> {r.owner}
                  </span>
                )}
                {r.due && (
                  <span className="tabular inline-flex items-center gap-1 rounded border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground">
                    <CalendarDays className="size-2.5" aria-hidden /> {r.due}
                  </span>
                )}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

const FEATURES = [
  {
    n: "01",
    title: "Intelligent transcription",
    lead: "Speaker identification, timestamps and a transcript you can search.",
    body: "Each voice is labelled, each line is timed and every timestamp moves the audio to that moment. Search the whole conversation and jump straight to the answer.",
    points: ["Speaker separation", "Searchable transcript", "Click-to-seek timestamps"],
    art: <TranscriptArt />,
  },
  {
    n: "02",
    title: "Executive summary",
    lead: "The overview, the important points and the decisions — in one read.",
    body: "The summary keeps the context of the discussion, the points that carried it and the decisions the room agreed on. Decisions are only listed when the room actually made one.",
    points: ["Context in one paragraph", "Key discussion points", "Decisions, when there are any"],
    art: <SummaryArt />,
  },
  {
    n: "03",
    title: "Interactive mind map",
    lead: "See how the conversation was structured.",
    body: "Topics nest under the main subject so you can follow a thread without reading the whole transcript. Open a branch, close it again, zoom out to the whole picture.",
    points: ["Nested topics", "Open and close branches", "Pan and zoom"],
    art: <MindMapArt />,
  },
  {
    n: "04",
    title: "Action items",
    lead: "Tasks with owners and dates, ready to be checked off.",
    body: "Every task names who took it and when it is due, when the room said so. Ticking a task updates the count immediately and stays checked in the workspace.",
    points: ["Assignee and due date", "Progress at a glance", "Instant check-off"],
    art: <ActionsArt />,
  },
];

export function Features() {
  return (
    <section id="features" className="scroll-mt-24 py-8">
      <div className="wrap">
        <Reveal>
          <div className="flex flex-col gap-5 border-t border-border pt-10 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Features</p>
              <h2 className="display-2 mt-4 max-w-[620px] text-balance text-ink">
                Four artefacts, from one recording.
              </h2>
            </div>
            <p className="max-w-[300px] text-[14px] leading-[1.65] text-muted-foreground">
              Each one is generated from the same transcript, so they never disagree with
              each other.
            </p>
          </div>
        </Reveal>

        <div className="mt-4">
          {FEATURES.map((f, i) => (
            <Reveal key={f.n} delay={0.05}>
              <article className="grid items-center gap-8 border-t border-border py-14 lg:grid-cols-2 lg:gap-16 lg:py-20">
                <div className={`min-w-0 ${i % 2 === 1 ? "lg:order-2" : ""}`}>
                  <p className="tabular text-[11px] text-muted-foreground">{f.n}</p>
                  <h3 className="display-3 mt-3 text-ink">{f.title}</h3>
                  <p className="mt-3 max-w-[430px] text-[15px] leading-[1.7] text-ink/80">
                    {f.lead}
                  </p>
                  <p className="mt-3 max-w-[430px] text-[14px] leading-[1.7] text-muted-foreground">
                    {f.body}
                  </p>
                  <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-1.5">
                    {f.points.map((p) => (
                      <li key={p} className="flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
                        <Check className="size-3.5 text-accent" strokeWidth={3} aria-hidden />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className={`min-w-0 ${i % 2 === 1 ? "lg:order-1" : ""}`}>{f.art}</div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
