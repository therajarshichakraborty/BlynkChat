import { Icon, type IconProps } from "./icon";

export function ApertureIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="10" strokeDasharray="4.2 2.1" />
      <circle cx="12" cy="12" r="5.5" />
    </Icon>
  );
}
