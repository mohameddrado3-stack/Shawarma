import type { BallSortLevel } from '../types';

const level: BallSortLevel = {
  id: "ball-07",
  order: 7,
  title: "ترتيب متقاطع",
  subtitle: "الألوان بقت أقرب لبعض",
  chapter: "ألوان بتتقابل",
  theme: "theme-lagoon",
  colors: [
  {
    id: "c0",
    label: "وردي",
    value: "#E69BB9"
  },
  {
    id: "c1",
    label: "نعناعي",
    value: "#6FBAB3"
  },
  {
    id: "c2",
    label: "شمسي",
    value: "#EBCB83"
  },
  {
    id: "c3",
    label: "بنفسجي",
    value: "#A58DD1"
  }
],
  tubes: [
  [
    "c3",
    "c3",
    "c3",
    "c3"
  ],
  [
    "c0",
    "c0",
    "c2",
    "c2"
  ],
  [],
  [],
  [
    "c1",
    "c1",
    "c0",
    "c2"
  ],
  [
    "c1",
    "c1",
    "c0",
    "c2"
  ]
],
  solution: [
  [
    0,
    3
  ],
  [
    0,
    3
  ],
  [
    0,
    3
  ],
  [
    0,
    3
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
    1,
    2
  ],
  [
    1,
    2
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
    0
  ],
  [
    4,
    0
  ],
  [
    5,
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
    4,
    1
  ]
],
};

export default level;
