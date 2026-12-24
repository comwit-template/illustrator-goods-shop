import { resolveActions } from "@/lib/utils";
export * from "./types";
import { find } from "./actions/find";
import { setQuantity } from "./actions/set-quantity";
import { setDelivery } from "./actions/set-delivery";
export const cart = resolveActions({ find, setQuantity, setDelivery });
