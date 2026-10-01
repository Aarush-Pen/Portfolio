/**
 * Build-time formatting for experience dates. Dates are stored as ISO 8601 year-month strings
 * ("2026-05"), never Date objects, so they can't shift a month with the time zone. Month names
 * are a fixed list rather than Intl, so the output doesn't depend on the build machine's ICU data.
 */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** One end of a range. `datetime` goes on a <time> element; "Present" has none. */
export interface DateLabel {
  label: string;
  datetime?: string;
}

/** `from` is missing when the range is a single date ("May 2026", "Expected May 2028"). */
export interface DateRange {
  from?: DateLabel;
  to: DateLabel;
  expected: boolean;
}

function parse(value: string) {
  const [year, month] = value.split('-').map(Number);
  return { year, month: MONTHS[month - 1] };
}

/**
 * "May – Aug 2026" in the same year, "Sep 2025 – Present", "Jun 2024 – Aug 2025",
 * "May 2026" when start and end match, or "Expected May 2028" for a future graduation.
 * `start` is "YYYY-MM"; `end` is "YYYY-MM" or "present" (the schema checks both).
 */
export function formatDateRange(start: string, end: string, expected = false): DateRange {
  const full = (value: string): DateLabel => {
    const { year, month } = parse(value);
    return { label: `${month} ${year}`, datetime: value };
  };

  if (end === 'present') return { from: full(start), to: { label: 'Present' }, expected: false };
  if (expected) return { to: full(end), expected: true };
  if (end === start) return { to: full(end), expected: false };

  const s = parse(start);
  const sameYear = s.year === parse(end).year;
  return { from: sameYear ? { label: s.month, datetime: start } : full(start), to: full(end), expected: false };
}
