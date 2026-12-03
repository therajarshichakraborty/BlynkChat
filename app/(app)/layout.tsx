import type { ReactNode } from "react";
import { Rail } from "@/components/shell/rail";
import { CommandPalette } from "@/components/shell/command-palette";
import { PushProvider } from "@/components/shell/push-provider";
import { RealtimeBridge } from "@/components/shell/realtime-bridge";
import { SoundEffects } from "@/components/shell/sound-effects";
import { TabBar } from "@/components/shell/tab-bar";
import { TimeZoneProvider } from "@/components/shell/time-zone";
import { UnreadProvider } from "@/components/shell/unread-provider";
import { ToastProvider } from "@/components/ui/toast";
import { getUnreadTotal } from "@/lib/data/chats";
import { getPushPublicKey } from "@/lib/data/push";
import { getProfile } from "@/lib/data/users";
import { requireUser } from "@/lib/server/session";
import { getTimeZone } from "@/lib/server/time-zone";

type AppLayoutProps = {
  children: ReactNode;
  modal: ReactNode;
};

export default async function AppLayout({ children, modal }: AppLayoutProps) {
  const user = await requireUser();
  const [me, unread, timeZone] = await Promise.all([
    getProfile(user.id),
    getUnreadTotal(user.id),
    getTimeZone(),
  ]);

  return (
    <TimeZoneProvider timeZone={timeZone}>
      <ToastProvider>
        <PushProvider publicKey={getPushPublicKey()}>
          <UnreadProvider initial={unread} meId={me.id}>
            <div className="flex h-dvh overflow-hidden bg-bg md:gap-2 md:bg-surface md:p-2 md:pl-0 dark:md:bg-bg">
              <Rail me={me} />
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="relative isolate flex min-h-0 flex-1 overflow-hidden md:rounded-[22px] md:border md:border-line md:bg-bg md:shadow-md lg:rounded-[26px] dark:md:bg-surface">
                  {children}
                </div>
                <TabBar />
              </div>
              {modal}
            </div>
            <RealtimeBridge />
            <SoundEffects meId={me.id} />
            <CommandPalette />
          </UnreadProvider>
        </PushProvider>
      </ToastProvider>
    </TimeZoneProvider>
  );
}
