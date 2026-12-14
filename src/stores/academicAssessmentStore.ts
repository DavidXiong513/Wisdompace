import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AssessmentRecord, Intent, ItemId, Role, Stage, TalentItemId } from '@/types/academic-assessment';
import { defaultRecordName } from '@/lib/academic-assessment/engine';

export type Step = 'role' | 'stage' | 'province' | 'intro' | 'items' | 'result' | 'history';

const STORAGE_KEY = 'wp-academic-assessment-storage';

interface AcademicAssessmentState {
  records: AssessmentRecord[];
  activeId: string | null;
  step: Step;
  /** 对比基准记录；null 表示用默认（上一条已完成） */
  compareId: string | null;

  startNew: () => void;
  setRole: (role: Role) => void;
  setStage: (stage: Stage) => void;
  setProvince: (province: string) => void;
  startItems: () => void;
  goBack: () => void;
  setScore: (id: ItemId, score: number) => void;
  /** 标记「不清楚」：true 记为 null（不计入计算），false 回到未答 */
  setUnknown: (id: ItemId, unknown: boolean) => void;
  setIntent: (id: TalentItemId, intent: Intent) => void;
  finish: () => void;
  /** 重新测评：新建一条记录回到第一步（不能只是跳转到当前页） */
  reset: () => void;
  openRecord: (id: string) => void;
  openHistory: () => void;
  backToResult: () => void;
  deleteRecord: (id: string) => void;
  setCompare: (id: string | null) => void;
}

function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `aa-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function createRecord(existing: AssessmentRecord[]): AssessmentRecord {
  return {
    id: newId(),
    name: defaultRecordName(new Date(), existing.map((r) => r.name)),
    role: null,
    stage: null,
    province: '',
    scores: {},
    intents: {},
    createdAt: new Date().toISOString(),
    completedAt: null,
  };
}

function patchActive(
  records: AssessmentRecord[],
  activeId: string | null,
  patch: (r: AssessmentRecord) => AssessmentRecord
): AssessmentRecord[] {
  if (!activeId) return records;
  return records.map((r) => (r.id === activeId ? patch(r) : r));
}

function isRecord(v: unknown): v is AssessmentRecord {
  if (!v || typeof v !== 'object') return false;
  const r = v as Record<string, unknown>;
  return (
    typeof r.id === 'string' &&
    typeof r.name === 'string' &&
    (r.role === null || r.role === 'student' || r.role === 'parent') &&
    (r.stage === null || r.stage === 'junior' || r.stage === 'senior') &&
    typeof r.province === 'string' &&
    typeof r.scores === 'object' &&
    r.scores !== null &&
    (r.intents === undefined || typeof r.intents === 'object') &&
    typeof r.createdAt === 'string'
  );
}

export const useAcademicAssessmentStore = create<AcademicAssessmentState>()(
  persist(
    (set, get) => {
      const startNew = () => {
        const rec = createRecord(get().records);
        set((s) => ({ records: [rec, ...s.records], activeId: rec.id, step: 'role', compareId: null }));
      };

      return {
        records: [],
        activeId: null,
        step: 'role',
        compareId: null,

        startNew,

        setRole: (role) =>
          set((s) => ({
            records: patchActive(s.records, s.activeId, (r) => ({ ...r, role })),
            step: 'stage',
          })),

        setStage: (stage) =>
          set((s) => ({
            records: patchActive(s.records, s.activeId, (r) => ({ ...r, stage })),
            step: 'province',
          })),

        setProvince: (province) =>
          set((s) => ({
            records: patchActive(s.records, s.activeId, (r) => ({ ...r, province })),
            step: 'intro',
          })),

        startItems: () => set({ step: 'items' }),

        goBack: () => {
          const order: Step[] = ['role', 'stage', 'province', 'intro', 'items'];
          const cur = get().step;
          const idx = order.indexOf(cur);
          if (idx > 0) set({ step: order[idx - 1] });
        },

        setScore: (id, score) =>
          set((s) => ({
            records: patchActive(s.records, s.activeId, (r) => ({
              ...r,
              scores: { ...r.scores, [id]: score },
            })),
          })),

        setUnknown: (id, unknown) =>
          set((s) => ({
            records: patchActive(s.records, s.activeId, (r) => {
              const next = { ...r.scores };
              if (unknown) {
                next[id] = null;
              } else {
                delete next[id];
              }
              return { ...r, scores: next };
            }),
          })),

        setIntent: (id, intent) =>
          set((s) => ({
            records: patchActive(s.records, s.activeId, (r) => ({
              ...r,
              intents: { ...r.intents, [id]: intent },
            })),
          })),

        finish: () =>
          set((s) => ({
            records: patchActive(s.records, s.activeId, (r) => ({
              ...r,
              completedAt: r.completedAt ?? new Date().toISOString(),
            })),
            step: 'result',
            compareId: null,
          })),

        reset: startNew,

        openRecord: (id) => {
          const rec = get().records.find((r) => r.id === id);
          if (!rec) return;
          // 未完成的记录回到第一个还没填的步骤，而不是一律回到第一步
          let step: Step = 'role';
          if (rec.role) step = 'stage';
          if (rec.role && rec.stage) step = 'province';
          if (rec.role && rec.stage && rec.province) step = 'items';
          set({ activeId: id, compareId: null, step: rec.completedAt ? 'result' : step });
        },

        openHistory: () => set({ step: 'history' }),

        backToResult: () => set({ step: 'result' }),

        deleteRecord: (id) =>
          set((s) => {
            const records = s.records.filter((r) => r.id !== id);
            const stillActive = s.activeId === id ? null : s.activeId;
            return {
              records,
              activeId: stillActive,
              step: stillActive ? s.step : 'history',
              compareId: s.compareId === id ? null : s.compareId,
            };
          }),

        setCompare: (id) => set({ compareId: id }),
      };
    },
    {
      name: STORAGE_KEY,
      // 自定义 storage：坏数据直接丢弃，回退初始状态（emotionalAssessmentStore 同款）
      storage: {
        getItem: (name) => {
          try {
            const raw = localStorage.getItem(name);
            if (!raw) return null;
            if (raw.length > 500000) return null;
            const parsed: unknown = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object') return null;
            const state = (parsed as { state?: unknown }).state;
            if (!state || typeof state !== 'object') return null;
            const st = state as Record<string, unknown>;
            const records = Array.isArray(st.records)
              ? st.records.filter(isRecord).map((r) => ({ ...r, intents: r.intents ?? {} }))
              : [];
            const activeId =
              typeof st.activeId === 'string' && records.some((r) => r.id === st.activeId)
                ? st.activeId
                : null;
            const step = typeof st.step === 'string' ? (st.step as Step) : 'role';
            const compareId = typeof st.compareId === 'string' ? st.compareId : null;
            return { state: { records, activeId, step, compareId }, version: 0 };
          } catch {
            return null;
          }
        },
        setItem: (name, value) => {
          localStorage.setItem(name, JSON.stringify(value));
        },
        removeItem: () => {
          localStorage.removeItem(STORAGE_KEY);
        },
      },
    }
  )
);

export function useActiveRecord(): AssessmentRecord | null {
  const records = useAcademicAssessmentStore((s) => s.records);
  const activeId = useAcademicAssessmentStore((s) => s.activeId);
  return records.find((r) => r.id === activeId) ?? null;
}

