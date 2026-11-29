"use client";

import { useEffect, useState, useTransition } from "react";
import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogFooter, DialogHeader } from "@/components/ui/dialog";
import { SearchInput } from "@/components/ui/search-input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { loadAccounts } from "@/lib/actions/chats";
import { addMembers } from "@/lib/actions/groups";
import type { PersonView } from "@/types/conversation";
import { matchesPerson } from "./group-members-step";
import { MemberChip } from "./member-chip";
import { PersonOption } from "./person-option";

type AddMembersDialogProps = {
  conversationId: string;
  existingIds: string[];
  onClose: () => void;
  onAdded: (count: number) => void;
};

function LoadingRows() {
  return (
    <ul aria-hidden="true" className="flex flex-col gap-1 px-3 py-2">
      {[0, 1, 2, 3, 4].map((row) => (
        <li key={row} className="flex items-center gap-3 px-3 py-2.5">
          <Skeleton className="size-11 rounded-full" />
          <span className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3 w-32 rounded-full" />
            <Skeleton className="h-2.5 w-20 rounded-full" />
          </span>
        </li>
      ))}
    </ul>
  );
}

export function AddMembersDialog({
  conversationId,
  existingIds,
  onClose,
  onAdded,
}: AddMembersDialogProps) {
  const [people, setPeople] = useState<PersonView[] | null>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let active = true;
    void loadAccounts().then((result) => {
      if (!active) return;
      if (result.ok) setPeople(result.data);
      else {
        setPeople([]);
        setError(result.error.message);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const candidates = (people ?? []).filter(
    (person) => !existingIds.includes(person.id),
  );
  const visible = candidates.filter((person) => matchesPerson(person, query));
  const chosen = selected
    .map((id) => candidates.find((person) => person.id === id))
    .filter((person): person is PersonView => Boolean(person));

  function toggle(id: string) {
    setError("");
    setSelected((value) =>
      value.includes(id) ? value.filter((item) => item !== id) : [...value, id],
    );
  }

  function submit() {
    startTransition(async () => {
      const result = await addMembers({ conversationId, userIds: selected });
      if (!result.ok) {
        setError(result.error.message);
        return;
      }
      onAdded(result.data.added);
    });
  }

  return (
    <Dialog
      labelledBy="add-members-title"
      onClose={onClose}
      dismissible={!pending}
      className="h-[min(620px,calc(100dvh-32px))]"
    >
      <DialogHeader
        id="add-members-title"
        title="Add members"
        description="New members can see messages sent after they join."
        onClose={onClose}
        closeDisabled={pending}
      />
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
            aria-label="Selected people"
            className="-mx-6 flex gap-2 overflow-x-auto px-6 pt-1"
          >
            {chosen.map((person) => (
              <MemberChip
                key={person.id}
                user={person}
                onRemove={() => toggle(person.id)}
              />
            ))}
          </ul>
        ) : null}
        {error ? <FormAlert message={error} /> : null}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto border-t border-line px-3 py-2">
        {people === null ? (
          <LoadingRows />
        ) : (
          <>
            <ul aria-label="People" className="flex flex-col">
              {visible.map((person) => (
                <PersonOption
                  key={person.id}
                  person={person}
                  note={person.title || undefined}
                  selected={selected.includes(person.id)}
                  disabled={pending}
                  onToggle={() => toggle(person.id)}
                />
              ))}
            </ul>
            {visible.length === 0 ? (
              <p className="px-3 py-12 text-center text-sm text-muted">
                {candidates.length === 0
                  ? "Everyone with an account is already in this group."
                  : `No one matches “${query.trim()}”.`}
              </p>
            ) : null}
          </>
        )}
      </div>
      <DialogFooter>
        <p className="mr-auto text-sm text-muted tabular-nums">
          {selected.length === 0
            ? "No one selected"
            : `${selected.length} selected`}
        </p>
        <Button
          variant="outline"
          shape="rounded"
          onClick={onClose}
          disabled={pending}
        >
          Cancel
        </Button>
        <Button
          shape="rounded"
          onClick={submit}
          disabled={pending || selected.length === 0}
          aria-busy={pending}
        >
          {pending ? <Spinner /> : null}
          Add
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
