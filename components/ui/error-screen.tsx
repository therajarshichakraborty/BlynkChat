"use client";

import { Button } from "./button";
import { ButtonLink } from "./button-link";
import { RiverScene } from "./river-scene";

type ErrorScreenProps = {
  reset: () => void;
  homeHref: "/" | "/chats";
};

export function ErrorScreen({ reset, homeHref }: ErrorScreenProps) {
  return (
    <RiverScene
      numeral="৫০০"
      bangla="একটু জিরিয়ে নিন"
      title="Our boat ran into a sandbar"
      description="Something went wrong on our side. Your messages are safe. Take a breath and try again."
    >
      <Button onClick={reset}>Try again</Button>
      <ButtonLink href={homeHref} variant="outline">
        {homeHref === "/" ? "Go home" : "Back to chats"}
      </ButtonLink>
    </RiverScene>
  );
}
