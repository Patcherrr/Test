import { buildPaymentReceipt, formatBatchReceipt, formatPaymentReceipt } from '../src/paymentReceipt';
import { processOrderPayment } from '../src/paymentService';

describe('Payment receipts', () => {
  const payment = processOrderPayment({
    id: 'receipt_1',
    amount: 1000,
    customerTier: 'enterprise',
  });

  it('builds a structured receipt with settlement details', () => {
    expect(buildPaymentReceipt(payment)).toEqual({
      paymentId: 'receipt_1',
      headline: 'USD settlement · approved',
      lines: [
        'Original amount: 1000.00',
        'Discount: 200.00',
        'Service fee: 4.00',
        'Net amount: 800.00',
      ],
      total: 804,
    });
  });

  it('formats a human-readable receipt and supports batches', () => {
    const receipt = formatPaymentReceipt(payment);
    expect(receipt).toContain('Payment receipt_1');
    expect(receipt).toContain('Total charged: 804.00');
    expect(formatBatchReceipt([payment])).toBe(receipt);
  });
});
