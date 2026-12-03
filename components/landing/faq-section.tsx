import { PlusIcon } from "@/components/icons/plus-icon";
import { SectionHeading } from "./section-heading";

const questions = [
  {
    question: "Is BlynkChat free?",
    answer: "Yes. Direct messages, groups and stories are free, with no ads.",
  },
  {
    question: "Does it work on my phone, iPad and laptop at once?",
    answer:
      "Yes. Every open tab gets live updates, and reading a chat on one device clears it on the others.",
  },
  {
    question: "Can I hide when I was last online?",
    answer:
      "Yes. Choose who sees your last seen and profile photo, and turn read receipts off. Like WhatsApp, turning them off hides other people's too.",
  },
  {
    question: "Will I hear about new messages when the tab is closed?",
    answer:
      "Yes. Allow notifications once and new messages arrive as push notifications, even when BlynkChat is not open.",
  },
  {
    question: "What about voice and video calls?",
    answer:
      "They are on the roadmap. For now BlynkChat focuses on fast messages, groups and stories.",
  },
];

export function FaqSection() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="mx-auto grid max-w-page scroll-mt-20 gap-10 px-4 pb-20 md:px-8 md:pb-28 lg:grid-cols-[0.8fr_1.2fr]"
    >
      <SectionHeading
        id="faq-title"
        eyebrow="Questions"
        title="Good to know"
        description="The short answers. Anything else, ask us in the app."
      />
      <div className="reveal divide-y divide-line border-y border-line">
        {questions.map((item) => (
          <details key={item.question} className="group/faq">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-md font-medium transition-colors hover:text-fg/80 [&::-webkit-details-marker]:hidden">
              {item.question}
              <PlusIcon
                size={18}
                className="shrink-0 text-muted transition-transform duration-300 ease-spring group-open/faq:rotate-45"
              />
            </summary>
            <p className="-mt-1 max-w-xl pb-5 text-base text-muted">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
