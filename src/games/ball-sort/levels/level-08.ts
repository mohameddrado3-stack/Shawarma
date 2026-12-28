import type { BallSortLevel } from '../types';

const level: BallSortLevel = {
  id: "ball-08",
  order: 8,
  title: "دوائر متشابكة",
  subtitle: "اختاري المساحة الصح",
  chapter: "ألوان بتتقابل",
  theme: "theme-sunset",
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
  }
],
  tubes: [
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
    "c3",
    "c3"
  ],
  [],
  [
    "c2",
    "c2",
    "c1",
    "c3"
  ],
  [
    "c2",
    "c2",
    "c1",
    "c3"
  ]
],
  solution: [
  [
    1,
    0
  ],
  [
    1,
    0
  ],
  [
    1,
    0
  ],
  [
    1,
    0
  ],
  [
    5,
    3
  ],
  [
    4,
    3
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
    2,
    1
  ],
  [
    2,
    1
  ],
  [
    5,
    1
  ],
  [
    4,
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
  ]
],
};

export default level;
