import type { Metadata, Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRightIcon } from "@/components/icons/arrow-right-icon";
import { ChevronLeftIcon } from "@/components/icons/chevron-left-icon";
import { Eyebrow } from "@/components/landing/eyebrow";
import { ButtonLink } from "@/components/ui/button-link";
import { findRoadmapFeature, roadmap } from "@/lib/roadmap";

type FeaturePageProps = {
  params: Promise<{ feature: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return roadmap.map((feature) => ({ feature: feature.slug }));
}

export async function generateMetadata({
  params,
}: FeaturePageProps): Promise<Metadata> {
  const feature = findRoadmapFeature((await params).feature);
  if (!feature) return {};
  return {
    title: `${feature.title} · Coming soon`,
    description: feature.summary,
  };
}

export default async function FeaturePage({ params }: FeaturePageProps) {
  const feature = findRoadmapFeature((await params).feature);
  if (!feature) notFound();
  const others = roadmap.filter((item) => item.slug !== feature.slug);

  return (
    <main id="main" className="flex-1">
      <section
        aria-labelledby="feature-title"
        className="mx-auto max-w-page px-4 pt-14 pb-20 md:px-8 md:pt-20"
      >
        <Link
          href="/"
          className="group/back inline-flex items-center gap-1.5 text-sm text-muted transition-colors duration-200 hover:text-fg"
        >
          <ChevronLeftIcon
            size={16}
            className="transition-transform duration-300 ease-smooth group-hover/back:-translate-x-0.5"
          />
          Back to home
        </Link>
        <div className="mt-10 max-w-3xl">
          <Eyebrow pulse>Coming soon</Eyebrow>
          <h1
            id="feature-title"
            className="mt-5 animate-rise text-4xl font-semibold md:text-6xl md:tracking-[-1.6px]"
          >
            {feature.title}
            <span className="block text-muted">Coming to BlynkChat.</span>
          </h1>
          <p className="mt-6 max-w-2xl animate-rise text-md text-muted [animation-delay:80ms] md:text-lg">
            {feature.summary}
          </p>
          <div className="mt-9 flex animate-rise flex-wrap gap-3 [animation-delay:160ms]">
            <ButtonLink href="/signup" size="lg" className="group/cta px-7">
              Start chatting today
              <ArrowRightIcon
                size={18}
                className="transition-transform duration-300 ease-smooth group-hover/cta:translate-x-0.5"
              />
            </ButtonLink>
            <ButtonLink href="/#features" variant="outline" size="lg">
              What works now
            </ButtonLink>
          </div>
        </div>
        <ol className="mt-16 grid border-t border-line md:grid-cols-3">
          {feature.details.map((detail, index) => (
            <li
              key={detail}
              className="animate-rise border-b border-line py-6 md:border-b-0 md:py-8 md:pr-8 md:not-first:border-l md:not-first:pl-8"
              style={{ animationDelay: `${240 + index * 80}ms` }}
            >
              <span className="font-mono text-xs text-faint">
                {String(index + 1).padStart(2, "0")}
              </span>
              <p className="mt-3 text-md font-medium">{detail}</p>
            </li>
          ))}
        </ol>
      </section>
      <section
        aria-labelledby="roadmap-title"
        className="mx-auto max-w-page px-4 pb-24 md:px-8"
      >
        <h2
          id="roadmap-title"
          className="text-sm font-medium tracking-wide text-faint uppercase"
        >
          Also on the roadmap
        </h2>
        <ul className="mt-4 grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">
          {others.map((item) => (
            <li key={item.slug} className="border-b border-line">
              <Link
                href={`/${item.slug}` as Route}
                className="group/item flex items-center justify-between gap-4 py-4 pr-2 transition-colors duration-200 hover:text-fg sm:pr-6"
              >
                <span className="flex flex-col">
                  <span className="text-md font-medium">{item.title}</span>
                  <span className="text-sm text-muted">{item.short}</span>
                </span>
                <ArrowRightIcon
                  size={16}
                  className="shrink-0 -translate-x-1 text-faint opacity-0 transition-[opacity,translate,color] duration-300 ease-smooth group-hover/item:translate-x-0 group-hover/item:text-fg group-hover/item:opacity-100"
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
