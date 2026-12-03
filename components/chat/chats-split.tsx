"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import type { ReactNode } from "react";
import { SplitView } from "@/components/shell/split-view";

type ChatsSplitProps = {
  list: ReactNode;
  children: ReactNode;
};

export function ChatsSplit({ list, children }: ChatsSplitProps) {
  const segment = useSelectedLayoutSegment();
  return (
    <SplitView open={segment !== null} listLabel="Chat list" list={list}>
      {children}
    </SplitView>
  );
}
