import { describe, expect, it } from 'vitest';
import { journeyEvents } from './journeyEvents';
import { buildJourney, entryTotal, isLeakNode, JourneyDataError, leakReport, linkShare, pathSteps } from './buildJourney';

const inflow = (links: { targetId: string; value: number }[], id: string) =>
  links.filter(l => l.targetId === id).reduce((s, l) => s + l.value, 0);
const outflow = (links: { sourceId: string; value: number }[], id: string) =>
  links.filter(l => l.sourceId === id).reduce((s, l) => s + l.value, 0);

describe('buildJourney', () => {
  const { nodes, links, flows } = buildJourney(journeyEvents);

  it('creates 10 nodes and 11 links for the full sample', () => {
    expect(nodes).toHaveLength(10);
    expect(links).toHaveLength(11);
  });

  it('references only existing node ids', () => {
    const ids = new Set(nodes.map(n => n.id));
    for (const l of links) {
      expect(ids.has(l.sourceId)).toBe(true);
      expect(ids.has(l.targetId)).toBe(true);
    }
  });

  it('conserves flow through the intermediate nodes', () => {
    for (const id of ['signedUp', 'trial']) {
      expect(outflow(links, id)).toBe(inflow(links, id));
    }
  });

  it('keeps every started signup somewhere in the diagram', () => {
    const started = journeyEvents.reduce((s, r) => s + r.signupStarted, 0);
    const endpoints = ['abandonedSignup', 'neverActivated', 'monthly', 'annual', 'churned'];
    expect(endpoints.reduce((s, id) => s + inflow(links, id), 0)).toBe(started);
    expect(started).toBe(6400);
  });

  it('counts the users who entered the diagram', () => {
    expect(entryTotal({ nodes, links, flows })).toBe(6400);
    expect(entryTotal(buildJourney(journeyEvents.filter(r => r.source === 'paid')))).toBe(3100);
  });

  it('marks the three leak nodes', () => {
    expect(nodes.filter(n => isLeakNode(n.id)).map(n => n.id)).toEqual(['abandonedSignup', 'neverActivated', 'churned']);
  });

  it('drops zero-value links and unused nodes', () => {
    const perfect = [{ ...journeyEvents[2], signupCompleted: 900 }];
    const j = buildJourney(perfect);
    expect(j.nodes.find(n => n.id === 'abandonedSignup')).toBeUndefined();
    expect(j.links.every(l => l.value > 0)).toBe(true);
  });

  it('builds a single-source journey for path focus', () => {
    const paid = buildJourney(journeyEvents.filter(r => r.source === 'paid'));
    expect(paid.nodes.map(n => n.id)).toEqual(['paid', 'signedUp', 'abandonedSignup', 'trial', 'neverActivated', 'monthly', 'annual', 'churned']);
    expect(paid.links.find(l => l.targetId === 'churned')?.value).toBe(405);
  });
});

describe('validateCounts', () => {
  it('rejects a step that gains users', () => {
    const bad = [{ ...journeyEvents[0], trialActivated: 2000 }];
    expect(() => buildJourney(bad)).toThrow(JourneyDataError);
    expect(() => buildJourney(bad)).toThrow('Organic search: trial_activated (2000) is larger than the previous step (1680).');
  });

  it('rejects negative or fractional counts', () => {
    expect(() => buildJourney([{ ...journeyEvents[1], paidAnnual: -1 }])).toThrow(JourneyDataError);
    expect(() => buildJourney([{ ...journeyEvents[1], signupCompleted: 10.5 }])).toThrow(JourneyDataError);
  });
});

describe('leak metrics', () => {
  it('computes link share against the source outflow', () => {
    expect(linkShare(1550, 3100)).toBe(0.5);
    expect(linkShare(5, 0)).toBe(0);
  });

  it('ranks the worst step first', () => {
    const report = leakReport(journeyEvents);
    expect(report).toHaveLength(9);
    expect(report[0]).toMatchObject({ sourceLabel: 'Paid ads', step: 'Purchase', lost: 405 });
    expect(report[0].lossRate).toBeCloseTo(0.7232, 4);
  });

  it('reports step conversion for one source', () => {
    const steps = pathSteps(journeyEvents[2]);
    expect(steps.map(s => s.lost)).toEqual([180, 220, 255]);
  });
});
