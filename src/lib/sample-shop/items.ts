/**
 * 견본 상점의 내용. 연결하기 전에는 이 파일을 고치면 화면이 바뀌고, `pnpm seed:catalog` 가 그대로 DB 로 옮긴다.
 * 그림과 사진은 `public/sample/` 에 두고 확장자까지 적는다. 카테고리와 상품의 `id` 는 주소로도 쓰므로 영문 소문자, 숫자, 하이픈만 쓴다.
 */
import type { MakingStep } from "@/lib/commerce";

type Option = { name: string; values: string[] };
type Round = {
  /** 마감한 뒤의 단계를 직접 고를 때. 비우면 날짜를 따라간다. */
  step?: MakingStep;
  /** 진행표에 붙이는 한 줄. */
  note?: string;
  /** 한 사람이 살 수 있는 수와 전체 수. */
  limit?: number;
  total?: number;
};
export type SampleItem = {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  images: string[];
  /** 옵션마다 값을 모두 곱해 SKU 를 만든다. 비우면 옵션 없는 상품 하나다. */
  options?: Option[];
  /** 옵션마다 값이 다르면 옵션 값에 더할 금액을 적는다. */
  extra?: Record<string, number>;
  /** 품절로 보일 옵션 조합. 값을 `/` 로 잇는다. */
  soldOut?: string[];
  /** 옵션 값에 붙이는 색과 사진. */
  swatches?: { value: string; color?: string; image?: string }[];
  scenes?: { image: string; title: string; text: string }[];
  facts?: [name: string, value: string][];
  table?: { title: string; columns: string[]; rows: string[][] };
  /**
   * 예약 판매. 견본은 언제 열어도 살아 있도록 오늘에서 며칠 떨어졌는지로 적는다(-1 은 어제, 0 은 오늘).
   * 10:00 에 열고 23:59 에 닫는다. 실제 날짜로 바꿀 때는 `at` 에 한국 시간을 그대로 적는다.
   * 비우면 늘 팔고 바로 보내는 상품이 된다.
   */
  rounds?: (Round &
    (
      | {
          days: [
            opens: number,
            closes: number,
            prints: number,
            packs: number,
            ships: number,
          ];
        }
      | {
          /** 예: ["2027-03-02 10:00", "2027-03-12 23:59", "2027-03-15", "2027-03-22", "2027-03-25"] */
          at: [
            opens: string,
            closes: string,
            prints: string,
            packs: string,
            ships: string,
          ];
        }
    ))[];
  /** 이 그림을 그린 이야기. */
  memo?: { image?: string; title: string; text: string };
};

/** 그림과 사진의 크기. 여기 없는 파일은 정사각형 상품 사진(880×880)으로 본다. */
export const pictureSizes: Record<string, [width: number, height: number]> = {
  ...Object.fromEntries(
    [1, 2, 3, 4].flatMap((n) => [
      [`night-${n}.webp`, [1536, 800]],
      [`night-${n}-phone.webp`, [1122, 1200]],
    ]),
  ),
  ...Object.fromEntries(
    [
      "rooftop",
      "terminal",
      "fruit-shop",
      "bathhouse",
      "stairs",
      "desk-window",
      "laundry",
      "street-lamp",
      "plant-window",
      "bakery",
      "bicycle",
      "first-bus",
    ].map((id) => [`art-${id}.webp`, [768, 1024]]),
  ),
  ...Object.fromEntries(
    [
      "desk-lamp",
      "desk-wall",
      "desk-window",
      "desk-parcel",
      "desk-paper",
      "desk-pens",
    ].map((id) => [`${id}.webp`, [960, 1200]]),
  ),
  "hand.webp": [1536, 1024],
  "hand-phone.webp": [1120, 1400],
};

export const categories = [
  { id: "postcard", name: "엽서", image: "evening-postcards.webp" },
  { id: "note", name: "노트", image: "stair-note.webp" },
  { id: "poster", name: "포스터", image: "lamp-poster.webp" },
  { id: "sticker", name: "스티커", image: "window-sticker.webp" },
  { id: "tape", name: "마스킹테이프", image: "alley-tape.webp" },
];

