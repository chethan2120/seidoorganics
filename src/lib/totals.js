export function chargeBreakdown(subtotal, { deliveryCharge = 0, taxPercent = 0 } = {}) {
  const delivery = Math.max(0, Math.round(Number(deliveryCharge) || 0));
  const percent = Math.min(100, Math.max(0, Math.round((Number(taxPercent) || 0) * 10) / 10));
  const tax = Math.round((Number(subtotal) || 0) * percent / 100);
  return { delivery, taxPercent: percent, tax, total: (Number(subtotal) || 0) + tax + delivery };
}
