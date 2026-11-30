import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Candidate,
  CandidateRelation,
  ChildrenStatus,
  MaritalStatus,
  ParentsStatus,
  RelationQuality,
} from '@/data/ta-worth-trust/trustData';
import { syncToolState, fetchToolState } from '@/lib/sync-tool-state';

export const TRUST_STORAGE_KEY = 'wp-ta-worth-trust';

/** 云端同步用的 key（progress 表 category='tool-state'） */
const CLOUD_KEY = 'ta-worth-trust';

export type TrustPhase = 'social' | 'nominate' | 'evaluate' | 'alternative' | 'report';

interface TrustState {
  phase: TrustPhase;

  /* ── 阶段一：社交状况 ── */
  marital: MaritalStatus | null;
  childrenStatus: ChildrenStatus | null;
  parentsAlive: ParentsStatus | null;
  siblingRelation: RelationQuality | null;
  closeFriends: number | null;
  isSolo: boolean | null;

  /* ── 阶段二 / 三：候选人与其评分 ── */
  candidates: Candidate[];
  /** candidateId → (dimensionId → 1-5) */
  scores: Record<string, Record<string, number>>;

  /** 本地最后修改时间（云端合并用，不参与界面） */
  lastUpdated: number;

  setPhase: (phase: TrustPhase) => void;

  setMarital: (v: MaritalStatus) => void;
  setChildrenStatus: (v: ChildrenStatus) => void;
  setParentsAlive: (v: ParentsStatus) => void;
  setSiblingRelation: (v: RelationQuality) => void;
  setCloseFriends: (v: number) => void;
  setIsSolo: (v: boolean) => void;

  addCandidate: (relation: CandidateRelation) => void;
  removeCandidate: (id: string) => void;
  updateCandidate: (id: string, field: 'name' | 'phone', value: string) => void;
  setScore: (candidateId: string, dimensionId: string, score: number) => void;

  reset: () => void;
}

const initial = {
  phase: 'social' as TrustPhase,
  marital: null as MaritalStatus | null,
  childrenStatus: null as ChildrenStatus | null,
  parentsAlive: null as ParentsStatus | null,
  siblingRelation: null as RelationQuality | null,
  closeFriends: null as number | null,
  isSolo: null as boolean | null,
  candidates: [] as Candidate[],
  scores: {} as Record<string, Record<string, number>>,
  lastUpdated: 0,
};

/** 候选人 id：优先用 randomUUID，退回到时间戳 + 随机串（同一毫秒内也不会撞） */
function newCandidateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `cand_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export const useTrustStore = create<TrustState>()(
  persist(
    (set) => ({
      ...initial,

      setPhase: (phase) => set({ phase, lastUpdated: Date.now() }),

      setMarital: (marital) => set({ marital, lastUpdated: Date.now() }),
      setChildrenStatus: (childrenStatus) => set({ childrenStatus, lastUpdated: Date.now() }),
      setParentsAlive: (parentsAlive) => set({ parentsAlive, lastUpdated: Date.now() }),
      setSiblingRelation: (siblingRelation) =>
        set({ siblingRelation, lastUpdated: Date.now() }),
      setCloseFriends: (closeFriends) => set({ closeFriends, lastUpdated: Date.now() }),
      setIsSolo: (isSolo) => set({ isSolo, lastUpdated: Date.now() }),

      addCandidate: (relation) =>
        set((state) => ({
          candidates: [...state.candidates, { id: newCandidateId(), name: '', relation }],
          lastUpdated: Date.now(),
        })),
      removeCandidate: (id) =>
        set((state) => {
          const scores = { ...state.scores };
          delete scores[id];
          return {
            candidates: state.candidates.filter((c) => c.id !== id),
            scores,
            lastUpdated: Date.now(),
          };
        }),
      updateCandidate: (id, field, value) =>
        set((state) => ({
          candidates: state.candidates.map((c) => (c.id === id ? { ...c, [field]: value } : c)),
          lastUpdated: Date.now(),
        })),
      setScore: (candidateId, dimensionId, score) =>
        set((state) => ({
          scores: {
            ...state.scores,
            [candidateId]: { ...(state.scores[candidateId] ?? {}), [dimensionId]: score },
          },
          lastUpdated: Date.now(),
        })),

      reset: () => set({ ...initial, lastUpdated: Date.now() }),
    }),
    {
      name: TRUST_STORAGE_KEY,
      version: 1,
      merge: (persisted, current) => {
        const saved = persisted as Partial<TrustState> | undefined;
        return {
          ...current,
          ...saved,
          candidates: Array.isArray(saved?.candidates) ? [...saved.candidates] : [],
          scores: { ...(saved?.scores ?? {}) },
          // 旧数据缺 phase 时回到第一步，避免停在只有半截内容的报告页
          phase: saved?.phase ?? 'social',
          closeFriends: typeof saved?.closeFriends === 'number' ? saved.closeFriends : null,
          isSolo: typeof saved?.isSolo === 'boolean' ? saved.isSolo : null,
          lastUpdated: typeof saved?.lastUpdated === 'number' ? saved.lastUpdated : 0,
        };
      },
      onRehydrateStorage: () => (state, error) => {
        if (error || !state) return;
        // 水合完成后拉云端：云端较新才覆盖，否则保留本机进度
        fetchToolState('tool-state', CLOUD_KEY)
          .then((cloud) => {
            if (!cloud) return;
            const c = cloud as Partial<TrustState>;
            const cloudTime = typeof c.lastUpdated === 'number' ? c.lastUpdated : 0;
            if (cloudTime <= (state.lastUpdated ?? 0)) return;

            adoptingCloud = true;
            useTrustStore.setState({
              ...c,
              candidates: Array.isArray(c.candidates) ? [...c.candidates] : state.candidates,
              scores: { ...(c.scores ?? state.scores) },
              phase: c.phase ?? state.phase,
              lastUpdated: cloudTime,
            });
            adoptingCloud = false;
          })
          .catch(() => {
            // 拉取失败保持本地进度
          });
      },
    }
  )
);

/** 参与云端同步的字段（不含方法） */
function snapshot(s: TrustState) {
  return {
    phase: s.phase,
    marital: s.marital,
    childrenStatus: s.childrenStatus,
    parentsAlive: s.parentsAlive,
    siblingRelation: s.siblingRelation,
    closeFriends: s.closeFriends,
    isSolo: s.isSolo,
    candidates: s.candidates,
    scores: s.scores,
    lastUpdated: s.lastUpdated,
  };
}

/** 从云端取回数据时的写入标记：避免把「读回来的」又当成「用户改的」同步回去 */
let adoptingCloud = false;

// 单一订阅点做云端同步（syncToolState 内部已 1.5s 防抖，且只在登录时发请求）
useTrustStore.subscribe((state) => {
  if (adoptingCloud) return;
  // 什么都没填（且从未操作过）就别落库，避免把「点进来看一眼」存成云端进度。
  // 用 lastUpdated 判断而不是只看字段是否为空：reset() 后字段全空但 lastUpdated 有值，
  // 这时要允许把「已清空」同步上去，否则用户在另一台设备上会被旧云端数据拉回旧报告。
  if (
    state.lastUpdated === 0 &&
    state.marital === null &&
    state.childrenStatus === null &&
    state.candidates.length === 0
  ) {
    return;
  }
  syncToolState('tool-state', CLOUD_KEY, snapshot(state));
});
