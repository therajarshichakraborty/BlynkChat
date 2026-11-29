import { useState } from "react";
import { SearchInput } from "@/components/ui/search-input";
import type { PersonView } from "@/types/conversation";
import { MemberChip } from "./member-chip";
import { PersonOption } from "./person-option";

type GroupMembersStepProps = {
  people: PersonView[];
  selected: string[];
  error?: string;
  onToggle: (id: string) => void;
};

export function matchesPerson(person: PersonView, query: string) {
  const needle = query.trim().toLowerCase();
  return (
    !needle ||
    person.name.toLowerCase().includes(needle) ||
    person.username.includes(needle)
  );
}

export function GroupMembersStep({
  people,
  selected,
  error,
  onToggle,
}: GroupMembersStepProps) {
  const [query, setQuery] = useState("");
  const visible = people.filter((person) => matchesPerson(person, query));
  const chosen = selected
    .map((id) => people.find((person) => person.id === id))
    .filter((person): person is PersonView => Boolean(person));

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-col gap-4 px-6 pb-3">
        <SearchInput
          label="Search people"
          placeholder="Search by name or username"
          value={query}
          autoFocus
          onChange={(event) => setQuery(event.target.value)}
        />
        {chosen.length > 0 ? (
          <ul
            aria-label="Selected members"
            className="-mx-6 flex gap-2 overflow-x-auto px-6 py-1"
          >
            {chosen.map((person) => (
              <MemberChip
                key={person.id}
                user={person}
                onRemove={() => onToggle(person.id)}
              />
            ))}
          </ul>
        ) : null}
        {error ? (
          <p className="text-xs text-danger-text" aria-live="polite">
            {error}
          </p>
        ) : null}
      </div>
      <div className="min-h-0 flex-[1_1_22rem] overflow-y-auto border-t border-line px-3 py-2">
        <p className="px-3 pt-2 pb-1 text-2xs font-medium tracking-wide text-faint uppercase">
          {query.trim() ? "Results" : "People on BlynkChat"}
        </p>
        <ul aria-label="People" className="flex flex-col">
          {visible.map((person) => (
            <PersonOption
              key={person.id}
              person={person}
              note={person.title || undefined}
              selected={selected.includes(person.id)}
              onToggle={() => onToggle(person.id)}
            />
          ))}
        </ul>
        {visible.length === 0 ? (
          <p className="px-3 py-10 text-center text-sm text-muted">
            {people.length === 0
              ? "No one else has an account yet."
              : `No one matches “${query.trim()}”.`}
          </p>
        ) : null}
      </div>
    </div>
  );
}
