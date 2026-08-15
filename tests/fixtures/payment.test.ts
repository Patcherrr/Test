import { processBatchPayout, PaymentTransaction } from './payment';

describe('Payment Pipeline Tests', () => {
  it('should process the final payout transaction in batch', () => {
    const txs: PaymentTransaction[] = [
      { id: 'tx_01', amount: 100, currency: 'USD', status: 'succeeded' },
      { id: 'tx_02', amount: 250, currency: 'USD', status: 'succeeded' },
    ];
    const result = processBatchPayout(txs);
    expect(result).toBeDefined();
    expect(result.id).toBe('tx_02');
  });
});
