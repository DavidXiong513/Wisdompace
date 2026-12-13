import {
  ACADEMIC_ITEMS,
  AcademicItemId,
  Advice,
  ItemId,
  Structure,
  StructureType,
} from '@/types/academic-assessment';
import { STRUCTURE_TEXT } from '@/data/academic-assessment/content';

/** 档位边界：0 ｜ 1–2 ｜ 3–4 ｜ 5–6 ｜ 7–8 ｜ 9–10 */
const BAND_STARTS = [0, 1, 3, 5, 7, 9];

export function bandIndex(score: number): number {
  let idx = 0;
  for (let i = 0; i < BAND_STARTS.length; i++) {
    if (score >= BAND_STARTS[i]) idx = i;
  }
  return idx;
}

/** 下一档的起始分；已在最高档（≥9）时返回 null */
export function nextBandStart(score: number): number | null {
  for (const start of BAND_STARTS) {
    if (start > score) return start;
  }
  return null;
}

function get(scores: Partial<Record<ItemId, number>>, id: AcademicItemId): number {
  const v = scores[id];
  return typeof v === 'number' ? v : 0;
}

/** 学术三项总分：等权相加，满分 30。不加权——权重没有依据，本身就是无源数据。 */
export function academicTotal(scores: Partial<Record<ItemId, number>>): number {
  return ACADEMIC_ITEMS.reduce((sum, id) => sum + get(scores, id), 0);
}

export function detectStructure(scores: Partial<Record<ItemId, number>>): Structure {
  const logic = get(scores, 'logic');
  const memory = get(scores, 'memory');
  const language = get(scores, 'language');
  const vals = [logic, memory, language];
  const max = Math.max(...vals);

  const mk = (type: StructureType): Structure => ({ type, ...STRUCTURE_TEXT[type] });

  // 三项都在低位
  if (max <= 4) return mk('low');

  // 偏科：某项比其余两项均低 ≥ 3
  const weak = ACADEMIC_ITEMS.find((id) => {
    const v = get(scores, id);
    const others = ACADEMIC_ITEMS.filter((x) => x !== id).map((x) => get(scores, x));
    return others.every((o) => o - v >= 3);
  });
  if (weak) return mk('weak');

  // 突出：某项比其余两项均高 ≥ 2
  const strong = ACADEMIC_ITEMS.find((id) => {
    const v = get(scores, id);
    const others = ACADEMIC_ITEMS.filter((x) => x !== id).map((x) => get(scores, x));
    return others.every((o) => v - o >= 2);
  });
  if (strong) return mk(strong);

  return mk('balanced');
}

/**
 * 行动建议：优先补「离上一档只差 1–2 分」的那一项，而不是最弱项。
 * 已在 7 分以上的项边际收益递减，先从 7 分以下的项里挑；都不满足再放宽到 9 分以下。
 */
export function pickAdvice(scores: Partial<Record<ItemId, number>>): Advice {
  const withGap = ACADEMIC_ITEMS.map((id) => {
    const v = get(scores, id);
    const next = nextBandStart(v);
    return { id, score: v, next, gap: next === null ? null : next - v };
  });

  const pickFrom = (pool: typeof withGap) =>
    pool
      .filter((x) => x.gap !== null)
      .sort((a, b) => {
        if (a.gap !== b.gap) return (a.gap as number) - (b.gap as number);
        return a.score - b.score;
      })[0];

  let chosen = pickFrom(withGap.filter((x) => x.score < 7));
  if (!chosen) chosen = pickFrom(withGap.filter((x) => x.score < 9));

  if (!chosen) {
    return { item: null, gap: null, nextBand: null, other: null };
  }

  const others = withGap.filter((x) => x.id !== chosen.id).sort((a, b) => b.score - a.score);

  return {
    item: chosen.id,
    gap: chosen.gap,
    nextBand: chosen.next,
    other: others.length ? others[0].id : null,
  };
}

/** 默认记录名：20261213的记录；同日多条自动加序号 */
export function defaultRecordName(date: Date, existing: string[]): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const base = `${y}${m}${d}的记录`;
  if (!existing.includes(base)) return base;
  let n = 2;
  while (existing.includes(`${base} ${n}`)) n++;
  return `${base} ${n}`;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatSigned(n: number): string {
  return n > 0 ? `+${n}` : `${n}`;
}
