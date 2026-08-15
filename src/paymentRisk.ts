import { Order } from './paymentService';

export type RiskBand = 'low' | 'medium' | 'high';

export interface RiskAssessment {
  score: number;
  band: RiskBand;
  reasons: string[];
  requiresReview: boolean;
}

export function assessOrderRisk(order: Order): RiskAssessment {
  let score = 0;
  const reasons: string[] = [];

  if (order.amount >= 5000) {
    score += 35;
    reasons.push('high transaction amount');
  } else if (order.amount >= 1000) {
    score += 15;
    reasons.push('elevated transaction amount');
  }

  if (order.customerTier === 'enterprise') {
    score += 10;
    reasons.push('enterprise settlement');
  }

  if (order.metadata?.country && order.metadata.country !== 'IN') {
    score += 20;
    reasons.push('cross-border settlement');
  }

  const cappedScore = Math.min(score, 100);
  const band: RiskBand = cappedScore >= 50 ? 'high' : cappedScore >= 25 ? 'medium' : 'low';
  return {
    score: cappedScore,
    band,
    reasons,
    requiresReview: band === 'high',
  };
}
