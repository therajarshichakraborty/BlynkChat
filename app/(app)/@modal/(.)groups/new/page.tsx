import type { Metadata } from "next";
import { CreateGroupWizard } from "@/components/group/create-group-wizard";
import { Modal } from "@/components/ui/modal";
import { getAccounts } from "@/lib/data/users";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = {
  title: "Create a group",
  description: "Create a group with people who have an account.",
};

export default async function CreateGroupModal() {
  const user = await requireUser();
  const accounts = await getAccounts(user.id);
  return (
    <Modal labelledBy="create-group-title" className="max-w-120">
      <CreateGroupWizard people={accounts} mode="modal" />
    </Modal>
  );
}
