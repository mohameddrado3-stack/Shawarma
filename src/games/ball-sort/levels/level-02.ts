import type { BallSortLevel } from '../types';

const level: BallSortLevel = {
  id: "ball-02",
  order: 2,
  title: "لون ورا لون",
  subtitle: "خلي عينك على الكرة اللي فوق",
  chapter: "بدايات هادية",
  theme: "theme-lagoon",
  colors: [
  {
    id: "c0",
    label: "وردي",
    value: "#F09D8D"
  },
  {
    id: "c1",
    label: "نعناعي",
    value: "#70BBD0"
  },
  {
    id: "c2",
    label: "شمسي",
    value: "#D2A9DE"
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
    "c2",
    "c0",
    "c1"
  ],
  [
    "c2",
    "c2",
    "c0",
    "c1"
  ]
],
  solution: [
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
    3,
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
    3,
    2
  ],
  [
    3,
    2
  ]
],
};

export default level;
