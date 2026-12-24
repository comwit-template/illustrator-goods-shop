import type { AlertInput } from "@/lib/commerce";
export type { AlertInput };
export interface AlertsAPI {
  /** 알림을 신청해 두고 기다리는 상품 id. 로그인하지 않았으면 비어 있다. */
  mine(): Promise<string[]>;
  /** 다음에 열 때 문자로 한 번 알려 달라고 신청한다. */
  request(input: AlertInput): Promise<void>;
  cancel(productId: string): Promise<void>;
}