const paper: [string, string][] = [
  ["그림", "펜과 볼펜으로 그린 원화를 인쇄"],
  ["만든 곳", "만드는 분이 적는 자리예요."],
];
const posterSizes = {
  title: "크기",
  columns: ["크기", "가로 × 세로", "잘 맞는 액자"],
  rows: [
    ["A3", "297 × 420mm", "A3"],
    ["A2", "420 × 594mm", "A2"],
  ],
};

export const items: SampleItem[] = [
  {
    id: "stair-note",
    name: "계단 골목 노트",
    category: "note",
    price: 8000,
    description:
      "밤 열한 시의 계단 골목을 표지에 담은 얇은 노트예요. 가방에 넣고 다니기 좋은 크기예요.",
    images: ["stair-note.webp", "desk-lamp.webp"],
    options: [{ name: "내지", values: ["무지", "줄"] }],
    memo: {
      image: "art-stairs.webp",
      title: "23:15",
      text: "막차를 놓치고 걸어 올라온 날에 그렸어요. 계단 끝에 가로등이 하나 있어서 거기까지만 가면 됐거든요.\n\n볼펜으로 벽을 채우는 데 꼬박 나흘 걸렸어요.",
    },
    facts: [
      ["크기", "A5, 148 × 210mm"],
      ["쪽수", "64쪽, 실로 묶음"],
      ["종이", "표지 250g, 내지 90g 미색"],
      ...paper,
    ],
  },
  {
    id: "lamp-poster",
    name: "가로등 포스터",
    category: "poster",
    price: 15000,
    description:
      "불빛 자리만 비워 두고 나머지를 볼펜으로 채운 포스터예요. 말아서 지관에 넣어 보내요.",
    images: ["lamp-poster.webp", "desk-wall.webp"],
    options: [{ name: "크기", values: ["A3", "A2"] }],
    extra: { A2: 9000 },
    memo: {
      image: "art-street-lamp.webp",
      title: "02:40",
      text: "담장 너머로 감나무가 보이는 집이에요. 가로등이 켜진 자리에는 아무것도 그리지 않았어요. 빛은 종이가 다 했어요.",
    },
    facts: [["종이", "매트지 200g"], ...paper],
    table: posterSizes,
  },
  {
    id: "evening-postcards",
    name: "저녁 엽서 세트",
    category: "postcard",
    price: 9000,
    description:
      "빨래 걷는 옥상, 버스 종점, 과일 가게, 목욕탕 굴뚝. 해가 진 뒤의 네 장이에요.",
    images: ["evening-postcards.webp", "desk-window.webp"],
    memo: {
      image: "art-rooftop.webp",
      title: "18:40",
      text: "옥상에서 빨래를 걷다 보면 동네가 한 줄로 보여요. 이 네 장은 그 줄을 왼쪽부터 떼어 낸 거예요.",
    },
    facts: [
      ["구성", "엽서 4장, 종이 봉투"],
      ["크기", "105 × 148mm"],
      ["종이", "미색 300g, 뒷면에 쓰기 좋은 무광"],
      ...paper,
    ],
  },
  {
    id: "window-sticker",
    name: "창문 스티커",
    category: "sticker",
    price: 4500,
    description: "불 켜진 창문 열두 개를 모은 스티커 한 장이에요.",
    images: ["window-sticker.webp"],
    memo: {
      image: "art-desk-window.webp",
      title: "00:30",
      text: "늦게까지 불이 켜진 창문을 세어 본 적이 있어요. 열두 개였어요. 그대로 한 장에 넣었어요.",
    },
    facts: [
      ["구성", "1장, 창문 12개"],
      ["크기", "100 × 150mm"],
      ["재질", "반투명 종이, 손으로 떼는 칼선"],
      ...paper,
    ],
  },
  {
    id: "alley-tape",
    name: "골목 마스킹테이프",
    category: "tape",
    price: 4500,
    description:
      "집들이 끊기지 않고 이어지는 테이프예요. 50cm마다 같은 그림이 다시 나와요.",
    images: ["alley-tape.webp", "desk-parcel.webp"],
    facts: [["크기", "폭 20mm, 길이 7m"], ["무늬 길이", "50cm"], ...paper],
  },
  {
    id: "desk-note",
    name: "이층 책상 노트",
    category: "note",
    price: 11000,
    description:
      "이층 창가 책상을 그린 도톰한 노트예요. 펼치면 끝까지 평평하게 눕혀져요.",
    images: ["desk-note.webp", "desk-paper.webp"],
    options: [{ name: "내지", values: ["무지", "모눈"] }],
    memo: {
      image: "art-desk-window.webp",
      title: "00:30",
      text: "제 책상이에요. 노트가 쌓이면 새 노트를 사고 싶어지고, 새 노트를 사면 또 쌓여요.",
    },
    facts: [
      ["크기", "B6, 128 × 182mm"],
      ["쪽수", "144쪽, 사철 제본"],
      ["종이", "내지 80g 미색"],
      ...paper,
    ],
  },
  {
    id: "midnight-postcards",
    name: "한밤 엽서 세트",
    category: "postcard",
    price: 9000,
    description:
      "계단 골목, 이층 책상, 세탁소, 가로등. 자정을 넘긴 네 장이에요.",
    images: ["midnight-postcards.webp", "desk-window.webp"],
    memo: {
      image: "art-laundry.webp",
      title: "01:20",
      text: "네 장 모두 파란 볼펜을 가장 많이 쓴 그림이에요. 한 자루를 다 쓰고 새 심으로 바꿨어요.",
    },
    facts: [
      ["구성", "엽서 4장, 종이 봉투"],
      ["크기", "105 × 148mm"],
      ["종이", "미색 300g"],
      ...paper,
    ],
  },
  {
    id: "chimney-poster",
    name: "목욕탕 포스터",
    category: "poster",
    price: 15000,
    description: "동네에서 가장 키가 큰 굴뚝이에요. 세로로 긴 벽에 잘 맞아요.",
    images: ["chimney-poster.webp", "desk-wall.webp"],
    options: [{ name: "크기", values: ["A3", "A2"] }],
    extra: { A2: 9000 },
    memo: {
      image: "art-bathhouse.webp",
      title: "22:00",
      text: "마지막 손님이 나가고 물을 빼는 시간이에요. 굴뚝에서 김이 가늘게 올라와요.",
    },
    facts: [["종이", "매트지 200g"], ...paper],
    table: posterSizes,
  },
  {
    id: "pots-sticker",
    name: "화분 스티커",
    category: "sticker",
    price: 4500,
    description: "골목에 내놓은 화분 열 개를 모은 스티커예요.",
    images: ["pots-sticker.webp", "desk-pens.webp"],
    memo: {
      image: "art-plant-window.webp",
      title: "03:10",
      text: "이 집은 창문이 온통 잎이에요. 사람은 한 번도 못 봤는데 화분은 늘 물이 촉촉해요.",
    },
    facts: [
      ["구성", "1장, 화분 10개"],
      ["크기", "100 × 150mm"],
      ["재질", "반투명 종이, 손으로 떼는 칼선"],
      ...paper,
    ],
  },
  {
    id: "laundry-postcard",
    name: "세탁소 엽서",
    category: "postcard",
    price: 2500,
    description: "한 장씩 고르고 싶은 분을 위한 낱장 엽서예요.",
    images: ["laundry-postcard.webp", "desk-window.webp"],
    memo: {
      image: "art-laundry.webp",
      title: "01:20",
      text: "주인은 퇴근했고 셔츠만 줄지어 있어요. 셔츠마다 어깨가 조금씩 달라요.",
    },
    facts: [["크기", "105 × 148mm"], ["종이", "미색 300g"], ...paper],
  },
  {
    id: "long-night-poster",
    name: "긴 밤 포스터",
    category: "poster",
    price: 38000,
    description:
      "저녁부터 새벽까지 이어 그린 동네를 한 장에 담았어요. 가로 120cm라 책상 위 벽을 다 채워요.",
    images: ["long-night-poster.webp"],
    rounds: [{ days: [-3, 9, 12, 18, 21], limit: 2 }],
    memo: {
      image: "hand.webp",
      title: "그리는 데 다섯 달",
      text: "종이를 이어 붙이면서 그렸어요. 왼쪽 끝은 여섯 시 사십 분이고 오른쪽 끝은 첫차가 오는 시간이에요.\n\n길어서 한 번에 찍어 두지 않고 주문받은 만큼만 인쇄해요.",
    },
    facts: [
      ["크기", "1200 × 200mm"],
      ["종이", "면이 섞인 미색 250g"],
      ["포장", "지름 8cm 지관"],
      ...paper,
    ],
  },
  {
    id: "dawn-diary",
    name: "새벽 일기장",
    category: "note",
    price: 24000,
    description:
      "날짜 칸이 없는 하루 한 쪽 일기장이에요. 천으로 싼 표지에 첫차 그림을 붙였어요.",
    images: ["dawn-diary.webp"],
    rounds: [{ days: [-6, 5, 8, 15, 18] }],
    memo: {
      image: "art-first-bus.webp",
      title: "05:20",
      text: "저는 늦게 자는 날에만 일기를 써요. 그래서 날짜 칸을 뺐어요. 비워 둔 날이 보이면 쓰기 싫어지더라고요.\n\n시간을 적는 자리만 맨 위에 작게 남겼어요.",
    },
    facts: [
      ["크기", "A5, 148 × 210mm"],
      ["쪽수", "384쪽, 사철 제본"],
      ["표지", "면 천, 그림 붙임"],
      ["종이", "내지 70g 미색"],
      ...paper,
    ],
  },
  {
    id: "dawn-postcards",
    name: "새벽 엽서 세트",
    category: "postcard",
    price: 9000,
    description:
      "화분 창문, 첫 빵, 자전거, 첫차. 해가 뜨기 직전의 네 장이에요.",
    images: ["dawn-postcards.webp", "desk-window.webp"],
    rounds: [{ days: [4, 14, 17, 22, 25] }],
    memo: {
      image: "art-bakery.webp",
      title: "04:00",
      text: "빵집이 제일 먼저 불을 켜요. 이 시간에 깨어 있으면 하루가 끝난 건지 시작한 건지 헷갈려요.",
    },
    facts: [
      ["구성", "엽서 4장, 종이 봉투"],
      ["크기", "105 × 148mm"],
      ["종이", "미색 300g"],
      ...paper,
    ],
  },
  {
    id: "first-bus-poster",
    name: "첫차 포스터",
    category: "poster",
    price: 18000,
    description:
      "멀리 다리를 건너는 첫차예요. 해가 뜨기 전의 하늘을 넓게 비워 뒀어요.",
    images: ["first-bus-poster.webp"],
    options: [{ name: "크기", values: ["A3", "A2"] }],
    extra: { A2: 9000 },
    rounds: [
      {
        days: [-20, -8, -4, 5, 8],
        note: "파란색을 한 번 더 맞추고 인쇄를 시작했어요.",
      },
    ],
    memo: {
      image: "art-first-bus.webp",
      title: "05:20",
      text: "버스에는 아무도 타지 않았어요. 해는 짧은 선을 둥글게 모아서 그렸고, 가까이서 보면 해가 아니라 선만 보여요.",
    },
    facts: [["종이", "매트지 200g"], ...paper],
    table: posterSizes,
  },
  {
    id: "night-things-sticker",
    name: "밤의 물건 스티커",
    category: "sticker",
    price: 6000,
    description:
      "의자, 스탠드, 자전거, 우편함. 밤에만 눈에 띄는 물건을 두 장에 모았어요.",
    images: ["night-things-sticker.webp"],
    rounds: [{ days: [-27, -14, -10, -1, 3] }],
    memo: {
      image: "art-bicycle.webp",
      title: "04:50",
      text: "자전거는 늘 같은 벽에 기대 있어요. 짐칸에 실린 것만 날마다 달라요.",
    },
    facts: [
      ["구성", "2장, 물건 10개"],
      ["크기", "100 × 150mm"],
      ["재질", "반투명 종이, 손으로 떼는 칼선"],
      ...paper,
    ],
  },
  {
    id: "window-tape",
    name: "창문 마스킹테이프",
    category: "tape",
    price: 5000,
    description:
      "불 켜진 창문이 띄엄띄엄 이어지는 테이프예요. 편지 봉투를 닫을 때 써 보세요.",
    images: ["window-tape.webp"],
    rounds: [{ days: [-34, -21, -17, -6, -1] }],
    facts: [["크기", "폭 15mm, 길이 7m"], ["무늬 길이", "40cm"], ...paper],
  },
];

