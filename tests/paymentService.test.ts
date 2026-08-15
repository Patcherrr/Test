import { processOrderPayment, calculateOrderDiscount, Order } from '../src/paymentService';

describe('Payment Service Test Suite', () => {
  it('should calculate 20% discount for enterprise customer', () => {
    const discount = calculateOrderDiscount('enterprise', 500);
    expect(discount).toBe(100);
  });

  it('should calculate 10% discount for premium customer', () => {
    const discount = calculateOrderDiscount('premium', 200);
    expect(discount).toBe(20);
  });

  it('should correctly process payment with deducted discount for enterprise order', () => {
    const order: Order = {
      id: 'ord_ent_991',
      amount: 1000,
      customerTier: 'enterprise',
    };

    const result = processOrderPayment(order);

    expect(result.status).toBe('approved');
    expect(result.discount).toBe(200);
    // Expecting 1000 - 200 = 800, but code returns 1200
    expect(result.finalAmount).toBe(800);
  });

  it('should correctly process payment for standard customer without discount', () => {
    const order: Order = {
      id: 'ord_std_102',
      amount: 150,
      customerTier: 'standard',
    };

    const result = processOrderPayment(order);
    expect(result.finalAmount).toBe(150);
  });
});
