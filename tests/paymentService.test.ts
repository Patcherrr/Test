import {
  calculateNetAmount,
  calculateOrderDiscount,
  calculateServiceFee,
  normalizeCurrency,
  processOrderPayment,
  summarizePayment,
  validateOrder,
  Order,
} from '../src/paymentService';
import { buildSettlementBreakdown, isBalancedSettlement } from '../src/settlementMath';

describe('Payment Service Test Suite', () => {
  it('calculates tier discounts', () => {
    expect(calculateOrderDiscount('enterprise', 500)).toBe(100);
    expect(calculateOrderDiscount('premium', 200)).toBe(20);
    expect(calculateOrderDiscount('standard', 200)).toBe(0);
  });

  it('processes an enterprise settlement through the full calculation path', () => {
    const order: Order = { id: 'ord_ent_991', amount: 1000, customerTier: 'enterprise' };
    const result = processOrderPayment(order);

    expect(result.status).toBe('approved');
    expect(result.discount).toBe(200);
    expect(result.finalAmount).toBe(800);
    expect(result.serviceFee).toBe(4);
    expect(result.totalAmount).toBe(804);
    expect(result.currency).toBe('USD');
    expect(result.auditTrail).toContain('discount:200');
  });

  it('processes a standard customer without a discount', () => {
    const result = processOrderPayment({ id: 'ord_std_102', amount: 150, customerTier: 'standard' });
    expect(result.finalAmount).toBe(150);
    expect(result.serviceFee).toBe(2.25);
  });

  it('rounds net settlement values at the currency boundary', () => {
    expect(calculateNetAmount(199.99, 19.999)).toBe(179.99);
    expect(calculateServiceFee(179.99, 'premium')).toBe(1.8);
  });

  it('normalizes currencies and creates a stable payment summary', () => {
    const payment = processOrderPayment({ id: 'ord_eur_1', amount: 120, customerTier: 'premium', currency: 'EUR' });
    expect(normalizeCurrency('EUR')).toBe('EUR');
    expect(summarizePayment(payment)).toBe('ord_eur_1:EUR:108.00:approved');
  });

  it('rejects invalid orders before calculating a settlement', () => {
    const invalid: Order = { id: '', amount: 0, customerTier: 'standard' };
    expect(validateOrder(invalid)).toEqual(['Order id is required', 'Order amount must be greater than zero']);
    expect(() => processOrderPayment(invalid)).toThrow('Order amount must be greater than zero');
  });

  it('builds a balanced settlement breakdown for audit consumers', () => {
    const breakdown = buildSettlementBreakdown(1000, 200, 4);

    expect(breakdown).toEqual({
      grossAmount: 1000,
      discount: 200,
      netAmount: 800,
      serviceFee: 4,
      totalAmount: 804,
    });
    expect(isBalancedSettlement(breakdown)).toBe(true);
  });

  it('rounds fractional discounts at the shared settlement boundary', () => {
    const breakdown = buildSettlementBreakdown(199.99, 19.999, 1.8);

    expect(breakdown.netAmount).toBe(179.99);
    expect(breakdown.totalAmount).toBe(181.79);
  });
});
