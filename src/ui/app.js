import { QUESTIONS } from '../data/questions.js';
import { MAJORS } from '../data/majors.js';
import { createOrder } from '../logic/order.js';
import * as storage from '../logic/storage.js';
import { introView } from './intro.js';
import { questionView } from './question.js';
import { reviewView } from './review.js';
import { resultView } from './result.js';

const root = document.getElementById('app');
const byId = new Map(QUESTIONS.map((q) => [q.id, q]));
const fresh = () => ({ view: 'intro', order: createOrder(QUESTIONS), index: 0, answers: {}, fromReview: false });
let state = storage.load(QUESTIONS) ?? fresh();

function go(patch) {
  Object.assign(state, patch);
  storage.save(state);
  render(true);
}

function restart() {
  storage.clear();
  state = fresh();
  render(true);
}

function render(moveFocus) {
  const last = QUESTIONS.length - 1;
  const views = {
    intro: () => introView({ onStart: () => go({ view: 'question' }) }),
    question: () => questionView({
      ...state,
      question: byId.get(state.order[state.index]),
      onAnswer: (id, value) => {
        state.answers[id] = value;
        storage.save(state);
      },
      onPrev: () => go({ index: Math.max(0, state.index - 1), fromReview: false }),
      onNext: () =>
        state.fromReview || state.index === last
          ? go({ view: 'review', fromReview: false })
          : go({ index: state.index + 1 }),
      onRestart: restart,
    }),
    review: () => reviewView({
      ...state,
      questions: QUESTIONS,
      onEdit: (index) => go({ view: 'question', index, fromReview: true }),
      onBack: () => go({ view: 'question', index: last, fromReview: false }),
      onSubmit: () => go({ view: 'result' }),
      onRestart: restart,
    }),
    result: () => resultView({
      questions: QUESTIONS,
      majors: MAJORS,
      answers: state.answers,
      onReview: () => go({ view: 'review' }),
      onRestart: restart,
    }),
  };
  root.replaceChildren(views[state.view]());
  if (moveFocus) {
    window.scrollTo(0, 0);
    root.querySelector('[tabindex="-1"]')?.focus({ preventScroll: true });
  }
}

// کلیدهای ۱ تا ۵ (فارسی یا لاتین) برای انتخاب پاسخ.
document.addEventListener('keydown', (e) => {
  if (state.view !== 'question' || e.ctrlKey || e.metaKey || e.altKey) return;
  const value = '12345'.indexOf(e.key) + 1 || '۱۲۳۴۵'.indexOf(e.key) + 1;
  if (value) root.querySelector(`input[value="${value}"]`)?.click();
});

render(false);
