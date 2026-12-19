const locale = lang => (lang === 'en' ? 'en-US' : 'bn-BD');

export function formatDate(value, lang = 'bn', style = 'long') {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(locale(lang), {
    day: style === 'long' ? 'numeric' : undefined,
    month: style === 'long' ? 'long' : 'short',
    year: 'numeric',
  }).format(date);
}

export function estimateReadingMinutes(html) {
  const text = String(html || '').replace(/<[^>]*>/g, ' ');
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function readingLabel(minutes, lang = 'bn') {
  if (!minutes) return '';
  const n = new Intl.NumberFormat(locale(lang)).format(minutes);
  return lang === 'en' ? `${n} min read` : `${n} মিনিটে পড়া`;
}

// First visible character of a title (a Bengali letter may be several code points)
export function firstLetter(text) {
  const value = String(text || '').trim();
  if (!value) return '?';
  if (typeof Intl.Segmenter === 'function') {
    const [first] = new Intl.Segmenter('bn', { granularity: 'grapheme' }).segment(value);
    if (first) return first.segment;
  }
  return value.charAt(0);
}

export function timeAgo(dateString) {
  const seconds = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);
  const steps = [
    ['y', 31536000],
    ['mo', 2592000],
    ['d', 86400],
    ['h', 3600],
    ['m', 60],
  ];
  for (const [label, secs] of steps) {
    const count = Math.floor(seconds / secs);
    if (count >= 1) return `${count}${label} ago`;
  }
  return 'just now';
}

// Words in a piece of editor HTML (used for the "at least N words" check)
export function countWords(html) {
  const text = String(html || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ');
  return text.trim().split(/\s+/).filter(Boolean).length;
}
