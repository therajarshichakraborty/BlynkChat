import type { ReactNode } from "react";
import { ArrowRightIcon } from "@/components/icons/arrow-right-icon";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

type SubmitButtonProps = {
  pending: boolean;
  pendingLabel: string;
  children: ReactNode;
};

export function SubmitButton({
  pending,
  pendingLabel,
  children,
}: SubmitButtonProps) {
  return (
    <Button
      type="submit"
      size="lg"
      shape="rounded"
      block
      disabled={pending}
      aria-busy={pending}
      className="group/submit mt-2 h-12.5 shadow-[0_1px_2px_rgba(0,0,0,0.12),0_12px_28px_-12px_rgba(0,0,0,0.45)]"
    >
      {pending ? (
        <>
          <Spinner />
          {pendingLabel}
        </>
      ) : (
        <>
          {children}
          <ArrowRightIcon
            size={17}
            className="transition-transform duration-300 ease-smooth group-hover/submit:translate-x-0.5"
          />
        </>
      )}
    </Button>
  );
}
