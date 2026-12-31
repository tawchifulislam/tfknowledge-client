'use client';

import { useEffect, useSyncExternalStore } from 'react';
import words from '@/lib/uiWords';

const KEY = 'tfk-ui-lang';
const pairs = words.trim().split('\n').map(line => line.split('|'));
const toBn = new Map(pairs);
const toEn = new Map(pairs.map(([en, bn]) => [bn, en]));
// never touch what people wrote
const SKIP = '.article-body, [contenteditable="true"], textarea, script, style, [data-no-translate]';
const ATTRS = ['placeholder', 'aria-label', 'title'];
const seen = new WeakMap();

const listeners = new Set();
const read = () => {
  try {
    return localStorage.getItem(KEY) || 'en';
  } catch {
    return 'en';
  }
};
const subscribe = fn => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

// text with a number in it
const UNITS = { y: 'বছর', mo: 'মাস', d: 'দিন', h: 'ঘণ্টা', m: 'মিনিট' };
const PATTERNS = [
  [/^(\d+) of (\d+)$/, (done, all) => `${all}টির মধ্যে ${done}টি`],
  [/^(\d+)(y|mo|d|h|m) ago$/, (n, unit) => `${n} ${UNITS[unit]} আগে`],
  [/^(\d+) min read$/, n => `${n} মিনিটে পড়া`],
  [/^(\d+) more words? to go before you can send it\.$/, n => `পাঠাতে আরও ${n}টি শব্দ লাগবে।`],
  [/^(\d+) read$/, n => `${n}টি পড়া`],
];
const fromPattern = value => {
  for (const [pattern, build] of PATTERNS) {
    const match = value.match(pattern);
    if (match) return build(...match.slice(1));
  }
  return undefined;
};

// remembers the original of each piece of text, so switching back is exact
function convert(owner, key, value, lang, write) {
  const store = seen.get(owner) ?? {};
  const old = store[key];
  const original = old && old.shown === value ? old.original : value;
  const clean = original.replace(/\s+/g, ' ').trim();
  const count = lang === 'bn' ? clean.match(/^Comments \((\d+)\)$/) : clean.match(/^মন্তব্য \((\d+)\)$/);
  const found = count
    ? `${lang === 'bn' ? 'মন্তব্য' : 'Comments'} (${count[1]})`
    : (lang === 'bn' ? toBn : toEn).get(clean);
  const text = found ?? (lang === 'bn' ? fromPattern(clean) : undefined);
  const shown = text ? original.replace(original.trim(), () => text) : original;
  store[key] = { original, shown };
  seen.set(owner, store);
  if (shown !== value) write(shown);
}

function translate(lang) {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.nodeValue.trim() || node.parentElement?.closest(SKIP)) continue;
    convert(node, 'text', node.nodeValue, lang, next => (node.nodeValue = next));
  }
  document.querySelectorAll('[placeholder], [aria-label], [title]').forEach(element => {
    if (element.matches('[contenteditable="true"]')) return;
    ATTRS.forEach(name => {
      const value = element.getAttribute(name);
      if (value) convert(element, name, value, lang, next => element.setAttribute(name, next));
    });
  });
}

export default function LanguageToggle() {
  const lang = useSyncExternalStore(subscribe, read, () => 'en');

  useEffect(() => {
    document.documentElement.lang = lang;
    let frame = 0;
    const run = () => {
      frame = 0;
      translate(lang);
      if (lang === read()) delete document.documentElement.dataset.i18n;
    };
    const schedule = () => (frame ||= requestAnimationFrame(run));
    schedule();
    // typing in the editor changes nothing that needs translating
    const isUserArea = node => (node.nodeType === 1 ? node : node.parentElement)?.closest(SKIP);
    const observer = new MutationObserver(changes => {
      if (changes.some(change => !isUserArea(change.target))) schedule();
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [lang]);

  const choose = next => {
    try {
      localStorage.setItem(KEY, next);
    } catch {
      return;
    }
    listeners.forEach(fn => fn());
  };

  return (
    <div role="group" aria-label="Language" data-no-translate className="flex rounded-full border border-border p-0.5 text-xs">
      {[['bn', 'BN'], ['en', 'EN']].map(([key, label]) => (
        <button
          key={key}
          type="button"
          aria-pressed={lang === key}
          onClick={() => choose(key)}
          className={`${lang === key ? 'max-sm:hidden' : ''} cursor-pointer rounded-full px-2.5 py-1.5 font-medium ${lang === key ? 'bg-accent-soft text-accent' : 'text-text-muted'}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
