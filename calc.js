import { ELEMENTS, BY_NAME, YEAR_SIGN, TIME_SLOTS } from './data.js';

// Local civil date only. No Date parsing or timezone conversion.
export function calculate(date, time = null) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) throw new Error('Укажи дату рождения полностью.');
  const [, ys, ms, ds] = match;
  const y = Number(ys), m = Number(ms), d = Number(ds);
  const leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (y < 1 || m < 1 || m > 12 || d < 1 || d > days[m - 1]) throw new Error('Проверь дату: такого дня нет в календаре.');
  const effectiveMonth = d >= 22 ? m : (m - 1 || 12);
  const core = ELEMENTS.find(x => x.monthStart === effectiveMonth).animal;
  const cy = y - Number(m < 3 || (m === 3 && d < 22));
  const roots = YEAR_SIGN[((cy % 12) + 12) % 12];
  let engine = null, joint = null;
  if (time !== null) {
    const tm = /^(\d{2}):(\d{2})$/.exec(time);
    if (!tm || +tm[1] > 23 || +tm[2] > 59) throw new Error('Укажи время от 00:00 до 23:59.');
    const h = +tm[1], minute = +tm[2];
    const idx = Math.floor(((h - 5 + 24) % 24) / 2);
    engine = TIME_SLOTS[idx];
    if (minute === 0 && h % 2 === 1) joint = TIME_SLOTS[(idx + 11) % 12];
  }
  return { roots, core, engine, joint };
}

export function toReference(result) {
  const pair = name => [name, BY_NAME[name].element];
  const out = { 'ядро': pair(result.core), 'корни': pair(result.roots) };
  if (result.engine) out['движок'] = pair(result.engine);
  if (result.joint) out['движок_стык'] = pair(result.joint);
  return out;
}
