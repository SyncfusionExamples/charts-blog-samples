export type ViewMode = 'compare' | 'analyze';

export interface InitialViewState {
  holding: string;
  mode: ViewMode;
  range: [Date, Date];
  gaps: boolean;
}

function parseLocalDate(value: string | null): Date | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day);
  return date.getFullYear() === year && date.getMonth() === month && date.getDate() === day ? date : null;
}

export function readViewState(
  search: string,
  symbols: string[],
  firstDate: Date,
  lastDate: Date,
): InitialViewState {
  if (symbols.length === 0) throw new RangeError('At least one holding is required.');
  const params = new URLSearchParams(search);
  const requestedStart = parseLocalDate(params.get('start'));
  const requestedEnd = parseLocalDate(params.get('end'));
  const fallbackStart = new Date(lastDate.getTime());
  fallbackStart.setFullYear(fallbackStart.getFullYear() - 1);
  const range: [Date, Date] = [
    fallbackStart < firstDate ? new Date(firstDate.getTime()) : fallbackStart,
    new Date(lastDate.getTime()),
  ];

  if (requestedStart && requestedEnd && requestedStart <= requestedEnd &&
      requestedStart >= firstDate && requestedEnd <= lastDate) {
    range[0] = requestedStart;
    range[1] = requestedEnd;
  }

  return {
    holding: symbols.find((symbol) => symbol === params.get('holding')) ?? symbols[0],
    mode: params.get('mode') === 'compare' ? 'compare' : 'analyze',
    range,
    gaps: params.get('gaps') === '1',
  };
}
 
