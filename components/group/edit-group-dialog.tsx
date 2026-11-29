"use client";

import { useEffect, useState, useTransition } from "react";
import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogFooter, DialogHeader } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { TextAreaField } from "@/components/ui/text-area-field";
import { TextField } from "@/components/ui/text-field";
import { saveGroupDetails } from "@/lib/actions/groups";
import { sendPhoto } from "@/lib/photo-upload";
import { groupDescriptionLimit, groupNameLimit } from "@/lib/validation/groups";
import { GroupPhotoField } from "./group-photo-field";

type EditGroupDialogProps = {
  conversationId: string;
  name: string;
  description: string;
  image: string | null;
  onClose: () => void;
  onSaved: () => void;
};

type PhotoChange =
  | { kind: "keep" }
  | { kind: "remove" }
  | { kind: "replace"; file: File; preview: string };

export function EditGroupDialog({
  conversationId,
  name: initialName,
  description: initialDescription,
  image,
  onClose,
  onSaved,
}: EditGroupDialogProps) {
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [photo, setPhoto] = useState<PhotoChange>({ kind: "keep" });
  const [errors, setErrors] = useState<{
    name?: string;
    description?: string;
    form?: string;
  }>({});
  const [pending, startTransition] = useTransition();
  const shown =
    photo.kind === "replace"
      ? photo.preview
      : photo.kind === "remove"
        ? null
        : image;

  useEffect(
    () => () => {
      if (photo.kind === "replace") URL.revokeObjectURL(photo.preview);
    },
    [photo],
  );

  const changed =
    name.trim() !== initialName ||
    description.trim() !== initialDescription ||
    photo.kind !== "keep";

  function save() {
    if (!name.trim()) {
      setErrors({ name: "Give your group a name." });
      return;
    }
    startTransition(async () => {
      const result = await saveGroupDetails({
        conversationId,
        name: name.trim(),
        description: description.trim(),
      });
      if (!result.ok) {
        setErrors({
          name: result.error.fields?.name,
          description: result.error.fields?.description,
          form: result.error.message,
        });
        return;
      }
      if (photo.kind !== "keep") {
        const upload = await sendPhoto(
          `/api/groups/${conversationId}/photo`,
          photo.kind === "replace" ? photo.file : null,
        );
        if (!upload.ok) {
          setErrors({ form: upload.error.message });
          return;
        }
      }
      onSaved();
    });
  }

  return (
    <Dialog
      labelledBy="edit-group-title"
      onClose={onClose}
      dismissible={!pending}
    >
      <DialogHeader
        id="edit-group-title"
        title="Edit group"
        description="Everyone in the group sees these changes."
        onClose={onClose}
        closeDisabled={pending}
      />
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (changed && !pending) save();
        }}
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-6 pb-6">
          {errors.form ? <FormAlert message={errors.form} /> : null}
          <div className="flex items-center gap-4">
            <GroupPhotoField
              image={shown}
              size="md"
              disabled={pending}
              onPick={(file) =>
                setPhoto({
                  kind: "replace",
                  file,
                  preview: URL.createObjectURL(file),
                })
              }
              onError={(message) => setErrors({ form: message })}
            />
            <div className="flex min-w-0 flex-col items-start gap-1">
              <p className="text-sm font-medium">Group photo</p>
              <p className="text-xs text-muted">
                Square images look best. You can crop before saving.
              </p>
              {shown ? (
                <button
                  type="button"
                  onClick={() => setPhoto({ kind: "remove" })}
                  disabled={pending}
                  className="mt-1 text-xs font-medium text-danger-text hover:underline"
                >
                  Remove photo
                </button>
              ) : null}
            </div>
          </div>
          <TextField
            id="edit-group-name"
            label="Group name"
            value={name}
            maxLength={groupNameLimit}
            autoComplete="off"
            error={errors.name}
            onChange={(event) => {
              setName(event.target.value);
              setErrors((value) => ({ ...value, name: undefined }));
            }}
            trailing={
              <span className="text-xs text-faint tabular-nums">
                {name.length}/{groupNameLimit}
              </span>
            }
          />
          <div className="flex flex-col gap-1.5">
            <TextAreaField
              id="edit-group-description"
              label="Description"
              placeholder="What is this group for?"
              value={description}
              maxLength={groupDescriptionLimit}
              rows={4}
              onChange={(event) => setDescription(event.target.value)}
            />
            <div className="flex justify-between gap-3 text-xs">
              <span className="text-danger-text" aria-live="polite">
                {errors.description}
              </span>
              <span className="text-faint tabular-nums">
                {description.length}/{groupDescriptionLimit}
              </span>
            </div>
          </div>
        </div>
        <DialogFooter className="justify-end">
          <Button
            variant="outline"
            shape="rounded"
            onClick={onClose}
            disabled={pending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            shape="rounded"
            disabled={!changed || pending}
            aria-busy={pending}
          >
            {pending ? <Spinner /> : null}
            Save changes
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