/**
 * 홈 맨 위의 긴 그림. 왼쪽부터 차례로 이어진다. `phone` 은 휴대폰에서 나오는 세로 그림이다.
 * `spots` 는 창문에 놓은 상품이다. 자리는 그림의 왼쪽 위에서 잰 퍼센트로 [상품, PC 가로, PC 세로, 휴대폰 가로, 휴대폰 세로] 순서다.
 */
export const banners: {
  image: string;
  phone: string;
  alt: string;
  title: string;
  text: string;
  category?: string;
  product?: string;
  spots: [
    product: string,
    x: number,
    y: number,
    phoneX?: number,
    phoneY?: number,
  ][];
}[] = [
  {
    image: "night-1.webp",
    phone: "night-1-phone.webp",
    alt: "저녁, 옥상에 빨래가 널린 집과 과일 가게가 있는 골목",
    title: "18:40",
    text: "빨래를 걷는 시간",
    category: "postcard",
    spots: [
      ["evening-postcards", 40.5, 80, 27.7, 81],
      ["chimney-poster", 64, 58, 76.8, 58],
    ],
  },
  {
    image: "night-2.webp",
    phone: "night-2-phone.webp",
    alt: "밤, 굴뚝이 높은 목욕탕과 계단 골목",
    title: "22:00",
    text: "목욕탕이 문을 닫는 시간",
    category: "poster",
    spots: [
      ["lamp-poster", 62, 57, 40.3, 59],
      ["window-sticker", 87.5, 82, 85, 82],
    ],
  },
  {
    image: "night-3.webp",
    phone: "night-3-phone.webp",
    alt: "한밤, 이층 창문에만 불이 켜진 어두운 집들",
    title: "01:20",
    text: "창문 몇 개만 깨어 있는 시간",
    category: "note",
    spots: [
      ["desk-note", 38.3, 65, 18.5, 65],
      ["laundry-postcard", 58.8, 82, 47, 81],
      ["alley-tape", 84.6, 68, 83.6, 68],
    ],
  },
  {
    image: "night-4.webp",
    phone: "night-4-phone.webp",
    alt: "새벽, 불을 켠 빵집과 첫차가 선 정류장",
    title: "05:20",
    text: "첫차가 오는 시간",
    product: "dawn-diary",
    spots: [
      ["dawn-postcards", 15, 64, 20.6, 65],
      ["dawn-diary", 86, 87],
    ],
  },
];

