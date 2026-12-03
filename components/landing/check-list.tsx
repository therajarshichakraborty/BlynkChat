import { CheckIcon } from "@/components/icons/check-icon";

export function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-3 text-base">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span className="mt-0.5 inline-grid size-5 shrink-0 place-items-center rounded-full bg-accent-soft text-accent-text">
            <CheckIcon size={12} />
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}
