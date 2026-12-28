import type { BallSortLevel } from '../types';

const level: BallSortLevel = {
  id: "ball-21",
  order: 21,
  title: "سماء بعيدة",
  subtitle: "كل طبقة ليها ترتيب",
  chapter: "الترتيب الكبير",
  theme: "theme-night",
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
  },
  {
    id: "c4",
    label: "سماوي",
    value: "#80A6D7"
  },
  {
    id: "c5",
    label: "خوخي",
    value: "#F19A81"
  }
],
  tubes: [
  [
    "c1",
    "c1",
    "c3",
    "c5"
  ],
  [
    "c3",
    "c3",
    "c5",
    "c5"
  ],
  [
    "c1",
    "c1",
    "c3",
    "c5"
  ],
  [],
  [
    "c2",
    "c2",
    "c0",
    "c0"
  ],
  [],
  [
    "c4",
    "c4",
    "c4",
    "c2"
  ],
  [
    "c4",
    "c2",
    "c0",
    "c0"
  ]
],
  solution: [
  [
    0,
    5
  ],
  [
    2,
    5
  ],
  [
    1,
    5
  ],
  [
    1,
    5
  ],
  [
    1,
    3
  ],
  [
    1,
    3
  ],
  [
    0,
    3
  ],
  [
    2,
    3
  ],
  [
    0,
    1
  ],
  [
    0,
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
    7,
    0
  ],
  [
    7,
    0
  ],
  [
    4,
    0
  ],
  [
    4,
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
    7,
    2
  ],
  [
    6,
    2
  ],
  [
    7,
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
    6,
    4
  ]
],
};

export default level;
