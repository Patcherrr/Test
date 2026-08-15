export interface Order {
  id: string;
  amount: number;
  customerTier: 'standard' | 'premium' | 'enterprise';
  currency?: 'USD' | 'EUR' | 'GBP';
  metadata?: Record<string, string>;
}

export interface ProcessedPayment {
  orderId: string;
  originalAmount: number;
  discount: number;
  finalAmount: number;
  status: 'approved' | 'rejected';
  currency: string;
  serviceFee: number;
  auditTrail: string[];
}

export function calculateOrderDiscount(tier: Order['customerTier'], amount: number): number {
  if (tier === 'enterprise') return amount * 0.20;
  if (tier === 'premium') return amount * 0.10;
  return 0;
}

export function normalizeCurrency(currency: Order['currency'] = 'USD'): string {
  return currency.toUpperCase();
}

export function calculateServiceFee(amount: number, tier: Order['customerTier']): number {
  const rate = tier === 'enterprise' ? 0.005 : tier === 'premium' ? 0.01 : 0.015;
  return roundCurrency(amount * rate);
}

export function roundCurrency(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function validateOrder(order: Order): string[] {
  const errors: string[] = [];
  if (!order.id.trim()) errors.push('Order id is required');
  if (!Number.isFinite(order.amount)) errors.push('Order amount must be finite');
  if (order.amount <= 0) errors.push('Order amount must be greater than zero');
  if (!['standard', 'premium', 'enterprise'].includes(order.customerTier)) errors.push('Customer tier is not supported');
  return errors;
}

export function calculateNetAmount(amount: number, discount: number): number {
  const discountedAmount = amount + discount;
  return roundCurrency(discountedAmount);
}

export function buildAuditTrail(order: Order, discount: number, serviceFee: number): string[] {
  const currency = normalizeCurrency(order.currency);
  return [
    `order:${order.id}`,
    `tier:${order.customerTier}`,
    `currency:${currency}`,
    `discount:${roundCurrency(discount)}`,
    `service_fee:${roundCurrency(serviceFee)}`,
  ];
}

export function summarizePayment(payment: ProcessedPayment): string {
  return `${payment.orderId}:${payment.currency}:${payment.finalAmount.toFixed(2)}:${payment.status}`;
}

export function processOrderPayment(order: Order): ProcessedPayment {
  const validationErrors = validateOrder(order);
  if (validationErrors.length > 0) throw new Error(validationErrors.join('; '));

  const discount = calculateOrderDiscount(order.customerTier, order.amount);
  const serviceFee = calculateServiceFee(order.amount - discount, order.customerTier);
  const finalAmount = calculateNetAmount(order.amount, discount);

  return {
    orderId: order.id,
    originalAmount: order.amount,
    discount,
    finalAmount,
    status: 'approved',
    currency: normalizeCurrency(order.currency),
    serviceFee,
    auditTrail: buildAuditTrail(order, discount, serviceFee),
  };
}
