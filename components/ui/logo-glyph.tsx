export const logoColours = {
  tile: "#a8322d",
  mark: "#fbf4e6",
};

const petals = [
  [15.0, 11.5],
  [14.12, 13.62],
  [12.0, 14.5],
  [9.88, 13.62],
  [9.0, 11.5],
  [9.88, 9.38],
  [12.0, 8.5],
  [14.12, 9.38],
];

export const logoBubblePath =
  "M4.5 11.5c0-4.14 3.36-7 7.5-7s7.5 2.86 7.5 7-3.36 7-7.5 7c-1.03 0-2-.17-2.88-.5L5 19.5l1.15-3.45A6.6 6.6 0 0 1 4.5 11.5Z";

export function logoGlyph(colour: string) {
  return [
    <path
      key="bubble"
      d={logoBubblePath}
      fill="none"
      stroke={colour}
      strokeWidth="1.7"
      strokeLinejoin="round"
    />,
    <circle key="centre" cx="12" cy="11.5" r="1.25" fill={colour} />,
    ...petals.map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r="0.85" fill={colour} />
    )),
  ];
}
