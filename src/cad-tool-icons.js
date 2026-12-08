// Small vector icons share one stroke style and follow the toolbar's theme.
const icons = {
  "linear-array": [
    ["path", { d: "M3 18h18", strokeDasharray: "2 2" }],
    ...[3, 10, 17].map((x) => ["rect", { x, y: 5, width: 4, height: 9 }]),
  ],
  "arc-array": [
    ["path", { d: "M3 20A17 17 0 0 1 20 3", strokeDasharray: "2 2" }],
    ["rect", { x: 6, y: 15, width: 4, height: 6 }],
    [
      "rect",
      { x: 11, y: 9, width: 4, height: 6, transform: "rotate(40 13 12)" },
    ],
    [
      "rect",
      { x: 17, y: 4, width: 4, height: 6, transform: "rotate(80 19 7)" },
    ],
  ],
  select: [["path", { d: "m5 3 14 9-7 1-3 7z" }]],
  segment: [
    ["path", { d: "M4 20 20 4" }],
    ["rect", { x: 2, y: 18, width: 4, height: 4 }],
    ["rect", { x: 18, y: 2, width: 4, height: 4 }],
  ],
  line: [
    ["path", { d: "m3 18 6-12 6 9 6-11" }],
    ...[
      [3, 18],
      [9, 6],
      [15, 15],
      [21, 4],
    ].map(([cx, cy]) => [
      "rect",
      { x: cx - 1.5, y: cy - 1.5, width: 3, height: 3 },
    ]),
  ],
  boundary: [
    ["path", { d: "M3 20V5h11v6h7v9Z" }],
    ["path", { d: "M7 2v5M1 9h5", strokeDasharray: "2 2" }],
  ],
  region: [
    ["rect", { x: 3, y: 4, width: 18, height: 16, strokeDasharray: "3 2" }],
    ["path", { d: "m7 15 4-7 6 8Z", fill: "currentColor", fillOpacity: 0.12 }],
  ],
  circle: [
    ["circle", { cx: 12, cy: 12, r: 8 }],
    ["path", { d: "M12 12h8" }],
    ["circle", { cx: 12, cy: 12, r: 1 }],
  ],
  arc: [
    ["path", { d: "M4 20A16 16 0 0 1 20 4" }],
    ["rect", { x: 2, y: 18, width: 4, height: 4 }],
    ["rect", { x: 18, y: 2, width: 4, height: 4 }],
  ],
  move: [
    [
      "path",
      {
        d: "M12 2v20M2 12h20m-13-7 3-3 3 3m-6 14 3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3",
      },
    ],
  ],
  rotate: [["path", { d: "M18 5a8 8 0 1 0 2 10M18 1v5h-5" }]],
  scale: [
    ["rect", { x: 3, y: 13, width: 8, height: 8 }],
    ["path", { d: "M3 9V3h18v18h-6", strokeDasharray: "3 2" }],
    ["path", { d: "M12 12l8-8m-5 0h5v5" }],
  ],
  copy: [
    ["rect", { x: 3, y: 3, width: 12, height: 12 }],
    ["rect", { x: 9, y: 9, width: 12, height: 12 }],
    ["path", { d: "M15 12v6m-3-3h6" }],
  ],
  mirror: [
    ["path", { d: "M12 2v20", strokeDasharray: "3 2" }],
    ["path", { d: "m3 20 5-16v16Zm18 0L16 4v16Z" }],
  ],
  offset: [
    ["path", { d: "M3 20V5h13M8 20V10h13" }],
    ["path", { d: "m15 4 2 1-2 1m5 3 2 1-2 1" }],
  ],
  stretch: [
    ["rect", { x: 2, y: 5, width: 10, height: 14, strokeDasharray: "3 2" }],
    ["path", { d: "M8 5h13v14H8m7-10 4 3-4 3m-5-3h9" }],
  ],
  trim: [
    ["path", { d: "M8 2v20m-5-5 16-12M15 14l6 6", strokeDasharray: "3 2" }],
    ["path", { d: "m3 17 5-4" }],
  ],
  extend: [["path", { d: "M19 2v20M3 12h8m2 0h6m-5-4 4 4-4 4" }]],
  chamfer: [
    ["path", { d: "M3 21V3h10l8 8v10M13 3v8h8", strokeLinejoin: "miter" }],
  ],
  array: [
    ...[3, 14].flatMap((x) =>
      [3, 14].map((y) => ["rect", { x, y, width: 7, height: 7 }]),
    ),
  ],
  polar: [
    ["circle", { cx: 12, cy: 12, r: 7, strokeDasharray: "2 3" }],
    ...[
      [12, 3],
      [21, 12],
      [12, 21],
      [3, 12],
    ].map(([cx, cy]) => ["circle", { cx, cy, r: 2 }]),
  ],
  vertex: [
    ["path", { d: "m4 18 7-12 9 12Z" }],
    ...[
      [4, 18],
      [11, 6],
      [20, 18],
    ].map(([x, y]) => ["rect", { x: x - 2, y: y - 2, width: 4, height: 4 }]),
  ],
};

export function toolIcon(React, name, size = 28) {
  return React.createElement(
    "svg",
    {
      className: "cad-tool-icon",
      viewBox: "0 0 24 24",
      width: size,
      height: size,
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.4,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
      focusable: "false",
    },
    (icons[name] ?? icons.select).map(([tag, attributes], key) =>
      React.createElement(tag, { ...attributes, key }),
    ),
  );
}
