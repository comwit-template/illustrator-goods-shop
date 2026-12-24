import type { AlertsAPI } from "@/services/app/api/alerts";
import { mockApi } from "../runtime";
export const alerts = {
  mine: mockApi<AlertsAPI["mine"]>((db) => db.alerts),
  request: mockApi<AlertsAPI["request"]>((db, input) => {
    db.alerts.push(input.productId);
  }),
  cancel: mockApi<AlertsAPI["cancel"]>((db, productId) => {
    db.alerts = db.alerts.filter((id) => id !== productId);
  }),
} satisfies AlertsAPI;
