import type { MessagePage, ReceiptView } from "@/types/message";
import { threadReducer, type ThreadState } from "./thread-state";

const maxThreads = 30;
const threads = new Map<string, ThreadState>();

export function restoreThread(
  conversationId: string,
  page: MessagePage,
  receipts: ReceiptView[],
): ThreadState {
  const fresh: ThreadState = {
    messages: page.messages,
    nextCursor: page.nextCursor,
    receipts,
  };
  const cached = threads.get(conversationId);
  if (!cached) return fresh;
  const merged = threadReducer(
    { ...cached, messages: cached.messages.filter((item) => !item.pending) },
    { type: "latest", page },
  );
  return receipts.reduce(
    (state, receipt) => threadReducer(state, { type: "receipt", receipt }),
    {
      ...merged,
      receipts: cached.receipts.length ? cached.receipts : receipts,
    },
  );
}

export function rememberThread(conversationId: string, state: ThreadState) {
  threads.delete(conversationId);
  threads.set(conversationId, state);
  if (threads.size <= maxThreads) return;
  const oldest = threads.keys().next().value;
  if (oldest !== undefined) threads.delete(oldest);
}
