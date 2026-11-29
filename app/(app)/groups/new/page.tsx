import type { Metadata } from "next";
import { CreateGroupWizard } from "@/components/group/create-group-wizard";
import { getAccounts } from "@/lib/data/users";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = {
  title: "Create a group",
  description: "Create a group with people who have an account.",
};

export default async function CreateGroupPage() {
  const user = await requireUser();
  const accounts = await getAccounts(user.id);
  return (
    <main
      id="main"
      className="flex flex-1 items-start justify-center overflow-y-auto bg-surface md:items-center md:p-8"
    >
      <section
        aria-labelledby="create-group-title"
        className="w-full max-w-120 overflow-hidden border-line bg-card md:rounded-[24px] md:border md:shadow-lg"
      >
        <CreateGroupWizard people={accounts} mode="page" />
      </section>
    </main>
  );
}
