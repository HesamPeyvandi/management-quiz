// نگهداری وضعیت فقط در sessionStorage همین مرورگر؛ با بستن برگه پاک می‌شود.
import { isValidAnswer } from './scoring.js';

const KEY = 'major-quiz:v1';
const VIEWS = ['intro', 'question', 'review', 'result'];

export function load(questions) {
  try {
    const s = JSON.parse(sessionStorage.getItem(KEY));
    const ids = new Set(questions.map((q) => q.id));
    const valid =
      s &&
      VIEWS.includes(s.view) &&
      Array.isArray(s.order) &&
      s.order.length === ids.size &&
      new Set(s.order).size === ids.size &&
      s.order.every((id) => ids.has(id)) &&
      Number.isInteger(s.index) &&
      s.index >= 0 &&
      s.index < ids.size &&
      Object.entries(s.answers).every(([id, v]) => ids.has(id) && isValidAnswer(v));
    if (!valid) return null;
    const complete = Object.keys(s.answers).length === ids.size;
    if ((s.view === 'review' || s.view === 'result') && !complete) s.view = 'question';
    return s;
  } catch {
    return null;
  }
}

export function save(state) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* مرورگر ذخیره‌سازی را مسدود کرده؛ آزمون بدون آن هم کار می‌کند */
  }
}

export function clear() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
