/**
 * Bengali display formatting.
 *
 * The app does not rely on Hermes' `Intl` support, so digits, prices and the
 * Bengali date are formatted manually. Every helper is pure: the caller passes
 * a `Date` (created outside render) to `formatBengaliDate`.
 */

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

const BENGALI_WEEKDAYS = [
  'রবিবার',
  'সোমবার',
  'মঙ্গলবার',
  'বুধবার',
  'বৃহস্পতিবার',
  'শুক্রবার',
  'শনিবার',
];

const BENGALI_MONTHS = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

const UNIT_LABELS = {
  kg: 'কেজি',
  kilogram: 'কেজি',
  gram: 'গ্রাম',
  litre: 'লিটার',
  liter: 'লিটার',
  dozen: 'ডজন',
  piece: 'পিস',
  egg: 'টি',
};

/** Replace every ASCII digit with its Bengali counterpart. */
export function toBengaliDigits(value) {
  if (value === null || value === undefined) {
    return '';
  }

  return String(value).replace(/[0-9]/g, (digit) => BENGALI_DIGITS[Number(digit)]);
}

/**
 * Bengali/Indian digit grouping: 1850 -> 1,850 and 125000 -> 1,25,000.
 * The API prices are small, but this keeps larger values correct too.
 */
function groupIndianDigits(digits) {
  if (digits.length <= 3) {
    return digits;
  }

  const lastThree = digits.slice(-3);
  const rest = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');

  return `${rest},${lastThree}`;
}

function toFiniteNumber(value) {
  const numeric = typeof value === 'number' ? value : Number(value);

  return Number.isFinite(numeric) ? numeric : null;
}

/**
 * `formatPrice(148)` -> "৳ ১৪৮"
 * Missing/invalid prices become an honest em dash instead of a fake number.
 */
export function formatPrice(value) {
  const numeric = toFiniteNumber(value);

  if (numeric === null) {
    return '—';
  }

  const rounded = Math.round(numeric * 100) / 100;
  const negative = rounded < 0;
  const [whole, fraction] = String(Math.abs(rounded)).split('.');
  const fractionText = fraction
    ? `.${toBengaliDigits(fraction.replace(/0+$/, ''))}`
    : '';

  return `${negative ? '-' : ''}৳ ${toBengaliDigits(groupIndianDigits(whole))}${fractionText}`;
}

/** `formatPercent(12.5)` -> "১২.৫%" (always without a sign). */
export function formatPercent(value) {
  const numeric = toFiniteNumber(value);

  if (numeric === null) {
    return '—';
  }

  const absolute = Math.abs(numeric);
  const rounded = Math.round(absolute * 10) / 10;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);

  return `${toBengaliDigits(text)}%`;
}

/** Counts and other whole numbers: `formatCount(33)` -> "৩৩". */
export function formatCount(value) {
  const numeric = toFiniteNumber(value);

  return numeric === null ? '—' : toBengaliDigits(Math.round(numeric));
}

/** `kg` -> "কেজি", `litre` -> "লিটার". Unknown units are shown as-is. */
export function formatUnit(unit) {
  if (!unit) {
    return '';
  }

  return UNIT_LABELS[String(unit).toLowerCase()] ?? String(unit);
}

/** `kg` -> "প্রতি কেজি". */
export function formatUnitLabel(unit) {
  const label = formatUnit(unit);

  return label ? `প্রতি ${label}` : '';
}

/**
 * Bengali date in Asia/Dhaka (UTC+6, no daylight saving).
 * `formatBengaliDate(new Date())` -> "শনিবার, ৫ ডিসেম্বর ২০২৬"
 */
export function formatBengaliDate(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return '';
  }

  const dhakaTime = new Date(date.getTime() + 6 * 60 * 60 * 1000);
  const weekday = BENGALI_WEEKDAYS[dhakaTime.getUTCDay()];
  const month = BENGALI_MONTHS[dhakaTime.getUTCMonth()];
  const day = toBengaliDigits(dhakaTime.getUTCDate());
  const year = toBengaliDigits(dhakaTime.getUTCFullYear());

  return `${weekday}, ${day} ${month} ${year}`;
}

/** Screen-reader friendly description of a price change. */
export function formatChangePhrase(change) {
  if (!change) {
    return 'দাম পরিবর্তনের তথ্য নেই';
  }

  if (change.dir === 'up') {
    return `দাম বেড়েছে ${formatPercent(change.pct)}`;
  }

  if (change.dir === 'down') {
    return `দাম কমেছে ${formatPercent(change.pct)}`;
  }

  return 'দাম অপরিবর্তিত';
}
