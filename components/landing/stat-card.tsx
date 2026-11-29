import type { ReactNode } from "react";

type StatCardProps = {
  icon: ReactNode;
  value: string;
  label: string;
};

export function StatCard({ icon, value, label }: StatCardProps) {
  return (
    <li className="group/stat flex flex-col rounded-lg border border-line bg-surface p-5 transition-[background-color,border-color] duration-300 hover:border-line-strong hover:bg-card md:p-6">
      <span className="text-muted transition-[color,translate] duration-500 ease-smooth group-hover/stat:-translate-y-0.5 group-hover/stat:text-fg">
        {icon}
      </span>
      <span className="mt-6 text-3xl font-semibold md:text-4xl">{value}</span>
      <span className="mt-1 text-sm text-muted">{label}</span>
    </li>
  );
}
