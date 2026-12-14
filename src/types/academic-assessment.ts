export type Role = 'student' | 'parent';
export type Stage = 'junior' | 'senior';
export type ItemId = 'logic' | 'memory' | 'language' | 'art' | 'sports';
export type AcademicItemId = 'logic' | 'memory' | 'language';
/** 特长是否打算走升学通道 */
export type Intent = 'path' | 'hobby' | 'unsure';
export type TalentItemId = 'art' | 'sports';
export const TALENT_ITEMS: TalentItemId[] = ['art', 'sports'];

export const ACADEMIC_ITEMS: AcademicItemId[] = ['logic', 'memory', 'language'];
export const ALL_ITEMS: ItemId[] = ['logic', 'memory', 'language', 'art', 'sports'];

export interface Band {
  /** 闭区间，含两端 */
  range: [number, number];
  junior: string;
  senior: string;
}

export interface ItemDef {
  id: ItemId;
  title: string;
  /** 这项在测什么 */
  what: string;
  /** 它不代表什么（可选） */
  notMean?: string;
  /** 是否计入学术三项总分 */
  academic: boolean;
  bands: Band[];
}

export interface AssessmentRecord {
  id: string;
  /** 默认「20261213的记录」，同日多条自动加序号 */
  name: string;
  /** 未选时为 null：记录从第一步创建，选择逐步写入 */
  role: Role | null;
  stage: Stage | null;
  province: string;
  scores: Partial<Record<ItemId, number | null>>;
  /** 特长意向：才艺与体育各一个 */
  intents: Partial<Record<TalentItemId, Intent>>;
  createdAt: string;
  completedAt: string | null;
}

export type StructureType =
  | 'balanced'
  | 'logic'
  | 'memory'
  | 'language'
  | 'weak'
  | 'low'
  | 'unknown';

export interface Structure {
  type: StructureType;
  label: string;
  desc: string;
}

export interface Advice {
  item: AcademicItemId | null;
  gap: number | null;
  nextBand: number | null;
  other: AcademicItemId | null;
}

/** 学术三项总分。max 随「不清楚」的项数变化，不满 30。 */
export interface Total {
  total: number;
  max: number;
  /** 填了「不清楚」的学术项 */
  unknown: AcademicItemId[];
}
