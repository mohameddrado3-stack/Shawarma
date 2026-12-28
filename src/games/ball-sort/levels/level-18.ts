import type { BallSortLevel } from '../types';

const level: BallSortLevel = {
  id: "ball-18",
  order: 18,
  title: "ميزان الألوان",
  subtitle: "كل لون محتاج مساحة مؤقتة",
  chapter: "ليالي متشابكة",
  theme: "theme-meadow",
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
  },
  {
    id: "c4",
    label: "سماوي",
    value: "#B995D9"
  },
  {
    id: "c5",
    label: "خوخي",
    value: "#94C88D"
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
    "c5"
  ],
  [
    "c5",
    "c5",
    "c4",
    "c4"
  ],
  [
    "c2",
    "c5",
    "c4",
    "c4"
  ],
  [],
  [],
  [
    "c0",
    "c0",
    "c1",
    "c3"
  ],
  [
    "c0",
    "c0",
    "c1",
    "c3"
  ]
],
  solution: [
  [
    3,
    4
  ],
  [
    3,
    4
  ],
  [
    2,
    4
  ],
  [
    2,
    4
  ],
  [
    2,
    5
  ],
  [
    2,
    5
  ],
  [
    3,
    5
  ],
  [
    1,
    5
  ],
  [
    3,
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
    7,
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
    6,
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
    7,
    1
  ],
  [
    6,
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
    6,
    0
  ],
  [
    6,
    0
  ]
],
};

export default level;
