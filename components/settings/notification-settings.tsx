"use client";

import { useState, useTransition, type ReactNode } from "react";
import { usePush } from "@/components/shell/push-provider";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/toast";
import { saveNotificationSettings } from "@/lib/actions/push";
import type { PushStatus } from "@/lib/push-client";

type Preferences = {
  notifyDirect: boolean;
  notifyGroups: boolean;
};

type NotificationSettingsProps = {
  initial: Preferences;
};

const deviceHints: Record<PushStatus, string> = {
  unsupported:
    "This browser can't receive push notifications. On iPhone, add BlynkChat to your Home Screen first.",
  blocked:
    "Notifications are blocked for this site. Allow them in your browser's site settings, then try again.",
  off: "Get a notification when someone messages you, even with BlynkChat closed.",
  on: "This device gets a notification for every new message.",
  working: "Updating this device…",
};

function Row({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-4 py-3.5">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-base font-medium">{title}</span>
        <span className="text-sm text-muted">{hint}</span>
      </div>
      {children}
    </div>
  );
}

export function NotificationSettings({ initial }: NotificationSettingsProps) {
  const { status, enable, disable } = usePush();
  const { show } = useToast();
  const [preferences, setPreferences] = useState(initial);
  const [saving, startSaving] = useTransition();
  const deviceStatus = status ?? "working";

  function toggleDevice(next: boolean) {
    void (next ? enable() : disable()).then((result) => {
      if (next && result === "blocked")
        show("Notifications are blocked in your browser settings.");
      else if (next && result === "on")
        show("Notifications are on for this device.", "success");
      else if (next && result !== "on")
        show("Notifications could not be turned on. Try again.");
    });
  }

  function update(next: Preferences) {
    const previous = preferences;
    setPreferences(next);
    startSaving(async () => {
      const result = await saveNotificationSettings(next);
      if (!result.ok) {
        setPreferences(previous);
        show(result.error.message);
      }
    });
  }

  return (
    <div className="flex flex-col divide-y divide-line">
      <Row title="Push notifications" hint={deviceHints[deviceStatus]}>
        <Switch
          label="Push notifications on this device"
          checked={deviceStatus === "on"}
          disabled={
            deviceStatus === "unsupported" ||
            deviceStatus === "blocked" ||
            deviceStatus === "working"
          }
          onChange={toggleDevice}
        />
      </Row>
      <Row
        title="Direct messages"
        hint="Notify me when someone messages me directly."
      >
        <Switch
          label="Notify me about direct messages"
          checked={preferences.notifyDirect}
          disabled={saving}
          onChange={(notifyDirect) => update({ ...preferences, notifyDirect })}
        />
      </Row>
      <Row title="Groups" hint="Notify me about new messages in my groups.">
        <Switch
          label="Notify me about group messages"
          checked={preferences.notifyGroups}
          disabled={saving}
          onChange={(notifyGroups) => update({ ...preferences, notifyGroups })}
        />
      </Row>
    </div>
  );
}
