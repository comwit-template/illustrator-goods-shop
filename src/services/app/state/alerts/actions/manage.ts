import { action } from "@comwit/state";
import { mutate } from "@/lib/commerce-state";
import type { AlertInput } from "@/services/app/api/alerts";
import { alerts as api } from "../../source";
import { alerts } from "../model";
import type { AlertsActions } from "../types";
export const manageActions = action<AlertsActions>(({ state }) => {
  class ManageActions {
    private model = state(alerts);
    async request(input: AlertInput) {
      let done = false;
      await mutate(this.model, async () => {
        await api.request(input);
        await this.model.mine.refetch();
        done = true;
      });
      return done;
    }
    async cancel(productId: string) {
      await mutate(this.model, async () => {
        await api.cancel(productId);
        await this.model.mine.refetch();
      });
    }
  }
  return new ManageActions();
});
