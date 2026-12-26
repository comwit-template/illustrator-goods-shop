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

const paper: [string, string][] = [["그림", "펜과 볼펜으로 그린 원화를 인쇄"]];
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
      "무지와 줄 중에서 내지를 고르는 A5 노트입니다. 미색 종이 64쪽을 실로 묶었습니다.",
    images: ["stair-note.webp", "desk-lamp.webp"],
    options: [{ name: "내지", values: ["무지", "줄"] }],
    memo: {
      image: "art-stairs.webp",
      title: "23:15",
      text: "23시 15분의 계단 골목은 한밤 엽서 세트에서도 만날 수 있어요.",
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
      "A3와 A2 두 크기로 인쇄한 무광 포스터입니다. 돌돌 말아 지관에 넣어 보냅니다.",
    images: ["lamp-poster.webp", "desk-wall.webp"],
    options: [{ name: "크기", values: ["A3", "A2"] }],
    extra: { A2: 9000 },
    memo: {
      image: "art-street-lamp.webp",
      title: "02:40",
      text: "가로등 아래만 잉크를 입히지 않았어요. 그 자리에 종이 빛이 그대로 남아요.",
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
      "옥상 빨래부터 목욕탕 굴뚝까지, 저녁 골목을 그린 엽서 4장과 종이 봉투를 담았습니다.",
    images: ["evening-postcards.webp", "desk-window.webp"],
    memo: {
      image: "art-rooftop.webp",
      title: "18:40",
      text: "18시 40분 옥상 빨래, 19시 30분 버스 종점, 21시 10분 과일 가게, 22시 목욕탕 굴뚝 순서예요.",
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
    description:
      "반투명 종이 한 장에 창문 12개를 담았습니다. 칼선을 따라 하나씩 떼어 쓸 수 있습니다.",
    images: ["window-sticker.webp"],
    memo: {
      image: "art-desk-window.webp",
      title: "00:30",
      text: "이층 책상 그림에서처럼, 불이 켜진 창문은 종이 빛을 남겨 두었어요.",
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
      "폭 20mm, 길이 7m의 마스킹테이프입니다. 골목 그림이 50cm마다 반복됩니다.",
    images: ["alley-tape.webp", "desk-parcel.webp"],
    facts: [["크기", "폭 20mm, 길이 7m"], ["무늬 길이", "50cm"], ...paper],
  },
  {
    id: "desk-note",
    name: "이층 책상 노트",
    category: "note",
    price: 11000,
    description:
      "펼치면 평평하게 놓이는 B6 노트입니다. 144쪽의 미색 내지는 무지와 모눈 중에서 고를 수 있습니다.",
    images: ["desk-note.webp", "desk-paper.webp"],
    options: [{ name: "내지", values: ["무지", "모눈"] }],
    memo: {
      image: "art-desk-window.webp",
      title: "00:30",
      text: "한밤 엽서 세트의 이층 책상을 노트 표지에도 담았어요.",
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
      "계단 골목과 이층 책상, 세탁소, 가로등을 그린 엽서 4장에 종이 봉투를 더했습니다.",
    images: ["midnight-postcards.webp", "desk-window.webp"],
    memo: {
      image: "art-laundry.webp",
      title: "01:20",
      text: "23시 15분 계단 골목에서 시작해 자정을 지나 2시 40분 가로등까지 이어집니다.",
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
    description:
      "목욕탕 굴뚝을 세로로 길게 그린 포스터입니다. A3와 A2 두 크기 중에서 고를 수 있습니다.",
    images: ["chimney-poster.webp", "desk-wall.webp"],
    options: [{ name: "크기", values: ["A3", "A2"] }],
    extra: { A2: 9000 },
    memo: {
      image: "art-bathhouse.webp",
      title: "22:00",
      text: "저녁 엽서 세트의 마지막 장을 큰 판형으로도 볼 수 있어요.",
    },
    facts: [["종이", "매트지 200g"], ...paper],
    table: posterSizes,
  },
  {
    id: "pots-sticker",
    name: "화분 스티커",
    category: "sticker",
    price: 4500,
    description: "골목 화분 10개를 하나씩 떼어 쓰는 반투명 종이 스티커입니다.",
    images: ["pots-sticker.webp", "desk-pens.webp"],
    memo: {
      image: "art-plant-window.webp",
      title: "03:10",
      text: "화분이 가득한 창문은 새벽 엽서 세트의 첫 장에도 나와요.",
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
    description:
      "세탁소 그림만 낱장으로 고를 수 있습니다. 미색 종이에 105 × 148mm 크기로 인쇄했습니다.",
    images: ["laundry-postcard.webp", "desk-window.webp"],
    memo: {
      image: "art-laundry.webp",
      title: "01:20",
      text: "한밤 엽서 세트의 세 번째 그림입니다.",
    },
    facts: [["크기", "105 × 148mm"], ["종이", "미색 300g"], ...paper],
  },
  {
    id: "long-night-poster",
    name: "긴 밤 포스터",
    category: "poster",
    price: 38000,
    description:
      "저녁부터 새벽까지 한 동네를 이어 그린 가로 120cm 포스터입니다. 주문 수량만큼 인쇄해 지관에 담아 보냅니다.",
    images: ["long-night-poster.webp"],
    rounds: [{ days: [-3, 9, 12, 18, 21], limit: 2 }],
    memo: {
      image: "night-1.webp",
      title: "18:40 — 05:20",
      text: "왼쪽 끝은 저녁 6시 40분, 오른쪽 끝은 첫차가 오는 새벽 5시 20분이에요.",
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
      "원하는 날부터 하루 한 쪽씩 쓰는 일기장입니다. 날짜는 인쇄하지 않고, 면으로 감싼 표지에 첫차 그림을 붙였습니다.",
    images: ["dawn-diary.webp"],
    rounds: [{ days: [-6, 5, 8, 15, 18] }],
    memo: {
      image: "art-first-bus.webp",
      title: "05:20",
      text: "쪽마다 맨 위에 시간을 적는 작은 칸이 있어요. 며칠을 건너뛰어도 다음 쪽부터 이어 쓰면 됩니다.",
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
      "화분 창문부터 첫차까지, 새벽 골목을 그린 엽서 4장과 종이 봉투를 담았습니다.",
    images: ["dawn-postcards.webp", "desk-window.webp"],
    rounds: [{ days: [4, 14, 17, 22, 25] }],
    memo: {
      image: "art-bakery.webp",
      title: "04:00",
      text: "3시 10분 화분 창문, 4시 첫 빵, 4시 50분 자전거, 5시 20분 첫차 순서예요.",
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
      "첫차가 다리를 건너는 새벽을 매트지에 인쇄합니다. 크기는 A3와 A2 두 가지입니다.",
    images: ["first-bus-poster.webp"],
    options: [{ name: "크기", values: ["A3", "A2"] }],
    extra: { A2: 9000 },
    rounds: [
      {
        days: [-20, -8, -4, 5, 8],
        note: "파란색을 다시 맞춰 인쇄를 시작했습니다.",
      },
    ],
    memo: {
      image: "art-first-bus.webp",
      title: "05:20",
      text: "둥근 해를 짧은 선으로 그렸어요. 같은 그림을 새벽 일기장 표지와 새벽 엽서 세트에도 담았습니다.",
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
      "의자, 스탠드, 자전거, 우편함 등 물건 10종을 반투명 종이 스티커 두 장에 담았습니다.",
    images: ["night-things-sticker.webp"],
    rounds: [{ days: [-27, -14, -10, -1, 3] }],
    memo: {
      image: "art-bicycle.webp",
      title: "04:50",
      text: "자전거 그림은 새벽 엽서 세트의 세 번째 장에서도 볼 수 있어요.",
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
      "편지 봉투에 붙이기 좋은 폭 15mm 마스킹테이프입니다. 창문 그림이 40cm마다 반복됩니다.",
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
    title: "새로 나온 상품",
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
    text: "한밤 엽서 세트의 두 번째 그림.",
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
    text: "새벽 엽서 세트의 마지막 장.",
    items: ["first-bus-poster", "dawn-diary"],
  },
];

/** 작가 소개. 실제 사람이 아니다. */
export const creator = {
  name: "이서",
  headline: "모두 잠든 시간에 그려요.",
  text: "저녁 6시 40분 옥상 빨래부터 새벽 5시 20분 첫차까지, 동네의 밤을 열두 장에 그렸어요. 네 장씩 묶어 저녁, 한밤, 새벽 엽서 세트로 만들었습니다.\n\n0.2mm 펜으로 윤곽을 긋고 파란 볼펜으로 어두운 곳을 채워요. 불 켜진 창문은 종이 빛을 그대로 남겨 둡니다.\n\n예약 상품은 주문 수량에 맞춰 인쇄합니다. 예약 판매에서 상품별 인쇄와 포장 일정, 발송 예정일을 확인할 수 있습니다.",
  image: "",
  phone: "",
  second: "desk-lamp.webp",
  links: [],
};

export const detailNotice = "";
