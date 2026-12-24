import { resolveActions } from "@/lib/utils";
export * from "./types";
import { mine } from "./actions/mine";
import { request } from "./actions/request";
import { cancel } from "./actions/cancel";
export const alerts = resolveActions({ mine, request, cancel });
