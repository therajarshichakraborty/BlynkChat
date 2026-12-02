import { Icon, type IconProps } from "./icon";

export function ContactIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="4" y="2.5" width="16" height="19" rx="2.5" />
      <circle cx="12" cy="10" r="3" />
      <path d="M7.5 17.5a4.5 4.5 0 0 1 9 0" />
    </Icon>
  );
}
