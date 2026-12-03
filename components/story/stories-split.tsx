"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import type { ReactNode } from "react";
import { SplitView } from "@/components/shell/split-view";

type StoriesSplitProps = {
  list: ReactNode;
  children: ReactNode;
};

export function StoriesSplit({ list, children }: StoriesSplitProps) {
  const segment = useSelectedLayoutSegment();
  return (
    <SplitView open={segment !== null} listLabel="Stories" list={list}>
      {children}
    </SplitView>
  );
}
