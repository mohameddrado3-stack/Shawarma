import type { BallSortLevel } from '../types';

const level: BallSortLevel = {
  id: "ball-04",
  order: 4,
  title: "أربع درجات",
  subtitle: "لون جديد دخل الصورة",
  chapter: "ألوان بتتقابل",
  theme: "theme-orchid",
  colors: [
  {
    id: "c0",
    label: "وردي",
    value: "#E77F8D"
  },
  {
    id: "c1",
    label: "نعناعي",
    value: "#64C5B8"
  },
  {
    id: "c2",
    label: "شمسي",
    value: "#EBC56D"
  },
  {
    id: "c3",
    label: "بنفسجي",
    value: "#8D9FE0"
  }
],
  tubes: [
  [
    "c1",
    "c1",
    "c3",
    "c3"
  ],
  [
    "c2",
    "c2",
    "c2",
    "c2"
  ],
  [],
  [],
  [
    "c0",
    "c0",
    "c0",
    "c1"
  ],
  [
    "c0",
    "c1",
    "c3",
    "c3"
  ]
],
  solution: [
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
    2
  ],
  [
    1,
    2
  ],
  [
    5,
    3
  ],
  [
    5,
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
    1
  ],
  [
    0,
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
    0
  ]
],
};

export default level;
