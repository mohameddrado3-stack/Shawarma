import type { BallSortLevel } from '../types';

const level: BallSortLevel = {
  id: "ball-12",
  order: 12,
  title: "الممر الخفي",
  subtitle: "افتحي طريق اللون اللي تحت",
  chapter: "حديقة الألوان",
  theme: "theme-lagoon",
  colors: [
  {
    id: "c0",
    label: "وردي",
    value: "#E98EAA"
  },
  {
    id: "c1",
    label: "نعناعي",
    value: "#79C9BE"
  },
  {
    id: "c2",
    label: "شمسي",
    value: "#F2C76F"
  },
  {
    id: "c3",
    label: "بنفسجي",
    value: "#A995D5"
  },
  {
    id: "c4",
    label: "سماوي",
    value: "#78AEE2"
  }
],
  tubes: [
  [],
  [],
  [
    "c3",
    "c3",
    "c4",
    "c4"
  ],
  [
    "c0",
    "c0",
    "c0",
    "c0"
  ],
  [
    "c1",
    "c1",
    "c1",
    "c1"
  ],
  [
    "c2",
    "c2",
    "c3",
    "c4"
  ],
  [
    "c2",
    "c2",
    "c3",
    "c4"
  ]
],
  solution: [
  [
    4,
    1
  ],
  [
    4,
    1
  ],
  [
    4,
    1
  ],
  [
    4,
    1
  ],
  [
    3,
    0
  ],
  [
    3,
    0
  ],
  [
    3,
    0
  ],
  [
    3,
    0
  ],
  [
    2,
    4
  ],
  [
    2,
    4
  ],
  [
    5,
    4
  ],
  [
    6,
    4
  ],
  [
    2,
    3
  ],
  [
    2,
    3
  ],
  [
    6,
    3
  ],
  [
    5,
    3
  ],
  [
    6,
    2
  ],
  [
    6,
    2
  ],
  [
    5,
    2
  ],
  [
    5,
    2
  ]
],
};

export default level;
