import { ProcessedPayment } from './paymentService';
import { roundCurrency } from './settlementMath';

export interface PaymentLedgerEntry {
  sequence: number;
  paymentId: string;
  amount: number;
  currency: string;
  status: ProcessedPayment['status'];
  recordedAt: string;
}

export interface LedgerSummary {
  approvedCount: number;
  rejectedCount: number;
  totalAmount: number;
  currencies: string[];
}

export function createLedgerEntry(payment: ProcessedPayment, sequence: number, recordedAt = new Date().toISOString()): PaymentLedgerEntry {
  return {
    sequence,
    paymentId: payment.orderId,
    amount: payment.finalAmount,
    currency: payment.currency,
    status: payment.status,
    recordedAt,
  };
}

export function appendLedgerEntry(entries: PaymentLedgerEntry[], entry: PaymentLedgerEntry): PaymentLedgerEntry[] {
  if (entries.some((existing) => existing.sequence === entry.sequence)) {
    throw new Error(`Ledger sequence ${entry.sequence} already exists`);
  }
  return [...entries, entry].sort((left, right) => left.sequence - right.sequence);
}

export function summarizeLedger(entries: PaymentLedgerEntry[]): LedgerSummary {
  const currencies = Array.from(new Set(entries.map((entry) => entry.currency))).sort();
  return {
    approvedCount: entries.filter((entry) => entry.status === 'approved').length,
    rejectedCount: entries.filter((entry) => entry.status === 'rejected').length,
    totalAmount: roundCurrency(entries.reduce((total, entry) => total + entry.amount, 0)),
    currencies,
  };
}

export function reconcileLedger(entries: PaymentLedgerEntry[], expectedTotal: number): boolean {
  const summary = summarizeLedger(entries);
  return summary.approvedCount > 0 && Math.abs(summary.totalAmount - expectedTotal) < 0.01;
}

export function buildLedgerSnapshot(entries: PaymentLedgerEntry[]): string {
  return entries
    .map((entry) => `${entry.sequence}|${entry.paymentId}|${entry.currency}|${entry.amount.toFixed(2)}|${entry.status}`)
    .join('\n');
}
