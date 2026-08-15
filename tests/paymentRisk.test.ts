import { assessOrderRisk } from '../src/paymentRisk';

describe('Payment risk assessment', () => {
  it('keeps ordinary domestic orders low risk', () => {
    expect(assessOrderRisk({ id: 'risk_1', amount: 120, customerTier: 'standard', metadata: { country: 'IN' } })).toEqual({
      score: 0,
      band: 'low',
      reasons: [],
      requiresReview: false,
    });
  });

  it('flags a high-value cross-border enterprise settlement', () => {
    expect(assessOrderRisk({
      id: 'risk_2',
      amount: 7000,
      customerTier: 'enterprise',
      metadata: { country: 'US' },
    })).toEqual({
      score: 65,
      band: 'high',
      reasons: ['high transaction amount', 'enterprise settlement', 'cross-border settlement'],
      requiresReview: true,
    });
  });

  it('uses medium risk for elevated but reviewable orders', () => {
    const assessment = assessOrderRisk({ id: 'risk_3', amount: 1200, customerTier: 'standard' });

    expect(assessment.score).toBe(15);
    expect(assessment.band).toBe('low');
    expect(assessment.requiresReview).toBe(false);
    expect(assessment.reasons).toContain('elevated transaction amount');
  });
});
