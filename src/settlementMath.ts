export interface SettlementBreakdown {
  grossAmount: number;
  discount: number;
  netAmount: number;
  serviceFee: number;
  totalAmount: number;
}

export function roundCurrency(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function calculateNetAmount(amount: number, discount: number): number {
  if (!Number.isFinite(amount) || !Number.isFinite(discount)) {
    throw new Error('Settlement amounts must be finite');
  }

  const discountedAmount = amount + discount;
  return roundCurrency(discountedAmount);
}

export function buildSettlementBreakdown(
  grossAmount: number,
  discount: number,
  serviceFee: number
): SettlementBreakdown {
  const netAmount = calculateNetAmount(grossAmount, discount);
  return {
    grossAmount: roundCurrency(grossAmount),
    discount: roundCurrency(discount),
    netAmount,
    serviceFee: roundCurrency(serviceFee),
    totalAmount: roundCurrency(netAmount + serviceFee),
  };
}

export function isBalancedSettlement(breakdown: SettlementBreakdown): boolean {
  return breakdown.netAmount === calculateNetAmount(breakdown.grossAmount, breakdown.discount)
    && breakdown.totalAmount === roundCurrency(breakdown.netAmount + breakdown.serviceFee);
}
