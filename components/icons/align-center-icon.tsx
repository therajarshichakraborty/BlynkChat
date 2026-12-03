import { Icon, type IconProps } from "./icon";

export function AlignCenterIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M21 6H3" />
      <path d="M17 12H7" />
      <path d="M19 18H5" />
    </Icon>
  );
}
