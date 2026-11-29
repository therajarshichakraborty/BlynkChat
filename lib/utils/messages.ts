import type { DeliveryStatus, MessageView, ReceiptView } from "@/types/message";

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] ?? name;
}

export function deliveryStatus(
  message: MessageView,
  receipts: ReceiptView[],
): DeliveryStatus {
  if (receipts.length === 0) return "sent";
  const created = Date.parse(message.createdAt);
  const reached = (value: string | null) =>
    value !== null && Date.parse(value) >= created;
  if (receipts.every((receipt) => reached(receipt.lastReadAt))) return "read";
  if (
    receipts.every(
      (receipt) =>
        reached(receipt.lastDeliveredAt) || reached(receipt.lastReadAt),
    )
  )
    return "delivered";
  return "sent";
}

export function messageSnippet(message: Pick<MessageView, "body" | "deleted">) {
  return message.deleted ? "This message was deleted" : message.body;
}
