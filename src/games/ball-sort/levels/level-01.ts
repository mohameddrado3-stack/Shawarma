import type { BallSortLevel } from '../types';

const level: BallSortLevel = {
  id: "ball-01",
  order: 1,
  title: "أول لمّة",
  subtitle: "ثلاث ألوان وبداية هادية",
  chapter: "بدايات هادية",
  theme: "theme-rose",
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
  }
],
  tubes: [
  [],
  [],
  [
    "c0",
    "c0",
    "c1",
    "c1"
  ],
  [
    "c2",
    "c0",
    "c1",
    "c1"
  ],
  [
    "c2",
    "c2",
    "c2",
    "c0"
  ]
],
  solution: [
  [
    3,
    1
  ],
  [
    3,
    1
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
    2,
    0
  ],
  [
    2,
    0
  ],
  [
    4,
    0
  ],
  [
    3,
    0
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
    2
  ],
  [
    3,
    2
  ]
],
};

export default level;
