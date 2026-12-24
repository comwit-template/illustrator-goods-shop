"use client";
export * from "./types";
import { create } from "@comwit/state";
import { alerts } from "./model";
import { manageActions } from "./actions/manage";
import type { AlertsState, AlertsActions } from "./types";
export const useAlerts = create<AlertsState, AlertsActions>(alerts, {
  actions: [manageActions],
});
