import { ProcessedPayment } from './paymentService';
import { roundCurrency } from './settlementMath';

export interface ReceiptSummary {
  paymentId: string;
  headline: string;
  lines: string[];
  total: number;
}

export function buildPaymentReceipt(payment: ProcessedPayment): ReceiptSummary {
  return {
    paymentId: payment.orderId,
    headline: `${payment.currency} settlement · ${payment.status}`,
    lines: [
      `Original amount: ${payment.originalAmount.toFixed(2)}`,
      `Discount: ${payment.discount.toFixed(2)}`,
      `Service fee: ${payment.serviceFee.toFixed(2)}`,
      `Net amount: ${payment.finalAmount.toFixed(2)}`,
    ],
    total: roundCurrency(payment.finalAmount),
  };
}

export function formatPaymentReceipt(payment: ProcessedPayment): string {
  const receipt = buildPaymentReceipt(payment);
  return [
    `Payment ${receipt.paymentId}`,
    receipt.headline,
    ...receipt.lines,
    `Total charged: ${receipt.total.toFixed(2)}`,
  ].join('\n');
}

export function formatBatchReceipt(payments: ProcessedPayment[]): string {
  return payments.map(formatPaymentReceipt).join('\n\n');
}
