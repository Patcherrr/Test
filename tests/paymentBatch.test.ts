import { processPaymentBatch, summarizeBatch } from '../src/paymentBatch';

describe('Payment batch processing', () => {
  it('processes valid orders and retains failures for review', () => {
    const result = processPaymentBatch([
      { id: 'batch_1', amount: 1000, customerTier: 'enterprise' },
      { id: '', amount: 0, customerTier: 'standard' },
      { id: 'batch_2', amount: 250, customerTier: 'premium', currency: 'EUR' },
    ]);

    expect(result.approvedCount).toBe(2);
    expect(result.totalAmount).toBe(1025);
    expect(result.currencies).toEqual(['EUR', 'USD']);
    expect(result.failures).toEqual([
      { orderId: 'unknown', reason: 'Order id is required; Order amount must be greater than zero' },
    ]);
  });

  it('summarizes an empty batch without inventing currencies', () => {
    expect(summarizeBatch([])).toEqual({
      payments: [],
      failures: [],
      approvedCount: 0,
      totalAmount: 0,
      currencies: [],
    });
  });
});
