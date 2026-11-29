import { TextAreaField } from "@/components/ui/text-area-field";
import { TextField } from "@/components/ui/text-field";
import { groupDescriptionLimit, groupNameLimit } from "@/lib/validation/groups";
import { GroupPhotoField } from "./group-photo-field";

type GroupDetailsStepProps = {
  name: string;
  description: string;
  photo: string | null;
  nameError?: string;
  descriptionError?: string;
  onName: (value: string) => void;
  onDescription: (value: string) => void;
  onPhoto: (file: File) => void;
  onPhotoError: (message: string) => void;
};

function Counter({ value, limit }: { value: string; limit: number }) {
  return (
    <span className="text-xs text-faint tabular-nums" aria-hidden="true">
      {value.length}/{limit}
    </span>
  );
}

export function GroupDetailsStep({
  name,
  description,
  photo,
  nameError,
  descriptionError,
  onName,
  onDescription,
  onPhoto,
  onPhotoError,
}: GroupDetailsStepProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-2.5 pt-1">
        <GroupPhotoField
          image={photo}
          onPick={onPhoto}
          onError={onPhotoError}
        />
        <p className="text-xs text-muted">
          {photo ? "Tap the photo to change it" : "Group photo is optional"}
        </p>
      </div>
      <TextField
        id="group-name"
        label="Group name"
        placeholder="Weekend plans"
        value={name}
        maxLength={groupNameLimit}
        autoComplete="off"
        autoFocus
        onChange={(event) => onName(event.target.value)}
        error={nameError}
        trailing={<Counter value={name} limit={groupNameLimit} />}
      />
      <div className="flex flex-col gap-1.5">
        <TextAreaField
          id="group-description"
          label="Description"
          placeholder="What is this group for?"
          value={description}
          maxLength={groupDescriptionLimit}
          onChange={(event) => onDescription(event.target.value)}
        />
        <div className="flex justify-between gap-3">
          <p
            className={
              descriptionError
                ? "text-xs text-danger-text"
                : "text-xs text-faint"
            }
            aria-live="polite"
          >
            {descriptionError ?? "Optional. Members see this in group info."}
          </p>
          <Counter value={description} limit={groupDescriptionLimit} />
        </div>
      </div>
    </div>
  );
}
