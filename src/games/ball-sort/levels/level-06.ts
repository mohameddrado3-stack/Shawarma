import type { BallSortLevel } from '../types';

const level: BallSortLevel = {
  id: "ball-06",
  order: 6,
  title: "نص الصورة",
  subtitle: "بصي للأنابيب قبل ما تنقلي",
  chapter: "ألوان بتتقابل",
  theme: "theme-meadow",
  colors: [
  {
    id: "c0",
    label: "وردي",
    value: "#EB8D93"
  },
  {
    id: "c1",
    label: "نعناعي",
    value: "#78C6C9"
  },
  {
    id: "c2",
    label: "شمسي",
    value: "#DCC17A"
  },
  {
    id: "c3",
    label: "بنفسجي",
    value: "#9C93DB"
  }
],
  tubes: [
  [
    "c3",
    "c3",
    "c3",
    "c3"
  ],
  [],
  [
    "c0",
    "c0",
    "c1",
    "c1"
  ],
  [],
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
    2,
    1
  ],
  [
    2,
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
    2,
    0
  ],
  [
    2,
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
    2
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
  ]
],
};

export default level;
