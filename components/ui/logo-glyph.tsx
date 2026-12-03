export const logoColours = {
  sindoor: "#a8322d",
  sindoorDark: "#e0615a",
  marigold: "#d9822b",
};

export const logoBubblePath =
  "M4.5 11.5c0-4.14 3.36-7 7.5-7s7.5 2.86 7.5 7-3.36 7-7.5 7c-1.03 0-2-.17-2.88-.5L4.6 19.6l1.15-3.6A6.6 6.6 0 0 1 4.5 11.5Z";

const petals = [0, 45, 90, 135, 180, 225, 270, 315].map((angle, index) => ({
  angle,
  length: index % 2 === 0 ? 1.75 : 1.3,
  reach: index % 2 === 0 ? 2.95 : 2.75,
}));

export function logoGlyph(
  colour: string,
  centre: string = logoColours.marigold,
) {
  return [
    <path
      key="bubble"
      d={logoBubblePath}
      fill="none"
      stroke={colour}
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
    />,
    ...petals.map((petal) => (
      <ellipse
        key={petal.angle}
        cx="12"
        cy={11.5 - petal.reach}
        rx="0.82"
        ry={petal.length}
        fill={colour}
        transform={`rotate(${petal.angle} 12 11.5)`}
      />
    )),
    <circle key="centre" cx="12" cy="11.5" r="1.05" fill={centre} />,
  ];
}
