import { Icon, type IconProps } from "./icon";

export function MailIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="2.5" y="4.5" width="19" height="15" rx="3" />
      <path d="m3.5 7 7.2 5.2a2.2 2.2 0 0 0 2.6 0L20.5 7" />
    </Icon>
  );
}
