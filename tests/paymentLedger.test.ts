import { processOrderPayment } from '../src/paymentService';
import {
  appendLedgerEntry,
  buildLedgerSnapshot,
  createLedgerEntry,
  reconcileLedger,
  summarizeLedger,
} from '../src/paymentLedger';

describe('Payment ledger reconciliation', () => {
  const firstPayment = processOrderPayment({ id: 'ord_1', amount: 100, customerTier: 'standard' });
  const secondPayment = processOrderPayment({ id: 'ord_2', amount: 250, customerTier: 'premium' });

  it('records and orders payment entries by sequence', () => {
    const second = createLedgerEntry(secondPayment, 2, '2026-01-02T00:00:00.000Z');
    const first = createLedgerEntry(firstPayment, 1, '2026-01-01T00:00:00.000Z');
    const entries = appendLedgerEntry(appendLedgerEntry([], second), first);

    expect(entries.map((entry) => entry.paymentId)).toEqual(['ord_1', 'ord_2']);
    expect(buildLedgerSnapshot(entries)).toContain('1|ord_1|USD|100.00|approved');
  });

  it('summarizes approved totals and supports reconciliation', () => {
    const entries = [createLedgerEntry(firstPayment, 1), createLedgerEntry(secondPayment, 2)];
    expect(summarizeLedger(entries)).toEqual({
      approvedCount: 2,
      rejectedCount: 0,
      totalAmount: 325,
      currencies: ['USD'],
    });
    expect(reconcileLedger(entries, 325)).toBe(true);
    expect(reconcileLedger(entries, 999)).toBe(false);
  });

  it('rejects duplicate sequence numbers', () => {
    const entry = createLedgerEntry(firstPayment, 1);
    expect(() => appendLedgerEntry([entry], entry)).toThrow('Ledger sequence 1 already exists');
  });

  it('rounds aggregate totals without changing entry ordering', () => {
    const entries = [
      createLedgerEntry(processOrderPayment({ id: 'ord_3', amount: 199.99, customerTier: 'premium' }), 3),
      createLedgerEntry(processOrderPayment({ id: 'ord_4', amount: 80.01, customerTier: 'standard' }), 4),
    ];

    expect(summarizeLedger(entries).totalAmount).toBe(260);
    expect(entries.map((entry) => entry.sequence)).toEqual([3, 4]);
  });
});
