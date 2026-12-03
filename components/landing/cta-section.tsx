import { ArrowRightIcon } from "@/components/icons/arrow-right-icon";
import { ButtonLink } from "@/components/ui/button-link";
import { LogoMark } from "@/components/ui/logo";

export function CtaSection() {
  return (
    <section
      aria-labelledby="cta-title"
      className="mx-auto max-w-page px-4 pb-20 md:px-8 md:pb-28"
    >
      <div className="reveal relative isolate flex flex-col items-center overflow-hidden rounded-xl border border-line bg-card px-6 py-16 text-center shadow-xs md:py-20">
        <span
          aria-hidden="true"
          className="wallpaper-alpana absolute inset-0 -z-10 opacity-70 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
        />
        <LogoMark size="lg" />
        <h2
          id="cta-title"
          className="mt-6 text-3xl font-semibold text-balance md:text-5xl"
        >
          Say hello. Someone is waiting.
        </h2>
        <p className="mt-4 max-w-md text-md text-muted">
          Create an account in under a minute and bring your people with you.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink
            href="/signup"
            variant="dark"
            size="lg"
            className="group/cta px-7"
          >
            Start chatting free
            <ArrowRightIcon
              size={18}
              className="transition-transform duration-300 ease-smooth group-hover/cta:translate-x-0.5"
            />
          </ButtonLink>
          <ButtonLink
            href="/login"
            variant="outline"
            size="lg"
            className="px-7"
          >
            Log in
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
