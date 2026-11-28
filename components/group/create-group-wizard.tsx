"use client";

import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { FormAlert } from "@/components/auth/form-alert";
import { ArrowRightIcon } from "@/components/icons/arrow-right-icon";
import { UsersIcon } from "@/components/icons/users-icon";
import { XIcon } from "@/components/icons/x-icon";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Spinner } from "@/components/ui/spinner";
import { Stepper } from "@/components/ui/stepper";
import { createGroup } from "@/lib/actions/groups";
import { cn } from "@/lib/utils/cn";
import type { PersonView } from "@/types/conversation";
import { GroupDetailsStep } from "./group-details-step";
import { GroupMembersStep } from "./group-members-step";

type CreateGroupWizardProps = {
  people: PersonView[];
  mode: "modal" | "page";
};

const steps = ["Details", "Members"];

export function CreateGroupWizard({ people, mode }: CreateGroupWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [errors, setErrors] = useState<{
    name?: string;
    members?: string;
    form?: string;
  }>({});
  const [pending, startTransition] = useTransition();

  function close() {
    if (mode === "modal") router.back();
    else router.push("/chats");
  }

  function toggleMember(id: string) {
    setErrors((current) => ({ ...current, members: undefined }));
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  function next() {
    if (step === 0 && !name.trim()) {
      setErrors({ name: "Give your group a name." });
      return;
    }
    if (step === 1 && selected.length === 0) {
      setErrors({ members: "Add at least one member." });
      return;
    }
    setErrors({});
    if (step < steps.length - 1) {
      setStep(step + 1);
      return;
    }
    startTransition(async () => {
      const result = await createGroup({
        name: name.trim(),
        description: description.trim(),
        memberIds: selected,
      });
      if (!result.ok) {
        const fields = result.error.fields ?? {};
        if (fields.name) setStep(0);
        else if (fields.memberIds || fields.members) setStep(1);
        setErrors({
          name: fields.name,
          members: fields.memberIds ?? fields.members,
          form: result.error.message,
        });
        return;
      }
      router.replace(`/chats/${result.data.id}` as Route);
    });
  }

  const last = step === steps.length - 1;

  return (
    <div className="flex max-h-[calc(100dvh-32px)] flex-col">
      <header className="flex items-start gap-4 border-b border-line px-5 py-5 md:px-8 md:py-6">
        <span className="inline-grid size-12 shrink-0 place-items-center rounded-lg border border-accent-line bg-accent-soft text-accent-text">
          <UsersIcon size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <h2
            id="create-group-title"
            className="text-xl font-semibold tracking-tight"
          >
            Create a new group
          </h2>
          <p className="text-sm text-muted">
            Pick a name, then add people from your accounts list.
          </p>
        </div>
        <IconButton label="Close" onClick={close}>
          <XIcon size={20} />
        </IconButton>
      </header>
      <div className="border-b border-line px-5 py-4 md:px-8">
        <Stepper steps={steps} current={step} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {errors.form ? (
          <div className="px-5 pt-5 md:px-8">
            <FormAlert message={errors.form} />
          </div>
        ) : null}
        <div className={cn("grid", step === 1 && "md:grid-cols-2")}>
          <div
            className={cn(
              "px-5 py-6 md:px-8",
              step === 1 && "border-line max-md:hidden md:border-r",
            )}
          >
            <GroupDetailsStep
              name={name}
              description={description}
              nameError={errors.name}
              onName={(value) => {
                setName(value);
                setErrors((current) => ({ ...current, name: undefined }));
              }}
              onDescription={setDescription}
            />
          </div>
          {step === 1 ? (
            <div className="px-5 py-6 md:px-8">
              <GroupMembersStep
                people={people}
                selected={selected}
                error={errors.members}
                onToggle={toggleMember}
              />
            </div>
          ) : null}
        </div>
      </div>
      <footer className="flex flex-wrap items-center gap-3 border-t border-line px-5 py-4 md:px-8">
        <span className="mr-auto max-sm:hidden" />
        <Button
          variant="outline"
          shape="rounded"
          onClick={() => (step === 0 ? close() : setStep(step - 1))}
          disabled={pending}
          className="max-sm:flex-1"
        >
          {step === 0 ? "Cancel" : "Back"}
        </Button>
        <Button
          shape="rounded"
          onClick={next}
          disabled={pending}
          aria-busy={pending}
          className="max-sm:flex-1"
        >
          {pending ? <Spinner /> : null}
          {last ? "Create group" : `Next: ${steps[step + 1]}`}
          {!pending ? <ArrowRightIcon size={17} /> : null}
        </Button>
      </footer>
    </div>
  );
}
