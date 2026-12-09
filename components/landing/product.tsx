import { FileText, ListChecks, Network, Users } from "lucide-react";
import { Reveal } from "@/components/landing/motion";

const ARTEFACTS = [
  {
    n: "01",
    icon: Users,
    title: "Transcript",
    text: "Every speaker separated, every line timed to the recording.",
  },
  {
    n: "02",
    icon: FileText,
    title: "Executive summary",
    text: "An overview, the points that mattered and what was decided.",
  },
  {
    n: "03",
    icon: Network,
    title: "Mind map",
    text: "The conversation as a hierarchy you can open and follow.",
  },
  {
    n: "04",
    icon: ListChecks,
    title: "Action items",
    text: "Tasks with owners and dates, ready to be checked off.",
  },
];

export function Product() {
  return (
    <section id="product" className="scroll-mt-24 py-24 sm:py-32">
      <div className="wrap grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <Reveal>
          <p className="eyebrow">The product</p>
          <h2 className="display-2 mt-5 text-balance text-ink">
            The meeting ends.
            <br />
            The <span className="gold">work</span> begins.
          </h2>
          <p className="mt-6 max-w-[420px] text-[15px] leading-[1.7] text-muted-foreground">
            One upload produces four artefacts. No note taking, no re-listening, no
            scattered follow-ups — the same workspace holds the transcript, the summary,
            the map of the discussion and the tasks that came out of it.
          </p>
          <p className="mt-4 max-w-[420px] text-[15px] leading-[1.7] text-muted-foreground">
            Everything stays in one place, and every artefact points back to the moment it
            came from.
          </p>
        </Reveal>

        <Reveal delay={0.08}>
          <ul>
            {ARTEFACTS.map(({ n, icon: Icon, title, text }) => (
              <li key={n} className="group">
                <div className="flex items-start gap-4 border-t border-border py-6 transition-colors last:border-b sm:gap-6">
                  <span className="tabular mt-1 text-[11px] text-muted-foreground">{n}</span>
                  <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-surface text-accent transition-colors group-hover:border-accent/40">
                    <Icon className="size-4" strokeWidth={1.6} aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[17px] font-medium tracking-[-0.01em] text-ink">
                      {title}
                    </h3>
                    <p className="mt-1 max-w-[380px] text-[14px] leading-[1.6] text-muted-foreground">
                      {text}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
