/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Suspense } from "react";
import { expect, userEvent, within } from "storybook/test";
import DetailLayout from "@/app/(app)/(detail)/layout";
import TopLevelLayout from "@/app/(app)/(top-level)/layout";
import { saleAt, type SaleState } from "@/lib/commerce";
import { DetailScreen } from "@/lib/components/ui/app-screen";
import About from "@/services/app/page/about";
import Cart from "@/services/app/page/cart";
import Preorder from "@/services/app/page/preorder";
import ProductDetail from "@/services/app/page/product-detail";
import Works from "@/services/app/page/works";
import { sampleStore } from "../fixtures";

const meta = {
  title: "쇼핑몰/예약 판매",
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: "/preorder" } },
    apiMock: { data: sampleStore },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Board: Story = {
  name: "진행표",
  render: () => (
    <TopLevelLayout>
      <Preorder />
    </TopLevelLayout>
  ),
};
export const Wall: Story = {
  name: "그림 모음",
  render: () => (
    <TopLevelLayout>
      <Works />
    </TopLevelLayout>
  ),
};
export const Artist: Story = {
  name: "작가",
  render: () => (
    <TopLevelLayout>
      <About />
    </TopLevelLayout>
  ),
};
const pick = (state: SaleState) =>
  sampleStore.products.find(
    (product) => saleAt(product.rounds, Date.now()).state === state,
  )!;
export const MixedCart: Story = {
  name: "바로 보내는 상품과 함께 담기",
  parameters: {
    apiMock: {
      data: {
        ...sampleStore,
        cart: {
          [pick("always").skus[0].id]: 1,
          [pick("open").skus[0].id]: 1,
        },
      },
    },
  },
  render: () => (
    <TopLevelLayout>
      <Cart />
    </TopLevelLayout>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByRole("radio", { name: /한 번에 받기/ }),
    ).toBeChecked();
    await userEvent.click(canvas.getByRole("radio", { name: /나눠 받기/ }));
    await expect(
      await canvas.findByRole("heading", { name: "바로 보내요" }),
    ).toBeVisible();
  },
};
function Detail({ state }: { state: SaleState }) {
  return (
    <DetailLayout>
      <DetailScreen
        fallback="/products"
        title="상품"
        className="shop-product-screen"
      >
        <Suspense>
          <ProductDetail productId={pick(state).id} />
        </Suspense>
      </DetailScreen>
    </DetailLayout>
  );
}
export const Open: Story = {
  name: "주문받는 상품",
  render: () => <Detail state="open" />,
};
export const Closed: Story = {
  name: "마감한 상품과 알림 신청",
  render: () => <Detail state="closed" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByRole("region", { name: "예약 판매 진행표" }),
    ).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "예약하기" })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: /알림 받기/ }));
    const form = within(document.body);
    await userEvent.type(
      await form.findByRole("textbox", { name: /휴대폰 번호/ }),
      "010-0000-0000",
    );
    await userEvent.click(form.getByRole("checkbox"));
    await userEvent.click(form.getByRole("button", { name: "알림 신청하기" }));
    await expect(await canvas.findByText("알림 신청했어요")).toBeVisible();
  },
};
export const Soon: Story = {
  name: "열기 전 상품",
  render: () => <Detail state="soon" />,
};
