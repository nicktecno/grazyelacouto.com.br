import { getEffectiveFiles } from "./moldeUtils.js";

/** Snapshot do pedido; se vazio, usa o cadastro atual do molde (upload posterior no admin). */
export function resolveOrderItemFiles(orderItem, molde) {
  const snapshot = Array.isArray(orderItem?.files) ? orderItem.files : [];
  const hasSnapshot = snapshot.some((f) => f && (f.key || f.url));
  if (hasSnapshot) return snapshot;

  if (!molde) return [];

  const variation =
    orderItem?.variation_id || orderItem?.variationId
      ? (molde.variations || []).find(
          (v) =>
            v.id === (orderItem.variation_id || orderItem.variationId)
        )
      : null;

  return getEffectiveFiles(molde, variation);
}