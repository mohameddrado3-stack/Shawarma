import type { BallSortLevel } from '../types';

const level: BallSortLevel = {
  id: "ball-05",
  order: 5,
  title: "الممر الهادئ",
  subtitle: "رتّبي الطبقات واحدة واحدة",
  chapter: "ألوان بتتقابل",
  theme: "theme-rose",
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
  }
],
  tubes: [
  [],
  [
    "c3",
    "c3",
    "c3",
    "c3"
  ],
  [
    "c1",
    "c1",
    "c0",
    "c0"
  ],
  [],
  [
    "c2",
    "c1",
    "c0",
    "c0"
  ],
  [
    "c2",
    "c2",
    "c2",
    "c1"
  ]
],
  solution: [
  [
    1,
    3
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
    1,
    3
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
    2,
    0
  ],
  [
    2,
    0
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
