"use client";

import { useBlockToggle } from "@/components/block/use-block-toggle";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { PersonView } from "@/types/conversation";

type BlockedListProps = {
  people: PersonView[];
};

function BlockedRow({ person }: { person: PersonView }) {
  const { pending, setBlocked } = useBlockToggle(person);
  return (
    <li className="flex items-center gap-3 py-3">
      <Avatar
        initials={person.initials}
        tone={person.tone}
        image={person.image}
        size="md"
      />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-base font-medium">{person.name}</span>
        <span className="truncate text-xs text-muted">@{person.username}</span>
      </span>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setBlocked(false)}
        disabled={pending}
        aria-busy={pending}
      >
        {pending ? <Spinner /> : null}
        Unblock
      </Button>
    </li>
  );
}

export function BlockedList({ people }: BlockedListProps) {
  if (people.length === 0)
    return (
      <p className="py-3 text-sm text-muted">
        You haven&apos;t blocked anyone. Block people from their contact info in
        a chat.
      </p>
    );
  return (
    <ul className="flex flex-col divide-y divide-line">
      {people.map((person) => (
        <BlockedRow key={person.id} person={person} />
      ))}
    </ul>
  );
}
