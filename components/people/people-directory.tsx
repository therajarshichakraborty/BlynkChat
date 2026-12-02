"use client";

import type { Route } from "next";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { ContactIcon } from "@/components/icons/contact-icon";
import { MessageCircleIcon } from "@/components/icons/message-circle-icon";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { SearchInput } from "@/components/ui/search-input";
import { useToast } from "@/components/ui/toast";
import { startDirectChat } from "@/lib/actions/chats";
import { knownPresence, useRealtime } from "@/lib/realtime-client";
import { cn } from "@/lib/utils/cn";
import type { PersonView } from "@/types/conversation";

type PeopleDirectoryProps = {
  people: PersonView[];
  query: string;
};

function countLabel(count: number, query: string) {
  const noun = count === 1 ? "person" : "people";
  return query ? `${count} ${noun} match “${query}”` : `${count} ${noun}`;
}

export function PeopleDirectory({ people, query }: PeopleDirectoryProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { show } = useToast();
  const [value, setValue] = useState(query);
  const [searching, startSearch] = useTransition();
  const [opening, startOpening] = useTransition();
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [, setPresenceVersion] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  useRealtime((event) => {
    if (event.type === "presence") setPresenceVersion((version) => version + 1);
  });

  function handleSearch(next: string) {
    setValue(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const trimmed = next.trim();
      const target = trimmed
        ? `${pathname}?q=${encodeURIComponent(trimmed)}`
        : pathname;
      startSearch(() => {
        router.replace(target as Route, { scroll: false });
      });
    }, 250);
  }

  function open(person: PersonView) {
    setOpeningId(person.id);
    startOpening(async () => {
      const result = await startDirectChat({ userId: person.id });
      if (result.ok) router.push(`/chats/${result.data.id}` as Route);
      else {
        setOpeningId(null);
        show(result.error.message);
      }
    });
  }

  return (
    <main id="main" className="min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-6 md:px-8 md:py-10">
        <header className="flex flex-col gap-1">
          <h1 className="text-3xl font-semibold">People</h1>
          <p className="text-base text-muted">
            {countLabel(people.length, query)}
          </p>
        </header>
        <SearchInput
          label="Search people"
          placeholder="Search by name or username"
          value={value}
          onChange={(event) => handleSearch(event.target.value)}
        />
        {people.length === 0 ? (
          <EmptyState
            icon={<ContactIcon size={24} />}
            title={query ? "No one found" : "No one here yet"}
            description={
              query
                ? `Nobody matches “${query}”.`
                : "When other people sign up, they will show up here."
            }
            className="py-12"
          />
        ) : (
          <ul
            className={cn(
              "flex flex-col gap-0.5 transition-opacity duration-150",
              searching && "opacity-60",
            )}
            aria-busy={searching || opening}
          >
            {people.map((person) => {
              const busy = opening && openingId === person.id;
              return (
                <li key={person.id}>
                  <button
                    type="button"
                    disabled={opening}
                    onClick={() => open(person)}
                    aria-label={`Message ${person.name}`}
                    className="group flex w-full items-center gap-3 rounded-lg border border-transparent px-3 py-2.5 text-left transition-colors duration-150 hover:bg-raised/70 disabled:cursor-wait"
                  >
                    <Avatar
                      initials={person.initials}
                      tone={person.tone}
                      image={person.image}
                      size="lg"
                      online={knownPresence(person.id)?.online ?? false}
                    />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate text-md font-medium">
                        {person.name}
                      </span>
                      <span className="truncate text-base text-muted">
                        @{person.username}
                        {person.bio ? ` · ${person.bio}` : ""}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "inline-grid size-9 shrink-0 place-items-center rounded-full text-muted transition-colors duration-150 group-hover:bg-accent-soft group-hover:text-accent-text",
                        busy && "animate-pulse bg-accent-soft text-accent-text",
                      )}
                    >
                      <MessageCircleIcon size={18} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </main>
  );
}
