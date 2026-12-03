"use client";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  currentPushStatus,
  disablePush,
  enablePush,
  syncPush,
  type PushStatus,
} from "@/lib/push-client";

type PushContextValue = {
  status: PushStatus | null;
  enable: () => Promise<PushStatus>;
  disable: () => Promise<PushStatus>;
};

const PushContext = createContext<PushContextValue | null>(null);

type PushProviderProps = {
  publicKey: string;
  children: ReactNode;
};

export function PushProvider({ publicKey, children }: PushProviderProps) {
  const [status, setStatus] = useState<PushStatus | null>(null);

  useEffect(() => {
    let active = true;
    void syncPush(publicKey)
      .catch((error: unknown) => console.warn("[relay:push]", error))
      .then(() => currentPushStatus())
      .then((next) => {
        if (active) setStatus(next);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [publicKey]);

  const enable = useCallback(async () => {
    setStatus("working");
    const next = await enablePush(publicKey).catch((): PushStatus => "off");
    setStatus(next);
    return next;
  }, [publicKey]);

  const disable = useCallback(async () => {
    setStatus("working");
    const next = await disablePush().catch((): PushStatus => "off");
    setStatus(next);
    return next;
  }, []);

  const value = useMemo(
    () => ({ status, enable, disable }),
    [status, enable, disable],
  );

  return <PushContext value={value}>{children}</PushContext>;
}

export function usePush() {
  const value = use(PushContext);
  if (!value) throw new Error("usePush must be used inside PushProvider.");
  return value;
}
