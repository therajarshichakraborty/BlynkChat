import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button-link";
import { Logo } from "@/components/ui/logo";
import { RiverScene } from "@/components/ui/river-scene";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex h-16 w-full max-w-page items-center px-4 md:px-8">
        <Logo />
      </header>
      <main id="main" className="flex flex-1">
        <RiverScene
          numeral="৪০৪"
          bangla="এই পথ কোথাও যায় না"
          title="This page drifted downstream"
          description="The link is old, or the page never existed. Let's row you back to the ghat."
        >
          <ButtonLink href="/">Go home</ButtonLink>
          <ButtonLink href="/chats" variant="outline">
            Open chats
          </ButtonLink>
        </RiverScene>
      </main>
    </div>
  );
}
