import { CreateGroupSkeleton } from "@/components/group/create-group-skeleton";

export default function CreateGroupLoading() {
  return (
    <main className="flex flex-1 items-start justify-center overflow-y-auto bg-surface md:items-center md:p-8">
      <section className="w-full max-w-120 overflow-hidden border-line bg-card md:rounded-[24px] md:border md:shadow-lg">
        <CreateGroupSkeleton />
      </section>
    </main>
  );
}