export const sections: { title: string; image?: string; items: string[] }[] = [
  {
    title: "새로 나온 것",
    items: [
      "stair-note",
      "lamp-poster",
      "evening-postcards",
      "window-sticker",
      "alley-tape",
      "desk-note",
      "midnight-postcards",
      "chimney-poster",
      "pots-sticker",
      "laundry-postcard",
    ],
  },
];

/** 그림 모음. 저녁에서 새벽 순서로 걸었다. */
export const artworks: {
  image: string;
  hour: string;
  title: string;
  text: string;
  items: string[];
}[] = [
  {
    image: "art-rooftop.webp",
    hour: "18:40",
    title: "옥상 빨래",
    text: "바람이 없는 날이라 빨래가 반듯해요.",
    items: ["evening-postcards"],
  },
  {
    image: "art-terminal.webp",
    hour: "19:30",
    title: "버스 종점",
    text: "버스가 쉬는 동안 벤치도 비어 있어요.",
    items: ["evening-postcards"],
  },
  {
    image: "art-fruit-shop.webp",
    hour: "21:10",
    title: "과일 가게",
    text: "전구 하나만 남기고 셔터를 반쯤 내렸어요.",
    items: ["evening-postcards"],
  },
  {
    image: "art-bathhouse.webp",
    hour: "22:00",
    title: "목욕탕 굴뚝",
    text: "마지막 김이 가늘게 올라가요.",
    items: ["chimney-poster", "evening-postcards"],
  },
  {
    image: "art-stairs.webp",
    hour: "23:15",
    title: "계단 골목",
    text: "가로등까지만 올라가면 돼요.",
    items: ["stair-note", "midnight-postcards"],
  },
  {
    image: "art-desk-window.webp",
    hour: "00:30",
    title: "이층 책상",
    text: "제 자리예요. 의자는 잠깐 비웠어요.",
    items: ["desk-note", "midnight-postcards"],
  },
  {
    image: "art-laundry.webp",
    hour: "01:20",
    title: "세탁소",
    text: "셔츠마다 어깨가 조금씩 달라요.",
    items: ["laundry-postcard", "midnight-postcards"],
  },
  {
    image: "art-street-lamp.webp",
    hour: "02:40",
    title: "가로등",
    text: "빛은 그리지 않고 비워 뒀어요.",
    items: ["lamp-poster", "midnight-postcards"],
  },
  {
    image: "art-plant-window.webp",
    hour: "03:10",
    title: "화분 창문",
    text: "창문이 온통 잎인 집이에요.",
    items: ["pots-sticker", "dawn-postcards"],
  },
  {
    image: "art-bakery.webp",
    hour: "04:00",
    title: "첫 빵",
    text: "골목에서 제일 먼저 불을 켜요.",
    items: ["dawn-postcards"],
  },
  {
    image: "art-bicycle.webp",
    hour: "04:50",
    title: "자전거",
    text: "늘 같은 벽에 기대 있어요.",
    items: ["night-things-sticker", "dawn-postcards"],
  },
  {
    image: "art-first-bus.webp",
    hour: "05:20",
    title: "첫차",
    text: "이제 자러 갈 시간이에요.",
    items: ["first-bus-poster", "dawn-diary"],
  },
];

/** 작가 소개. 실제 사람이 아니다. */
export const creator = {
  name: "이서",
  headline: "모두 잠든 시간에 그려요.",
  text: "낮에는 전화도 오고 택배도 와서 선이 자꾸 끊겨요. 그래서 밤 열한 시쯤 스탠드를 켜고 앉아요. 새벽까지 창문 서너 개를 그리면 잘한 날이에요.\n\n0.2mm 펜으로 테두리를 긋고 파란 볼펜으로 어두운 곳을 채워요. 불 켜진 창문은 칠하지 않아요. 종이를 그대로 두면 밤에 그 자리만 밝아 보이더라고요.\n\n인쇄부터 포장까지 혼자 해요. 새로 만드는 것은 먼저 주문을 받고 그만큼만 찍어요. 어디까지 왔는지는 예약 판매 화면에 적어 둘게요.",
  image: "hand.webp",
  phone: "hand-phone.webp",
  second: "desk-lamp.webp",
  links: [{ label: "Instagram", url: "https://www.instagram.com/" }],
};

export const detailNotice =
  "견본 상품이에요. 그림, 사진, 값, 재고를 실제 상품으로 바꿔 주세요.";
