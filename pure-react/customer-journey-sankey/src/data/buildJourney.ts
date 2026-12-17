import type { SourceFunnelCounts } from './journeyEvents';

export interface JourneyNode {
  id: string;
  text: string;
  color: string;
}

export interface JourneyLink {
  sourceId: string;
  targetId: string;
  value: number;
}

// One record per link, in the shape SankeySeries reads: from, to and value.
export interface JourneyFlow {
  from: string;
  to: string;
  value: number;
}

export interface Journey {
  nodes: JourneyNode[];
  links: JourneyLink[];
  flows: JourneyFlow[];
}

export const LEAK_COLOR = '#D93025';

// Stage and outcome nodes. Leak nodes are the places where users drop out.
const STAGES: Record<string, { text: string; color: string; leak: boolean }> = {
  signedUp: { text: 'Signed up', color: '#5B6B7F', leak: false },
  abandonedSignup: { text: 'Abandoned signup', color: LEAK_COLOR, leak: true },
  trial: { text: 'Trial activated', color: '#5B6B7F', leak: false },
  neverActivated: { text: 'Never activated', color: '#E67E22', leak: true },
  monthly: { text: 'Monthly plan', color: '#1E8E3E', leak: false },
  annual: { text: 'Annual plan', color: '#137333', leak: false },
  churned: { text: 'Churned after trial', color: LEAK_COLOR, leak: true },
};

export const isLeakNode = (id: string): boolean => STAGES[id]?.leak === true;

export class JourneyDataError extends Error {}

// Each step must keep or lose users, never gain them. A Sankey drawn from counts that
// break this rule still renders, but the link widths no longer add up, so stop here.
export function validateCounts(rows: SourceFunnelCounts[]): void {
  for (const r of rows) {
    const fields = ['signupStarted', 'signupCompleted', 'trialActivated', 'paidMonthly', 'paidAnnual'] as const;
    for (const field of fields) {
      if (!Number.isInteger(r[field]) || r[field] < 0) {
        throw new JourneyDataError(`${r.label}: ${field} must be a non-negative integer (got ${r[field]}).`);
      }
    }
    const steps: [string, number, number][] = [
      ['signup_completed', r.signupCompleted, r.signupStarted],
      ['trial_activated', r.trialActivated, r.signupCompleted],
      ['plan_purchased', r.paidMonthly + r.paidAnnual, r.trialActivated],
    ];
    for (const [event, count, previous] of steps) {
      if (count > previous) {
        throw new JourneyDataError(`${r.label}: ${event} (${count}) is larger than the previous step (${previous}).`);
      }
    }
  }
}

export function buildJourney(rows: SourceFunnelCounts[]): Journey {
  validateCounts(rows);
  const sum = (pick: (r: SourceFunnelCounts) => number) => rows.reduce((total, r) => total + pick(r), 0);

  const links: JourneyLink[] = [];
  for (const r of rows) {
    links.push({ sourceId: r.source, targetId: 'signedUp', value: r.signupCompleted });
    links.push({ sourceId: r.source, targetId: 'abandonedSignup', value: r.signupStarted - r.signupCompleted });
  }
  const signedUp = sum(r => r.signupCompleted);
  const activated = sum(r => r.trialActivated);
  const monthly = sum(r => r.paidMonthly);
  const annual = sum(r => r.paidAnnual);
  links.push(
    { sourceId: 'signedUp', targetId: 'trial', value: activated },
    { sourceId: 'signedUp', targetId: 'neverActivated', value: signedUp - activated },
    { sourceId: 'trial', targetId: 'churned', value: activated - monthly - annual },
    { sourceId: 'trial', targetId: 'monthly', value: monthly },
    { sourceId: 'trial', targetId: 'annual', value: annual },
  );

  // Zero-value links have no width and only add empty nodes, so drop them.
  const visibleLinks = links.filter(l => l.value > 0);
  const used = new Set(visibleLinks.flatMap(l => [l.sourceId, l.targetId]));

  const nodes: JourneyNode[] = [
    ...rows.map(r => ({ id: r.source, text: r.label, color: r.color })),
    ...Object.entries(STAGES).map(([id, s]) => ({ id, text: s.text, color: s.color })),
  ].filter(n => used.has(n.id));

  // The Sankey names its nodes from the flow records, so each record uses the node text.
  const names: Record<string, string> = Object.fromEntries(nodes.map(n => [n.id, n.text]));
  const flows: JourneyFlow[] = visibleLinks.map(l => ({
    from: names[l.sourceId],
    to: names[l.targetId],
    value: l.value,
  }));

  return { nodes, links: visibleLinks, flows };
}

// Users who entered the diagram: the sum of the links that leave the first-level (source) nodes.
export function entryTotal({ links }: Journey): number {
  const targets = new Set(links.map(l => l.targetId));
  return links.filter(l => !targets.has(l.sourceId)).reduce((total, l) => total + l.value, 0);
}

// Share of the users leaving a node that take this link, for example "38% of Paid ads".
export const linkShare = (value: number, sourceOut: number): number => (sourceOut > 0 ? value / sourceOut : 0);

export type FunnelStep = 'Signup' | 'Activation' | 'Purchase';

export interface StepRow {
  sourceLabel: string;
  step: FunnelStep;
  entered: number;
  continued: number;
  lost: number;
  lossRate: number;
}

export function pathSteps(r: SourceFunnelCounts): StepRow[] {
  const paid = r.paidMonthly + r.paidAnnual;
  const raw: [FunnelStep, number, number][] = [
    ['Signup', r.signupStarted, r.signupCompleted],
    ['Activation', r.signupCompleted, r.trialActivated],
    ['Purchase', r.trialActivated, paid],
  ];
  return raw.map(([step, entered, continued]) => ({
    sourceLabel: r.label,
    step,
    entered,
    continued,
    lost: entered - continued,
    lossRate: entered > 0 ? (entered - continued) / entered : 0,
  }));
}

// Every source and step, worst loss rate first.
export function leakReport(rows: SourceFunnelCounts[]): StepRow[] {
  validateCounts(rows);
  return rows.flatMap(pathSteps).sort((a, b) => b.lossRate - a.lossRate);
}

const counter = new Intl.NumberFormat('en-US');
const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 });
export const formatCount = (n: number): string => counter.format(n);
export const formatPercent = (ratio: number): string => percent.format(ratio);
