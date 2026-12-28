import type { BallSortLevel } from '../types';

const level: BallSortLevel = {
  id: "ball-09",
  order: 9,
  title: "ألوان الحديقة",
  subtitle: "خمس مجموعات محتاجة تركيز",
  chapter: "حديقة الألوان",
  theme: "theme-meadow",
  colors: [
  {
    id: "c0",
    label: "وردي",
    value: "#D984A6"
  },
  {
    id: "c1",
    label: "نعناعي",
    value: "#80C5AC"
  },
  {
    id: "c2",
    label: "شمسي",
    value: "#E6B878"
  },
  {
    id: "c3",
    label: "بنفسجي",
    value: "#9298D0"
  },
  {
    id: "c4",
    label: "سماوي",
    value: "#78B6D5"
  }
],
  tubes: [
  [],
  [],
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
    "c3",
    "c3",
    "c2",
    "c2"
  ],
  [
    "c4",
    "c3",
    "c2",
    "c2"
  ],
  [
    "c4",
    "c4",
    "c4",
    "c3"
  ]
],
  solution: [
  [
    2,
    0
  ],
  [
    2,
    0
  ],
  [
    2,
    0
  ],
  [
    2,
    0
  ],
  [
    3,
    1
  ],
  [
    3,
    1
  ],
  [
    3,
    1
  ],
  [
    3,
    1
  ],
  [
    5,
    2
  ],
  [
    5,
    2
  ],
  [
    4,
    2
  ],
  [
    4,
    2
  ],
  [
    4,
    3
  ],
  [
    4,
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
    4
  ],
  [
    6,
    4
  ],
  [
    6,
    4
  ],
  [
    5,
    4
  ]
],
};

export default level;
