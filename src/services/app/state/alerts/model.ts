import { model, query } from "@comwit/state";
import { alerts as api } from "../source";
import type { AlertsState } from "./types";
export const alerts = model<AlertsState>({
  mine: query<string[], string>({
    initialData: [],
    queryFn: () => api.mine(),
  }),
  isSaving: false,
  error: null,
});
