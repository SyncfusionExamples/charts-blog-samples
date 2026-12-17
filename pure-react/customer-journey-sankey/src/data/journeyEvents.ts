// SAMPLE DATA: synthetic funnel event counts for a fictional SaaS product over 30 days.
// The numbers are invented for this tutorial and do not describe any real company.
export type TrafficSource = 'organic' | 'paid' | 'referral';

export interface SourceFunnelCounts {
  source: TrafficSource;
  label: string;
  color: string;
  signupStarted: number;   // event: signup_started
  signupCompleted: number; // event: signup_completed
  trialActivated: number;  // event: trial_activated (first project created)
  paidMonthly: number;     // event: plan_purchased, plan = monthly
  paidAnnual: number;      // event: plan_purchased, plan = annual
}

export const journeyEvents: SourceFunnelCounts[] = [
  { source: 'organic', label: 'Organic search', color: '#2F6FDE', signupStarted: 2400, signupCompleted: 1680, trialActivated: 1010, paidMonthly: 240, paidAnnual: 130 },
  { source: 'paid', label: 'Paid ads', color: '#8E44AD', signupStarted: 3100, signupCompleted: 1550, trialActivated: 560, paidMonthly: 120, paidAnnual: 35 },
  { source: 'referral', label: 'Referrals', color: '#0F8B8D', signupStarted: 900, signupCompleted: 720, trialActivated: 500, paidMonthly: 150, paidAnnual: 95 },
];
