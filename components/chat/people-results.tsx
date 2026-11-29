"use client";

import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Avatar } from "@/components/ui/avatar";
import { useToast } from "@/components/ui/toast";
import { startDirectChat } from "@/lib/actions/chats";
import { cn } from "@/lib/utils/cn";
import type { PersonView } from "@/types/conversation";

type PeopleResultsProps = {
  people: PersonView[];
};

export function PeopleResults({ people }: PeopleResultsProps) {
  const router = useRouter();
  const { show } = useToast();
  const [pending, startTransition] = useTransition();

  function open(person: PersonView) {
    startTransition(async () => {
      const result = await startDirectChat({ userId: person.id });
      if (result.ok) router.push(`/chats/${result.data.id}` as Route);
      else show(result.error.message);
    });
  }

  return (
    <section aria-labelledby="people-heading" className="mt-3">
      <h2
        id="people-heading"
        className="px-3 pt-1 pb-1.5 text-2xs font-semibold tracking-wider text-muted uppercase"
      >
        People
      </h2>
      <ul
        className={cn("flex flex-col gap-0.5", pending && "opacity-60")}
        aria-busy={pending}
      >
        {people.map((person) => (
          <li key={person.id}>
            <button
              type="button"
              disabled={pending}
              onClick={() => open(person)}
              className="flex w-full items-center gap-3 rounded-lg border border-transparent px-3 py-2.5 text-left transition-colors duration-150 hover:bg-raised/70"
            >
              <Avatar
                initials={person.initials}
                tone={person.tone}
                image={person.image}
                size="lg"
              />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-md font-medium">
                  {person.name}
                </span>
                <span className="truncate text-base text-muted">
                  @{person.username}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
