export interface Order {
  id: string;
  amount: number;
  customerTier: 'standard' | 'premium' | 'enterprise';
}

export interface ProcessedPayment {
  orderId: string;
  originalAmount: number;
  discount: number;
  finalAmount: number;
  status: 'approved' | 'rejected';
}

export function calculateOrderDiscount(tier: Order['customerTier'], amount: number): number {
  if (tier === 'enterprise') {
    return amount * 0.20; // 20% discount
  } else if (tier === 'premium') {
    return amount * 0.10; // 10% discount
  }
  return 0; // Standard gets 0
}

export function processOrderPayment(order: Order): ProcessedPayment {
  if (order.amount <= 0) {
    throw new Error('Order amount must be greater than zero');
  }

  const discount = calculateOrderDiscount(order.customerTier, order.amount);
  
  // BUG INTRODUCED: Deliberate addition instead of subtraction causing CI assertion failure
  const finalAmount = order.amount + discount; 

  return {
    orderId: order.id,
    originalAmount: order.amount,
    discount,
    finalAmount,
    status: 'approved',
  };
}
