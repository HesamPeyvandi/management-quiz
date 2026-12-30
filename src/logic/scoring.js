// منطق محاسبه؛ مستقل از رابط کاربری.
export const WEAK_THRESHOLD = 50;

export const isValidAnswer = (v) => Number.isInteger(v) && v >= 1 && v <= 5;

export function levelFor(score) {
  if (score >= 75) return 'علاقه زیاد';
  if (score >= 50) return 'علاقه متوسط';
  if (score >= 25) return 'علاقه نسبتاً کم';
  return 'علاقه بسیار کم';
}

export const toScore = (raw) => (raw - 5) * 5;

export function scoreMajors(answers, questions, majors) {
  return majors.map((major) => {
    const own = questions.filter((q) => q.major === major.id);
    const raw = own.reduce((sum, q) => {
      if (!isValidAnswer(answers[q.id])) throw new Error(`Missing or invalid answer: ${q.id}`);
      return sum + answers[q.id];
    }, 0);
    const score = toScore(raw);
    return { ...major, raw, score, level: levelFor(score) };
  });
}

// رتبه‌بندی رقابتی: امتیازهای برابر رتبهٔ مشترک دارند (۱، ۱، ۳).
export function rank(results) {
  const sorted = [...results].sort((a, b) => b.score - a.score);
  return sorted.map((item) => ({
    ...item,
    rank: 1 + sorted.filter((o) => o.score > item.score).length,
    tied: sorted.filter((o) => o.score === item.score).length > 1,
  }));
}

export function interpret(ranked) {
  const [first, second] = ranked;
  const difference = first.score - second.score;
  const weak = first.score < WEAK_THRESHOLD;
  const gap = difference <= 5 ? 'combined' : difference <= 10 ? 'slight' : 'clear';
  // گرایش‌هایی که در «نتیجه ترکیبی» می‌آیند: همهٔ هم‌رتبه‌های اول، و در صورت نبود تساوی، هم‌رتبه‌های دوم.
  const leaders = ranked.filter((r) => r.score === first.score);
  const combined =
    gap !== 'combined' ? [] : leaders.length > 1 ? leaders : ranked.filter((r) => r.score >= second.score);
  return {
    difference,
    weak,
    gap,
    combined,
    leaders,
    featured: ranked.filter((r) => r.rank <= 3), // تساوی در رتبهٔ سوم حذف نمی‌شود
    flat: ranked.every((r) => r.score === first.score),
  };
}
