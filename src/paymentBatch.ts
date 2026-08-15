import { Order, ProcessedPayment, processOrderPayment } from './paymentService';
import { roundCurrency } from './settlementMath';

export interface BatchFailure {
  orderId: string;
  reason: string;
}

export interface BatchProcessingResult {
  payments: ProcessedPayment[];
  failures: BatchFailure[];
  approvedCount: number;
  totalAmount: number;
  currencies: string[];
}

export function processPaymentBatch(orders: Order[]): BatchProcessingResult {
  const payments: ProcessedPayment[] = [];
  const failures: BatchFailure[] = [];

  for (const order of orders) {
    try {
      payments.push(processOrderPayment(order));
    } catch (error) {
      failures.push({
        orderId: order.id || 'unknown',
        reason: error instanceof Error ? error.message : 'Payment could not be processed',
      });
    }
  }

  return summarizeBatch(payments, failures);
}

export function summarizeBatch(
  payments: ProcessedPayment[],
  failures: BatchFailure[] = []
): BatchProcessingResult {
  return {
    payments,
    failures,
    approvedCount: payments.filter((payment) => payment.status === 'approved').length,
    totalAmount: roundCurrency(payments.reduce((total, payment) => total + payment.finalAmount, 0)),
    currencies: Array.from(new Set(payments.map((payment) => payment.currency))).sort(),
  };
}
