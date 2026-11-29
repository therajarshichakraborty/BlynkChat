"use client";

import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { FormAlert } from "@/components/auth/form-alert";
import { ArrowRightIcon } from "@/components/icons/arrow-right-icon";
import { ChevronLeftIcon } from "@/components/icons/chevron-left-icon";
import { XIcon } from "@/components/icons/x-icon";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { createGroup } from "@/lib/actions/groups";
import { sendPhoto } from "@/lib/photo-upload";
import { cn } from "@/lib/utils/cn";
import type { PersonView } from "@/types/conversation";
import { GroupDetailsStep } from "./group-details-step";
import { GroupMembersStep } from "./group-members-step";

type CreateGroupWizardProps = {
  people: PersonView[];
  mode: "modal" | "page";
};

type WizardErrors = {
  name?: string;
  description?: string;
  members?: string;
  form?: string;
};

const steps: { title: string; hint: string }[] = [
  { title: "New group", hint: "Name it and add a photo" },
  { title: "Add members", hint: "Pick who joins" },
];

export function CreateGroupWizard({ people, mode }: CreateGroupWizardProps) {
  const router = useRouter();
  const { show } = useToast();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [errors, setErrors] = useState<WizardErrors>({});
  const [pending, startTransition] = useTransition();
  const last = step === steps.length - 1;
  const heading = steps[step] ?? { title: "New group", hint: "" };

  useEffect(
    () => () => (preview ? URL.revokeObjectURL(preview) : undefined),
    [preview],
  );

  function close() {
    if (mode === "modal") router.back();
    else router.push("/chats");
  }

  function choosePhoto(file: File) {
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  }

  function toggleMember(id: string) {
    setErrors((value) => ({ ...value, members: undefined }));
    setSelected((value) =>
      value.includes(id) ? value.filter((item) => item !== id) : [...value, id],
    );
  }

  function submit() {
    startTransition(async () => {
      const result = await createGroup({
        name: name.trim(),
        description: description.trim(),
        memberIds: selected,
      });
      if (!result.ok) {
        const fields = result.error.fields ?? {};
        if (fields.name || fields.description) setStep(0);
        setErrors({
          name: fields.name,
          description: fields.description,
          members: fields.memberIds ?? fields.members,
          form: result.error.message,
        });
        return;
      }
      if (photo) {
        const upload = await sendPhoto(
          `/api/groups/${result.data.id}/photo`,
          photo,
        );
        if (!upload.ok)
          show(`Group created, but the photo failed: ${upload.error.message}`);
      }
      router.replace(`/chats/${result.data.id}` as Route);
    });
  }

  function next() {
    if (step === 0) {
      if (!name.trim()) {
        setErrors({ name: "Give your group a name." });
        return;
      }
      setErrors({});
      setStep(1);
      return;
    }
    if (selected.length === 0) {
      setErrors({ members: "Pick at least one person to start the group." });
      return;
    }
    setErrors({});
    submit();
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (!pending) next();
      }}
      className={cn(
        "flex flex-col",
        mode === "modal"
          ? "h-[min(680px,calc(100dvh-32px))]"
          : "min-h-[min(680px,100dvh)] md:h-[min(680px,calc(100dvh-64px))]",
      )}
    >
      <header className="flex items-center gap-2 px-4 pt-4 pb-3 md:px-5">
        {step > 0 ? (
          <IconButton
            label="Back"
            onClick={() => setStep(step - 1)}
            disabled={pending}
          >
            <ChevronLeftIcon size={20} />
          </IconButton>
        ) : (
          <span className="size-10" aria-hidden="true" />
        )}
        <div className="flex min-w-0 flex-1 flex-col items-center text-center">
          <h2
            id="create-group-title"
            className="text-md font-semibold tracking-tight"
          >
            {heading.title}
          </h2>
          <p className="text-xs text-muted">
            Step {step + 1} of {steps.length} · {heading.hint}
          </p>
        </div>
        <IconButton label="Close" onClick={close} disabled={pending}>
          <XIcon size={18} />
        </IconButton>
      </header>
      <div className="flex gap-1.5 px-6 pb-5" aria-hidden="true">
        {steps.map((item, index) => (
          <span
            key={item.title}
            className="h-1 flex-1 overflow-hidden rounded-full bg-line"
          >
            <span
              className={cn(
                "block h-full origin-left rounded-full bg-fg transition-transform duration-500 ease-smooth",
                index <= step ? "scale-x-100" : "scale-x-0",
              )}
            />
          </span>
        ))}
      </div>
      {errors.form ? (
        <div className="px-6 pb-4">
          <FormAlert message={errors.form} />
        </div>
      ) : null}
      <div key={step} className="flex min-h-0 flex-1 animate-step flex-col">
        {step === 0 ? (
          <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">
            <GroupDetailsStep
              name={name}
              description={description}
              photo={preview}
              nameError={errors.name}
              descriptionError={errors.description}
              onName={(value) => {
                setName(value);
                setErrors((current) => ({ ...current, name: undefined }));
              }}
              onDescription={setDescription}
              onPhoto={choosePhoto}
              onPhotoError={(message) => show(message)}
            />
          </div>
        ) : (
          <GroupMembersStep
            people={people}
            selected={selected}
            error={errors.members}
            onToggle={toggleMember}
          />
        )}
      </div>
      <footer className="flex items-center gap-3 border-t border-line px-6 py-4">
        <p className="mr-auto text-sm text-muted tabular-nums">
          {last
            ? selected.length === 0
              ? "No one selected"
              : `${selected.length} selected`
            : null}
        </p>
        <Button
          type="submit"
          shape="rounded"
          disabled={pending}
          aria-busy={pending}
          className="min-w-32"
        >
          {pending ? <Spinner /> : null}
          {last ? "Create group" : "Continue"}
          {!pending ? <ArrowRightIcon size={16} /> : null}
        </Button>
      </footer>
    </form>
  );
}
