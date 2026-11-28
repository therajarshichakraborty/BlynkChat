import { TextAreaField } from "@/components/ui/text-area-field";
import { TextField } from "@/components/ui/text-field";
import { cn } from "@/lib/utils/cn";
import { initialsFor } from "@/lib/utils/initials";
import { toneGradient } from "@/lib/utils/tone";
import { groupNameLimit } from "@/lib/validation/groups";

type GroupDetailsStepProps = {
  name: string;
  description: string;
  nameError?: string;
  onName: (value: string) => void;
  onDescription: (value: string) => void;
};

export function GroupDetailsStep({
  name,
  description,
  nameError,
  onName,
  onDescription,
}: GroupDetailsStepProps) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-4">
        <span
          aria-hidden="true"
          className={cn(
            "inline-grid size-18 place-items-center rounded-xl text-2xl font-semibold text-white shadow-accent",
            toneGradient("blue"),
          )}
        >
          {name.trim() ? initialsFor(name) : "G"}
        </span>
        <div>
          <p className="text-md font-medium">Group icon</p>
          <p className="text-sm text-muted">Generated from the group name</p>
        </div>
      </div>
      <TextField
        id="group-name"
        label="Group name"
        placeholder="e.g. Launch Squad"
        value={name}
        maxLength={groupNameLimit}
        onChange={(event) => onName(event.target.value)}
        error={nameError}
        trailing={
          <span className="text-xs text-muted tabular-nums" aria-hidden="true">
            {name.length}/{groupNameLimit}
          </span>
        }
      />
      <TextAreaField
        id="group-description"
        label="Description"
        placeholder="What is this group about?"
        value={description}
        onChange={(event) => onDescription(event.target.value)}
      />
    </div>
  );
}
