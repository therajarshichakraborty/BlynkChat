import { Icon, type IconProps } from "./icon";

export function MonitorIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="2.5" y="3.5" width="19" height="13" rx="2.5" />
      <path d="M8 20.5h8M12 16.5v4" />
    </Icon>
  );
}
