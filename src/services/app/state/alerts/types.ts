import type { Query } from "@comwit/state";
import type { AlertInput } from "@/services/app/api/alerts";
export type AlertsState = {
  /** 인자는 손님 id. 로그인이 바뀌면 다시 읽는다. */
  mine: Query<string[], string>;
  isSaving: boolean;
  error: string | null;
};
export type AlertsActions = {
  /** 신청했으면 true. 실패하면 error 에 이유가 남는다. */
  request(input: AlertInput): Promise<boolean>;
  cancel(productId: string): Promise<void>;
};
