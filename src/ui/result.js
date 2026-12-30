import { DISCLAIMER, TECH_VS_IS, WEAK_MESSAGE } from '../data/texts.js';
import { scoreMajors, rank, interpret } from '../logic/scoring.js';
import { h, fa, restartButton } from './dom.js';

const list = new Intl.ListFormat('fa-IR', { type: 'conjunction' });
const PLACE = { 1: 'اول', 2: 'دوم', 3: 'سوم' };

const placeLabel = (r) => `رتبه ${r.tied ? 'مشترک ' : ''}${PLACE[r.rank] ?? fa(r.rank)}`;
const scoreText = (r) => `${fa(r.score)} از ${fa(100)}`;

const LEVEL_LEAD = {
  'علاقه زیاد': 'پاسخ‌های شما علاقه زیادی به این حوزه نشان می‌دهد.',
  'علاقه متوسط': 'پاسخ‌های شما علاقه متوسطی به این حوزه نشان می‌دهد.',
  'علاقه نسبتاً کم': 'پاسخ‌های شما فعلاً علاقه نسبتاً کمی به این حوزه نشان می‌دهد.',
  'علاقه بسیار کم': 'پاسخ‌های شما فعلاً علاقه بسیار کمی به این حوزه نشان می‌دهد.',
};

// دلیل نتیجه بر پایهٔ پاسخ‌های خود دانشجو: حداکثر سه عبارت با بیشترین امتیاز.
function reasons(major, questions, answers) {
  const own = questions
    .filter((q) => q.major === major.id && answers[q.id] >= 3)
    .sort((a, b) => answers[b.id] - answers[a.id]);
  const top = own.slice(0, 3);
  if (!top.length) return null;
  return h('div', { class: 'why' },
    h('p', {}, `امتیاز ${major.name} از پنج پاسخ شما در همین حوزه به دست آمده است. از جمله به این عبارت‌ها امتیاز بالاتری داده‌اید:`),
    h('ul', {}, top.map((q) => h('li', {}, q.text, ' ', h('b', {}, `(${fa(answers[q.id])} از ${fa(5)})`)))));
}

function headline(ranked, info) {
  const names = (items) => list.format(items.map((r) => r.name));
  if (info.weak) {
    return [h('p', { class: 'verdict' }, 'هنوز گرایش برجسته‌ای مشخص نیست'), h('p', {}, WEAK_MESSAGE)];
  }
  if (info.flat) {
    return [
      h('p', { class: 'verdict' }, 'علاقه شما به هر هفت گرایش برابر است'),
      h('p', {}, `امتیاز همه گرایش‌ها ${scoreText(ranked[0])} است و هیچ‌کدام بر دیگری برتری ندارد.`),
    ];
  }
  if (info.gap === 'combined') {
    return [
      h('p', { class: 'kicker' }, 'نتیجه ترکیبی'),
      h('p', { class: 'verdict' }, names(info.combined)),
      h('p', { class: 'scores' }, info.combined.map((r) => h('span', {}, `${r.name}: ${scoreText(r)}`))),
      h('p', {}, info.difference === 0
        ? 'این گرایش‌ها امتیاز برابر و رتبه مشترک اول دارند.'
        : `فاصله امتیاز اول و دوم ${fa(info.difference)} است؛ این گرایش‌ها تقریباً هم‌سطح‌اند.`),
    ];
  }
  const [first, second] = ranked;
  return [
    h('p', { class: 'kicker' }, 'گرایش اول'),
    h('p', { class: 'verdict' }, first.name),
    h('p', { class: 'scores' }, h('span', {}, scoreText(first)), h('span', {}, first.level)),
    h('p', {}, info.gap === 'slight'
      ? `گرایش ${first.name} کمی برتری دارد، اما ${names(ranked.filter((r) => r.score === second.score))} نیز نزدیک است.`
      : `گرایش ${first.name} برتری قابل‌توجهی دارد.`),
  ];
}

export function resultView({ questions, majors, answers, onReview, onRestart }) {
  const ranked = rank(scoreMajors(answers, questions, majors));
  const info = interpret(ranked);

  // گرایش‌هایی که دلیلشان زیر عنوان توضیح داده می‌شود.
  const explained = info.weak || info.flat ? [] : info.gap === 'combined' ? info.combined : [ranked[0]];
  const others = info.featured.filter((r) => !explained.includes(r));

  return h('section', { class: 'result' },
    h('div', { class: 'card hero' },
      h('h1', { tabindex: '-1' }, 'نتیجه آزمون'),
      headline(ranked, info),
      explained.map((r) => reasons(r, questions, answers))),

    !info.flat && others.length > 0 && h('div', { class: 'card' },
      h('h2', {}, info.weak ? 'گزینه‌های اولیه برای بررسی بیشتر' : 'گرایش‌های بعدی'),
      h('div', { class: 'podium' }, others.map((r) =>
        h('article', {},
          h('p', { class: 'kicker' }, info.weak ? (r.tied ? 'امتیاز مشترک' : 'گزینه اولیه') : placeLabel(r)),
          h('h3', {}, r.name),
          h('p', {}, `${scoreText(r)} · ${r.level}`))))),

    h('div', { class: 'card' },
      h('h2', {}, 'مقایسه هر هفت گرایش'),
      h('ol', { class: 'chart' }, ranked.map((r) =>
        h('li', { class: !info.weak && !info.flat && r.rank <= 3 ? 'top' : '' },
          h('div', { class: 'row' },
            h('span', {}, `${info.weak ? '' : `${fa(r.rank)}. `}${r.name}`, r.tied && h('small', {}, ' (مشترک)')),
            h('span', { class: 'muted' }, `${scoreText(r)} · ${r.level}`)),
          h('div', { class: 'track', 'aria-hidden': 'true' }, h('div', { class: 'fill', style: `width:${r.score}%` })))))),

    h('div', { class: 'card' },
      h('h2', {}, 'آشنایی با گرایش‌ها'),
      ranked.map((r) =>
        h('details', { open: info.featured.includes(r) && !info.flat },
          h('summary', {}, h('span', {}, `${r.name} `, h('small', { dir: 'ltr' }, r.english)), h('span', { class: 'muted' }, fa(r.score))),
          h('p', {}, LEVEL_LEAD[r.level]),
          h('p', {}, r.description),
          h('p', {}, h('b', {}, 'فعالیت‌های مرتبط: '), r.activities))),
      h('div', { class: 'aside' },
        h('h3', {}, 'تفاوت فناوری و سیستم اطلاعاتی'),
        TECH_VS_IS.map((t) => h('p', {}, t)))),

    h('div', { class: 'card' },
      h('h2', {}, 'این نتیجه را چطور بخوانیم'),
      DISCLAIMER.map((t) => h('p', {}, t)),
      h('div', { class: 'actions spread' },
        h('button', { type: 'button', class: 'btn', onclick: onReview }, 'مرور پاسخ‌ها'),
        restartButton(onRestart, 'شروع مجدد آزمون', 'btn primary'))),
  );
}
