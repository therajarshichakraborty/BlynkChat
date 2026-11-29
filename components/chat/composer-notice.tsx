import { LockIcon } from "@/components/icons/lock-icon";

type ComposerNoticeProps = {
  text: string;
};

export function ComposerNotice({ text }: ComposerNoticeProps) {
  return (
    <p className="mx-auto flex max-w-4xl items-center justify-center gap-2 rounded-2xl border border-dashed border-line-strong bg-surface/70 px-4 py-3.5 text-center text-sm text-muted">
      <LockIcon size={15} />
      {text}
    </p>
  );
}
