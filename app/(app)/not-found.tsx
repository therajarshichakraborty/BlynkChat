import { ButtonLink } from "@/components/ui/button-link";
import { RiverScene } from "@/components/ui/river-scene";

export default function AppNotFound() {
  return (
    <main id="main" className="flex flex-1 overflow-y-auto">
      <RiverScene
        numeral="৪০৪"
        bangla="এই ঘাটে কেউ নেই"
        title="Nothing at this ghat"
        description="This chat, story or room doesn't exist, or you no longer have access to it."
      >
        <ButtonLink href="/chats">Back to chats</ButtonLink>
      </RiverScene>
    </main>
  );
}
