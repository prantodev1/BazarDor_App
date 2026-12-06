/**
 * Bilingual display formatting.
 *
 * The app does not rely on Hermes' `Intl` support, so digits, prices and dates
 * are formatted manually. The active language comes from the i18n module state,
 * so every helper stays pure with respect to its arguments and can be used by
 * components, hooks and the API client alike.
 *
 * Bengali output keeps Bengali digits and Indian digit grouping. English output
 * uses ASCII digits and standard three-digit grouping.
 */

import { isBengali } from '@/i18n/language-state';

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

const ENGLISH_WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const ENGLISH_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const BENGALI_UNIT_LABELS = {
  kg: 'কেজি',
  kilogram: 'কেজি',
  gram: 'গ্রাম',
  litre: 'লিটার',
  liter: 'লিটার',
  dozen: 'ডজন',
  piece: 'পিস',
  egg: 'টি',
};

const ENGLISH_UNIT_LABELS = {
  kg: 'kg',
  kilogram: 'kg',
  gram: 'g',
  litre: 'L',
  liter: 'L',
  dozen: 'dozen',
  piece: 'piece',
  egg: 'pc',
};

/** Replace every ASCII digit with its Bengali counterpart. */
export function toBengaliDigits(value) {
  if (value === null || value === undefined) {
    return '';
  }

  return String(value).replace(/[0-9]/g, (digit) => BENGALI_DIGITS[Number(digit)]);
}

/** Localize ASCII digits for the active language. */
function localizeDigits(value) {
  return isBengali() ? toBengaliDigits(value) : String(value);
}

/**
 * Bengali/Indian digit grouping: 1850 -> 1,850 and 125000 -> 1,25,000.
 * English uses standard three-digit grouping: 125000 -> 125,000.
 */
function groupIndianDigits(digits) {
  if (digits.length <= 3) {
    return digits;
  }

  const lastThree = digits.slice(-3);
  const rest = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');

  return `${rest},${lastThree}`;
}

function groupDigits(digits) {
  return isBengali()
    ? groupIndianDigits(digits)
    : digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function toFiniteNumber(value) {
  const numeric = typeof value === 'number' ? value : Number(value);

  return Number.isFinite(numeric) ? numeric : null;
}

/**
 * `formatPrice(148)` -> "৳ ১৪৮" (bn) / "৳ 148" (en)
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
    ? `.${localizeDigits(fraction.replace(/0+$/, ''))}`
    : '';

  return `${negative ? '-' : ''}৳ ${localizeDigits(groupDigits(whole))}${fractionText}`;
}

/** `formatPercent(12.5)` -> "১২.৫%" (bn) / "12.5%" (en), always without a sign. */
export function formatPercent(value) {
  const numeric = toFiniteNumber(value);

  if (numeric === null) {
    return '—';
  }

  const absolute = Math.abs(numeric);
  const rounded = Math.round(absolute * 10) / 10;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);

  return `${localizeDigits(text)}%`;
}

/** Counts and other whole numbers: `formatCount(33)` -> "৩৩" / "33". */
export function formatCount(value) {
  const numeric = toFiniteNumber(value);

  return numeric === null ? '—' : localizeDigits(Math.round(numeric));
}

/** `kg` -> "কেজি" (bn) / "kg" (en). Unknown units are shown as-is. */
export function formatUnit(unit) {
  if (!unit) {
    return '';
  }

  const key = String(unit).toLowerCase();
  const labels = isBengali() ? BENGALI_UNIT_LABELS : ENGLISH_UNIT_LABELS;

  return labels[key] ?? String(unit);
}

/** `kg` -> "প্রতি কেজি" (bn) / "per kg" (en). */
export function formatUnitLabel(unit) {
  const label = formatUnit(unit);

  if (!label) {
    return '';
  }

  return isBengali() ? `প্রতি ${label}` : `per ${label}`;
}

/**
 * Market date in Asia/Dhaka (UTC+6, no daylight saving).
 * `formatBengaliDate(new Date())` ->
 *   bn: "শনিবার, ৫ ডিসেম্বর ২০২৬"
 *   en: "Saturday, 5 December 2026"
 */
export function formatBengaliDate(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return '';
  }

  const dhakaTime = new Date(date.getTime() + 6 * 60 * 60 * 1000);
  const weekdayIndex = dhakaTime.getUTCDay();
  const monthIndex = dhakaTime.getUTCMonth();
  const day = dhakaTime.getUTCDate();
  const year = dhakaTime.getUTCFullYear();

  if (isBengali()) {
    return `${BENGALI_WEEKDAYS[weekdayIndex]}, ${toBengaliDigits(day)} ${BENGALI_MONTHS[monthIndex]} ${toBengaliDigits(year)}`;
  }

  return `${ENGLISH_WEEKDAYS[weekdayIndex]}, ${day} ${ENGLISH_MONTHS[monthIndex]} ${year}`;
}

/** Screen-reader friendly description of a price change. */
export function formatChangePhrase(change) {
  if (!change) {
    return isBengali()
      ? 'দাম পরিবর্তনের তথ্য নেই'
      : 'No price change data';
  }

  if (change.dir === 'up') {
    return isBengali()
      ? `দাম বেড়েছে ${formatPercent(change.pct)}`
      : `Price up ${formatPercent(change.pct)}`;
  }

  if (change.dir === 'down') {
    return isBengali()
      ? `দাম কমেছে ${formatPercent(change.pct)}`
      : `Price down ${formatPercent(change.pct)}`;
  }

  return isBengali() ? 'দাম অপরিবর্তিত' : 'Price unchanged';
}
