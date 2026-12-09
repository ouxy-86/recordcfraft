import {
  AudioLines,
  FileAudio,
  ListChecks,
  Sparkles,
} from "lucide-react";
import { Reveal, ScrollGrowLine } from "@/components/landing/motion";

const STEPS = [
  {
    n: "01",
    icon: FileAudio,
    title: "Upload audio",
    text: "Drop a recording from any meeting tool. MP3, WAV, M4A, WEBM or OGG, up to 50 MB.",
    meta: "One file, one note",
  },
  {
    n: "02",
    icon: AudioLines,
    title: "Transcribe speech",
    text: "Voices are separated and every line is timed. The transcript appears as it is written.",
    meta: "Speakers and timestamps",
  },
  {
    n: "03",
    icon: Sparkles,
    title: "Analyze meeting",
    text: "The transcript is read for context, decisions and commitments, then checked against a strict schema.",
    meta: "Summary, map and tasks",
  },
  {
    n: "04",
    icon: ListChecks,
    title: "Generate workspace",
    text: "The note opens with all four artefacts in place, ready to read, search and check off.",
    meta: "Nothing left to write",
  },
];

export function Workflow() {
  return (
    <section id="workflow" className="scroll-mt-24 border-t border-border py-24 sm:py-32">
      <div className="wrap grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Reveal>
            <p className="eyebrow">How it works</p>
            <h2 className="display-2 mt-4 max-w-[380px] text-balance text-ink">
              From a file to a finished workspace.
            </h2>
            <p className="mt-5 max-w-[340px] text-[14px] leading-[1.7] text-muted-foreground">
              The pipeline runs in stages and the note tells you where it is. If a stage
              fails, the reason is shown and the run can start again.
            </p>
            <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-[12px] text-muted-foreground">
              <span className="relative flex size-1.5">
                <span className="pulse-dot absolute inline-flex size-1.5 rounded-full bg-accent" />
              </span>
              Status follows the backend, not a timer
            </div>
          </Reveal>
        </div>

        <ol className="relative">
          <span aria-hidden className="absolute left-[15px] top-2 bottom-2 w-px bg-border" />
          <ScrollGrowLine className="absolute left-[15px] top-2 bottom-2 z-[1] w-px bg-accent" />
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.06}>
              <li className="relative flex gap-5 pb-12 last:pb-0">
                <span className="relative z-10 grid size-8 shrink-0 place-items-center rounded-full border border-border bg-surface text-accent">
                  <s.icon className="size-3.5" strokeWidth={1.7} aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-3">
                    <span className="tabular text-[11px] text-muted-foreground">{s.n}</span>
                    <h3 className="text-[18px] font-medium tracking-[-0.015em] text-ink">
                      {s.title}
                    </h3>
                  </div>
                  <p className="mt-2 max-w-[430px] text-[14px] leading-[1.7] text-muted-foreground">
                    {s.text}
                  </p>
                  <p className="mt-2 text-[11px] uppercase tracking-[0.08em] text-accent/90">
                    {s.meta}
                  </p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
