import { SectionHeading } from "./section-heading";

const pipeline = [
  { label: "Your tab", detail: "One socket" },
  { label: "Service", detail: "Checks membership" },
  { label: "Postgres", detail: "Commit, then NOTIFY" },
  { label: "Gateway", detail: "LISTEN and fan out" },
  { label: "Their tabs", detail: "Applied in place" },
];

const specs = [
  {
    value: "1",
    label: "socket per tab",
    detail: "Messages, typing, presence and receipts share one connection.",
  },
  {
    value: "0",
    label: "events lost on reconnect",
    detail: "Each tab replays what it missed from its last event id.",
  },
  {
    value: "20/10s",
    label: "send limit per person",
    detail: "A per-person send limit keeps floods and spam out of groups.",
  },
  {
    value: "100%",
    label: "server-side checks",
    detail:
      "Every read and write is authorised in a service, never trusted from the client.",
  },
];

export function EngineeringSection() {
  return (
    <section
      id="engineering"
      aria-labelledby="engineering-title"
      className="mx-auto max-w-page scroll-mt-20 px-4 pb-20 md:px-8 md:pb-28"
    >
      <div className="reveal relative isolate overflow-hidden rounded-xl border border-line bg-[#16120f] p-6 text-[#f3ede4] md:p-12">
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(rgb(243_237_228/0.08)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]"
        />
        <SectionHeading
          id="engineering-title"
          eyebrow="Under the hood"
          title="Boring infrastructure, on purpose"
          description="PostgreSQL is the source of truth and the event bus. A message is saved, committed, then announced, so nobody ever sees something the database does not have."
          tone="dark"
        />
        <ol
          aria-label="How a message travels"
          className="mt-10 grid gap-4 sm:grid-cols-5"
        >
          {pipeline.map((step, index) => (
            <li
              key={step.label}
              className="relative flex flex-col gap-1 rounded-lg border border-[#f3ede4]/12 bg-[#f3ede4]/[0.04] p-4"
            >
              <span className="font-mono text-2xs text-[#f3ede4]/45">
                0{index + 1}
              </span>
              <span className="text-sm font-semibold">{step.label}</span>
              <span className="text-xs text-[#f3ede4]/60">{step.detail}</span>
              {index < pipeline.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 -right-4 z-10 hidden h-px w-4 overflow-hidden bg-[#f3ede4]/20 sm:block"
                >
                  <span className="pipe-flow block h-full w-1.5 bg-[#e0615a]" />
                </span>
              ) : null}
            </li>
          ))}
        </ol>
        <dl className="mt-10 grid gap-px overflow-hidden rounded-lg bg-[#f3ede4]/10 sm:grid-cols-2 lg:grid-cols-4">
          {specs.map((spec) => (
            <div
              key={spec.label}
              className="flex flex-col gap-1 bg-[#16120f] p-5"
            >
              <dt className="order-2 text-sm font-medium">{spec.label}</dt>
              <dd className="order-1 font-mono text-3xl font-semibold tracking-tight">
                {spec.value}
              </dd>
              <dd className="order-3 text-xs text-[#f3ede4]/60">
                {spec.detail}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
