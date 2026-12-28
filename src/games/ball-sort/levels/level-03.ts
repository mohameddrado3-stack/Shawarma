import type { BallSortLevel } from '../types';

const level: BallSortLevel = {
  id: "ball-03",
  order: 3,
  title: "تداخل بسيط",
  subtitle: "كل نقلة هتفتحلك مساحة",
  chapter: "بدايات هادية",
  theme: "theme-citrus",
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
  }
],
  tubes: [
  [
    "c1",
    "c1",
    "c2",
    "c2"
  ],
  [],
  [],
  [
    "c0",
    "c0",
    "c1",
    "c2"
  ],
  [
    "c0",
    "c0",
    "c1",
    "c2"
  ]
],
  solution: [
  [
    0,
    2
  ],
  [
    0,
    2
  ],
  [
    4,
    2
  ],
  [
    3,
    2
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
    4,
    1
  ],
  [
    3,
    1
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
    3,
    0
  ],
  [
    3,
    0
  ]
],
};

export default level;
