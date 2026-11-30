'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePersistHydrated } from '@/lib/hooks/usePersistHydrated';
import { useTrustStore, type TrustPhase } from '@/stores/trustStore';
import {
  maritalOptions,
  childrenOptions,
  parentsOptions,
  relationOptions,
  relationTypeOptions,
  evalDimensions,
  scoreOptions,
  alternativePlans,
  preflightPoints,
  agreementElements,
  activationModes,
  activationNote,
  conflictNotice,
  witnessFallback,
  medicalGap,
  calculateCandidateScore,
  getRecommendation,
  type MaritalStatus,
  type ChildrenStatus,
  type ParentsStatus,
  type RelationQuality,
  type CandidateRelation,
  type Candidate,
  type CandidateScore,
} from '@/data/ta-worth-trust/trustData';

// ── Radio 选择组件 ──
function RadioGroup<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const isActive = value === opt.value;
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`rounded-full border px-4 py-2 text-sm transition-all ${
              isActive
                ? 'border-[#C87941] bg-[#FDF5EE] font-semibold text-[#4A3728]'
                : 'border-[#E8D9C2] bg-white text-[#5A5A5A] hover:border-[#C87941]/50'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

// ── 评分选择组件 ──
function ScoreSelector({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <span className="shrink-0 text-[10px] sm:text-[11px] text-[#8A7E6A]">不符合</span>
      <div className="flex gap-1 sm:gap-1.5">
        {scoreOptions.map((opt) => {
          const isActive = value === opt.value;
          return (
            <button
              key={opt.value}
              onClick={() => onChange(opt.value)}
              className={`flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-lg border text-xs sm:text-sm font-bold transition-all ${
                isActive
                  ? 'border-[#C87941] bg-[#C87941] text-white'
                  : 'border-[#E8D9C2] bg-white text-[#8A7E6A] hover:border-[#C87941]/50'
              }`}
              title={opt.label}
            >
              {opt.value}
            </button>
          );
        })}
      </div>
      <span className="shrink-0 text-[10px] sm:text-[11px] text-[#8A7E6A]">符合</span>
    </div>
  );
}

// ── 先弄清三件事（设立窗口期 / 生效条件 / 四角色） ──
function PreflightSection() {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="rounded-xl border border-[#E8D9C2] bg-white p-6 shadow-sm">
      <span className="inline-block rounded-full bg-[#FDF5EE] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#C87941]">
        先弄清
      </span>
      <h3 className="mt-2 text-lg font-bold text-[#4A3728]">三件事，再看人选</h3>
      <p className="mt-1 text-sm text-[#8A7E6A]">
        这三条决定这件事能不能成，和「人选靠不靠得住」同样重要。点开看。
      </p>

      <div className="mt-4 space-y-2">
        {preflightPoints.map((p) => {
          const open = openId === p.id;
          return (
            <div
              key={p.id}
              className={`rounded-lg border transition-colors ${
                open ? 'border-[#C87941]/50 bg-[#FDF5EE]/60' : 'border-[#E8D9C2] bg-[#FAF8F3]'
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenId(open ? null : p.id)}
                className="flex w-full items-start gap-2.5 p-3.5 text-left"
              >
                <span className="mt-0.5 shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-[#A85E2D]">
                  {p.tag}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-[#4A3728]">{p.title}</span>
                  <span className="mt-0.5 block text-[12.5px] leading-[1.7] text-[#6A6256]">
                    {p.summary}
                  </span>
                </span>
                <span
                  className={`mt-1 shrink-0 text-[10px] text-[#A8927A] transition-transform ${
                    open ? 'rotate-180' : ''
                  }`}
                >
                  ▼
                </span>
              </button>

              {open && (
                <ul className="space-y-1.5 px-3.5 pb-3.5">
                  {p.details.map((d) => (
                    <li
                      key={d}
                      className="flex gap-2 text-[12.5px] leading-[1.75] text-[#5A5A5A]"
                    >
                      <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#C9B49A]" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── 阶段一：社交状况评估 ──
function SocialPhase({
  marital,
  childrenStatus,
  parentsAlive,
  siblingRelation,
  closeFriends,
  isSolo,
  onMarital,
  onChildren,
  onParents,
  onSibling,
  onFriends,
  onSolo,
  onNext,
}: {
  marital: MaritalStatus | null;
  childrenStatus: ChildrenStatus | null;
  parentsAlive: ParentsStatus | null;
  siblingRelation: RelationQuality | null;
  closeFriends: number | null;
  isSolo: boolean | null;
  onMarital: (v: MaritalStatus) => void;
  onChildren: (v: ChildrenStatus) => void;
  onParents: (v: ParentsStatus) => void;
  onSibling: (v: RelationQuality) => void;
  onFriends: (v: number) => void;
  onSolo: (v: boolean) => void;
  onNext: () => void;
}) {
  const allAnswered = marital && childrenStatus !== null && parentsAlive !== null && siblingRelation && closeFriends !== null && isSolo !== null;

  return (
    <div className="space-y-8">
      <div className="rounded-xl border border-[#E8D9C2] bg-white p-6 shadow-sm">
        <span className="inline-block rounded-full bg-[#FDF5EE] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#C87941]">
          第一步
        </span>
        <h3 className="mt-2 text-lg font-bold text-[#4A3728]">了解你的社交状况</h3>
        <p className="mt-1 text-sm text-[#8A7E6A]">
          先了解一下你当前的家庭和社会关系，这将帮助我们为你推荐最合适的路径。
        </p>

        <div className="mt-6 space-y-6">
          <div>
            <p className="mb-2 text-sm font-medium text-[#4A3728]">你的婚姻状况</p>
            <RadioGroup options={maritalOptions} value={marital} onChange={onMarital} />
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-[#4A3728]">子女情况</p>
            <RadioGroup options={childrenOptions} value={childrenStatus} onChange={onChildren} />
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-[#4A3728]">父母是否健在</p>
            <RadioGroup options={parentsOptions} value={parentsAlive} onChange={onParents} />
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-[#4A3728]">与兄弟姐妹（含表亲堂亲）的关系</p>
            <RadioGroup options={relationOptions} value={siblingRelation} onChange={onSibling} />
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-[#4A3728]">亲密朋友的数量</p>
            <RadioGroup
              options={[
                { value: '3', label: '3位以上' },
                { value: '2', label: '1-2位' },
                { value: '1', label: '几乎没有' },
              ]}
              value={closeFriends === null ? null : String(closeFriends)}
              onChange={(v) => onFriends(Number(v))}
            />
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-[#4A3728]">你目前是否独居？</p>
            <RadioGroup
              options={[{ value: 'yes', label: '是，独居' }, { value: 'no', label: '否，与人同住' }]}
              value={isSolo === null ? null : isSolo ? 'yes' : 'no'}
              onChange={(v) => onSolo(v === 'yes')}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={onNext}
          disabled={!allAnswered}
          className="rounded-xl bg-[#C87941] px-6 py-3 text-sm font-bold text-white transition-all hover:bg-[#A85E2D] disabled:opacity-40"
        >
          下一步：提名候选人 →
        </button>
      </div>
    </div>
  );
}

// ── 阶段二：候选人提名 ──
function NominatePhase({
  candidates,
  onAdd,
  onRemove,
  onUpdate,
  onNoCandidate,
  onNext,
  onBack,
}: {
  candidates: Candidate[];
  onAdd: (relation: CandidateRelation) => void;
  onRemove: (id: string) => void;
  onUpdate: (id: string, field: 'name' | 'phone', value: string) => void;
  onNoCandidate: () => void;
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <div className="space-y-8">
      <div className="rounded-xl border border-[#E8D9C2] bg-white p-6 shadow-sm">
        <span className="inline-block rounded-full bg-[#FDF5EE] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#C87941]">
          第二步
        </span>
        <h3 className="mt-2 text-lg font-bold text-[#4A3728]">提名候选人</h3>
        <p className="mt-1 text-sm text-[#8A7E6A]">
          从你认识的人中，选出可能成为意定人的候选人。可以选多位，后续会帮你逐一评估。
        </p>

        {/* 快捷添加 */}
        <div className="mt-4 flex flex-wrap gap-2">
          {relationTypeOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onAdd(opt.value)}
              className="flex items-center gap-1.5 rounded-full border border-[#E8D9C2] bg-white px-3.5 py-1.5 text-sm text-[#5A5A5A] transition-all hover:border-[#C87941]/50"
            >
              <span>{opt.icon}</span>
              <span>{opt.label}</span>
            </button>
          ))}
        </div>

        {/* 已添加候选人 */}
        {candidates.length > 0 && (
          <div className="mt-6 space-y-3">
            <p className="text-xs font-medium text-[#8A7E6A]">已添加的候选人</p>
            {candidates.map((c) => {
              const relOpt = relationTypeOptions.find((r) => r.value === c.relation);
              return (
                <div key={c.id} className="rounded-lg border border-[#E8D9C2] bg-[#FAF8F3] p-4">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{relOpt?.icon}</span>
                    <span className="text-sm font-bold text-[#4A3728]">{relOpt?.label}</span>
                    <button
                      onClick={() => onRemove(c.id)}
                      className="ml-auto text-xs text-red-400 hover:text-red-600"
                    >
                      移除
                    </button>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={c.name}
                      onChange={(e) => onUpdate(c.id, 'name', e.target.value)}
                      placeholder="姓名"
                      className="rounded-lg border border-[#E8D9C2] bg-white px-3 py-2 text-sm text-[#4A3728] outline-none focus:border-[#C87941]"
                    />
                    <input
                      type="tel"
                      value={c.phone ?? ''}
                      onChange={(e) => onUpdate(c.id, 'phone', e.target.value)}
                      placeholder="联系电话（可选）"
                      className="rounded-lg border border-[#E8D9C2] bg-white px-3 py-2 text-sm text-[#4A3728] outline-none focus:border-[#C87941]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 暂无合适人选 */}
        <div className="mt-6 rounded-xl border border-dashed border-[#E8D9C2] bg-[#FAF8F3] p-5 text-center">
          <p className="text-sm text-[#8A7E6A]">
            如果你目前身边没有合适的人选，也没有关系。
          </p>
          <button
            onClick={onNoCandidate}
            className="mt-3 rounded-lg border border-[#C87941] bg-white px-5 py-2 text-sm font-medium text-[#C87941] transition-all hover:bg-[#FDF5EE]"
          >
            暂无合适人选，查看权宜方案
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="rounded-lg border border-[#E8D9C2] bg-white px-5 py-2.5 text-sm font-medium text-[#4A3728] transition-all hover:border-[#C87941]"
        >
          ← 上一步
        </button>
        <button
          onClick={onNext}
          disabled={candidates.length === 0}
          className="rounded-xl bg-[#C87941] px-6 py-3 text-sm font-bold text-white transition-all hover:bg-[#A85E2D] disabled:opacity-40"
        >
          下一步：评估候选人 →
        </button>
      </div>
    </div>
  );
}

// ── 阶段三：候选人评估 ──
function EvaluatePhase({
  candidates,
  scores,
  onScore,
  onNext,
  onBack,
}: {
  candidates: Candidate[];
  scores: Record<string, Record<string, number>>;
  onScore: (candidateId: string, dimensionId: string, score: number) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const allScored = candidates.every((c) =>
    evalDimensions.every((d) => scores[c.id]?.[d.id] !== undefined)
  );

  return (
    <div className="space-y-8">
      <div className="rounded-xl border border-[#E8D9C2] bg-white p-6 shadow-sm">
        <span className="inline-block rounded-full bg-[#FDF5EE] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#C87941]">
          第三步
        </span>
        <h3 className="mt-2 text-lg font-bold text-[#4A3728]">评估候选人</h3>
        <p className="mt-1 text-sm text-[#8A7E6A]">
          对每位候选人进行四维度评估（1-5分）。参考三思清单的评估框架，从价值观、能力、意愿和现实条件四个角度综合判断。
        </p>

        <div className="mt-6 space-y-8">
          {candidates.map((c) => {
            const relOpt = relationTypeOptions.find((r) => r.value === c.relation);
            return (
              <div key={c.id} className="rounded-lg border border-[#E8D9C2] bg-[#FAF8F3] p-5">
                <div className="mb-4 flex items-center gap-2">
                  <span className="text-lg">{relOpt?.icon}</span>
                  <span className="text-base font-bold text-[#4A3728]">{c.name || relOpt?.label}</span>
                </div>

                <div className="space-y-4">
                  {evalDimensions.map((dim) => (
                    <div key={dim.id}>
                      <p className="mb-1 text-sm font-medium text-[#4A3728]">{dim.question}</p>
                      <p className="mb-2 text-xs text-[#8A7E6A]">{dim.description}</p>
                      <ScoreSelector
                        value={scores[c.id]?.[dim.id] ?? null}
                        onChange={(v) => onScore(c.id, dim.id, v)}
                      />
                    </div>
                  ))}
                </div>

                {/* 当前评分总览 */}
                {scores[c.id] && Object.keys(scores[c.id]).length === evalDimensions.length && (
                  <div className="mt-4 flex items-center gap-2 rounded-lg bg-white px-4 py-2">
                    <span className="text-xs text-[#8A7E6A]">综合得分</span>
                    <span className="text-lg font-bold text-[#C87941]">
                      {(Object.values(scores[c.id]).reduce((s, v) => s + v, 0) / evalDimensions.length).toFixed(1)}
                    </span>
                    <span className="text-xs text-[#8A7E6A]">/ 5</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="rounded-lg border border-[#E8D9C2] bg-white px-5 py-2.5 text-sm font-medium text-[#4A3728] transition-all hover:border-[#C87941]"
        >
          ← 上一步
        </button>
        <button
          onClick={onNext}
          disabled={!allScored}
          className="rounded-xl bg-[#C87941] px-6 py-3 text-sm font-bold text-white transition-all hover:bg-[#A85E2D] disabled:opacity-40"
        >
          生成报告 →
        </button>
      </div>
    </div>
  );
}

// ── 阶段四：权宜方案（独居者路径） ──
function AlternativePhase({ onBack }: { onBack: () => void }) {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <span className="inline-block rounded-full bg-[#FDF5EE] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#C87941]">
          权宜方案
        </span>
        <h3 className="mt-3 text-2xl font-bold text-[#4A3728]">暂无合适人选？别担心</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#8A7E6A]">
          没有合适的意定人并不意味着你无法保护自己。以下方案可以帮助你在没有亲密人选的情况下，依然为自己的未来做好安排。
        </p>
      </div>

      {alternativePlans.map((plan) => (
        <div key={plan.id} className="rounded-xl border border-[#E8D9C2] bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDF5EE] text-lg">
              {plan.icon}
            </div>
            <h4 className="text-base font-bold text-[#4A3728]">{plan.title}</h4>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#5A5A5A]">{plan.description}</p>
          {plan.caution && (
            <p className="mt-2 rounded-lg border border-[#E8D9C2] bg-[#FAF8F3] px-3 py-2 text-[12px] leading-[1.75] text-[#8A7E6A]">
              {plan.caution}
            </p>
          )}
          <div className="mt-4 space-y-2">
            {plan.steps.map((step, i) => (
              <div key={i} className="flex gap-2 text-sm text-[#5A5A5A]">
                <span className="shrink-0 font-bold text-[#C87941]">{i + 1}.</span>
                <span>{step}</span>
              </div>
            ))}
          </div>
          {plan.contactTemplate && (
            <div className="mt-3 rounded-lg bg-[#FAF8F3] px-4 py-2 text-xs text-[#8A7E6A]">
              {plan.contactTemplate}
            </div>
          )}
        </div>
      ))}

      {/* 见证兜底 */}
      <div className="rounded-xl border border-[#E8D9C2] bg-white p-5 shadow-sm">
        <h4 className="text-base font-bold text-[#4A3728]">{witnessFallback.title}</h4>
        <p className="mt-2 text-sm leading-relaxed text-[#5A5A5A]">{witnessFallback.body}</p>
        <div className="mt-4 space-y-2">
          {witnessFallback.steps.map((step, i) => (
            <div key={step} className="flex gap-2 text-sm text-[#5A5A5A]">
              <span className="shrink-0 font-bold text-[#C87941]">{i + 1}.</span>
              <span>{step}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 培养建议 */}
      <div className="rounded-xl border border-[#C87941]/20 bg-[#FDF5EE] p-5">
        <h4 className="text-sm font-bold text-[#4A3728]">长远建议：培养潜在意定人</h4>
        <p className="mt-2 text-sm leading-relaxed text-[#5A5A5A]">
          如果你目前确实没有合适人选，可以有意识地在日常生活中培养信任关系：
        </p>
        <ul className="mt-3 space-y-1 text-sm text-[#5A5A5A]">
          <li>• 从兴趣社群、志愿活动中结识志同道合的人</li>
          <li>• 与邻居、老同学重新建立联系</li>
          <li>• 参与社区活动，建立互助网络</li>
          <li>• 考虑加入互助型养老社群</li>
        </ul>
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="rounded-lg border border-[#E8D9C2] bg-white px-5 py-2.5 text-sm font-medium text-[#4A3728] transition-all hover:border-[#C87941]"
        >
          ← 返回提名候选人
        </button>
      </div>
    </div>
  );
}

// ── 阶段五：综合报告 ──
function ReportPhase({
  candidates,
  scoreResults,
  recommendation,
  onReset,
}: {
  candidates: Candidate[];
  scoreResults: CandidateScore[];
  recommendation: { topId: string; reason: string } | null;
  onReset: () => void;
}) {
  const topCandidate = candidates.find((c) => c.id === recommendation?.topId);
  const topRelOpt = topCandidate ? relationTypeOptions.find((r) => r.value === topCandidate.relation) : null;
  const [checkedElements, setCheckedElements] = useState<Record<string, boolean>>({});
  const checkedCount = agreementElements.filter((el) => checkedElements[el.id]).length;

  return (
    <div className="space-y-8">
      <div className="text-center">
        <span className="inline-block rounded-full bg-[#FDF5EE] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#C87941]">
          评估报告
        </span>
        <h3 className="mt-3 text-2xl font-bold text-[#4A3728]">你的意定人评估报告</h3>
      </div>

      {/* 推荐结果 */}
      {recommendation && topCandidate && (
        <div className="rounded-xl border border-[#C87941]/20 bg-[#FDF5EE] p-5">
          <h4 className="text-sm font-bold text-[#C87941]">推荐人选</h4>
          <div className="mt-2 flex items-center gap-3">
            <span className="text-2xl">{topRelOpt?.icon}</span>
            <div>
              <p className="text-lg font-bold text-[#4A3728]">{topCandidate.name || topRelOpt?.label}</p>
              <p className="text-sm text-[#8A7E6A]">{topRelOpt?.label}</p>
            </div>
            <span className="ml-auto text-2xl font-bold text-[#C87941]">
              {scoreResults.find((s) => s.candidateId === topCandidate.id)?.average}
              <span className="text-sm text-[#8A7E6A]">/5</span>
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#5A5A5A]">{recommendation.reason}</p>
        </div>
      )}

      {/* 候选人对比 */}
      <div className="rounded-xl border border-[#E8D9C2] bg-white p-5 shadow-sm">
        <h4 className="mb-4 text-sm font-bold text-[#4A3728]">候选人对比</h4>
        <div className="space-y-3">
          {scoreResults.map((sr) => {
            const c = candidates.find((x) => x.id === sr.candidateId);
            if (!c) return null;
            const relOpt = relationTypeOptions.find((r) => r.value === c.relation);
            const isTop = sr.candidateId === recommendation?.topId;
            return (
              <div
                key={sr.candidateId}
                className={`rounded-lg border p-4 ${
                  isTop ? 'border-[#C87941] bg-[#FDF5EE]' : 'border-[#E8D9C2] bg-[#FAF8F3]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span>{relOpt?.icon}</span>
                  <span className="text-sm font-bold text-[#4A3728]">{c.name || relOpt?.label}</span>
                  {isTop && (
                    <span className="rounded-full bg-[#C87941] px-2 py-0.5 text-[10px] font-medium text-white">
                      推荐
                    </span>
                  )}
                  <span className="ml-auto text-lg font-bold text-[#C87941]">{sr.average}/5</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {evalDimensions.map((dim) => (
                    <div key={dim.id} className="text-center">
                      <div className="text-xs text-[#8A7E6A]">{dim.label}</div>
                      <div className="mt-1 text-base font-bold text-[#4A3728]">{sr.scores[dim.id]}/5</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 协议八要素自查 */}
      <div className="rounded-xl border border-[#E8D9C2] bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h4 className="text-sm font-bold text-[#4A3728]">签之前，协议里该有这八项</h4>
          <span className="text-[11px] text-[#A8927A]">{checkedCount} / {agreementElements.length} 已确认</span>
        </div>
        <p className="mt-1 text-[12px] leading-[1.7] text-[#8A7E6A]">
          《民法典》第三十三条只要求「书面」，没有规定格式。这八项是实务中容易漏、漏了最容易扯皮的地方。上海已发布省级示范文本，可直接逐条对照。
        </p>
        <div className="mt-3">
          {agreementElements.map((el) => {
            const on = Boolean(checkedElements[el.id]);
            return (
              <button
                key={el.id}
                type="button"
                onClick={() =>
                  setCheckedElements((prev) => ({ ...prev, [el.id]: !prev[el.id] }))
                }
                className={`flex w-full items-start gap-3 border-t border-[#F0E6D6] py-2.5 text-left first:border-t-0 ${
                  on ? 'opacity-60' : ''
                }`}
              >
                <span
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] font-bold ${
                    on
                      ? 'border-[#C87941] bg-[#C87941] text-white'
                      : 'border-[#D6C4AB] bg-white text-transparent'
                  }`}
                >
                  ✓
                </span>
                <span className="min-w-0">
                  <span
                    className={`block text-[13px] font-medium text-[#4A3728] ${
                      on ? 'line-through decoration-[#C9B49A]' : ''
                    }`}
                  >
                    {el.label}
                  </span>
                  <span className="mt-0.5 block text-[11.5px] leading-[1.65] text-[#A8927A]">
                    {el.hint}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 border-t border-[#F0E6D6] pt-3 text-[11.5px] leading-[1.7] text-[#A8927A]">
          另外：协议里若要写「身后财产怎么分」，那不是监护条款，请另立遗嘱——{' '}
          <Link
            href="/tools/will-preparation"
            className="font-semibold text-[#C87941] hover:underline"
          >
            去准备遗嘱
          </Link>
        </p>
      </div>

      {/* 启动机制 */}
      <div className="rounded-xl border border-[#E8D9C2] bg-white p-5 shadow-sm">
        <h4 className="text-sm font-bold text-[#4A3728]">协议里要写清：怎么证明「我失能了」</h4>
        <p className="mt-1 text-[12px] leading-[1.7] text-[#8A7E6A]">
          签完不等于生效。监护职责从你丧失或部分丧失民事行为能力时才起算，所以要约定由谁来认定。
        </p>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {activationModes.map((mode) => (
            <div key={mode.id} className="rounded-lg bg-[#FAF8F3] p-3.5">
              <p className="text-[13px] font-bold text-[#4A3728]">{mode.label}</p>
              <p className="mt-1 text-[12px] leading-[1.7] text-[#5A5A5A]">{mode.desc}</p>
              <p className="mt-1.5 text-[11.5px] leading-[1.65] text-[#A8927A]">{mode.usage}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11.5px] leading-[1.7] text-[#A8927A]">{activationNote}</p>
      </div>

      {/* 生效空窗期：急症签字 */}
      <div className="rounded-xl border border-[#E8D9C2] bg-white p-5 shadow-sm">
        <h4 className="text-sm font-bold text-[#4A3728]">{medicalGap.title}</h4>
        <p className="mt-2 text-[12.5px] leading-[1.75] text-[#5A5A5A]">{medicalGap.body}</p>
        <ul className="mt-3 space-y-1.5">
          {medicalGap.points.map((t) => (
            <li key={t} className="flex gap-2 text-[12.5px] leading-[1.75] text-[#5A5A5A]">
              <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#C9B49A]" />
              <span>{t}</span>
            </li>
          ))}
        </ul>
        <Link
          href={medicalGap.cta.href}
          className="mt-3 inline-block rounded-full border border-[#C87941] px-4 py-2 text-[12.5px] font-bold text-[#C87941] transition-colors hover:bg-[#FDF5EE]"
        >
          {medicalGap.cta.label} →
        </Link>
      </div>

      {/* 利益冲突提示 */}
      {recommendation && (
        <div className="rounded-xl border border-[#C87941]/20 bg-[#FDF5EE] p-5">
          <h4 className="text-sm font-bold text-[#4A3728]">{conflictNotice.title}</h4>
          <p className="mt-2 text-[12.5px] leading-[1.75] text-[#5A5A5A]">{conflictNotice.body}</p>
          <p className="mt-2 text-[12.5px] leading-[1.75] text-[#8A7E6A]">{conflictNotice.tip}</p>
        </div>
      )}

      {/* 下一步行动 */}
      <div className="rounded-xl border border-[#E8D9C2] bg-white p-5 shadow-sm">
        <h4 className="mb-3 text-sm font-bold text-[#4A3728]">下一步行动</h4>
        <div className="space-y-2.5 text-sm text-[#5A5A5A]">
          <div className="flex gap-2">
            <span className="shrink-0 font-bold text-[#C87941]">1.</span>
            <span>与推荐人选坦诚沟通，确认 TA 真正理解这份托付的分量，并愿意接受</span>
          </div>
          <div className="flex gap-2">
            <span className="shrink-0 font-bold text-[#C87941]">2.</span>
            <span>
              让 TA 读你的{' '}
              <Link href="/tools/choice-rights" className="font-semibold text-[#C87941] hover:underline">
                生前预嘱
              </Link>
              ，确认 TA 能理解并在关键时刻照着做
            </span>
          </div>
          <div className="flex gap-2">
            <span className="shrink-0 font-bold text-[#C87941]">3.</span>
            <span>
              尽早书面签订——在你还具备完全民事行为能力的时候。对照上面八项逐条写全，别用口头约定
            </span>
          </div>
          <div className="flex gap-2">
            <span className="shrink-0 font-bold text-[#C87941]">4.</span>
            <span>
              <b className="font-semibold text-[#4A3728]">能公证就公证，但要清楚：公证不是生效要件，是最强证据。</b>
              书面签订、签时有完全民事行为能力，协议就有效；公证固化的是「签时有行为能力 + 意思真实」这条证据链
            </span>
          </div>
          <div className="flex gap-2">
            <span className="shrink-0 font-bold text-[#C87941]">5.</span>
            <span>
              无法公证的，走见证兜底：请居委会、村委会、老年人组织或养老机构到场见证，全程录音录像，并保留当天的病历
            </span>
          </div>
          <div className="flex gap-2">
            <span className="shrink-0 font-bold text-[#C87941]">6.</span>
            <span>定期（每年至少一次）与意定人沟通，关系或财产状况变化时及时书面变更</span>
          </div>
        </div>
      </div>

      {/* 重新测评 */}
      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={onReset}
          className="inline-block rounded-xl border border-[#C87941] bg-white px-6 py-3 text-sm font-bold text-[#C87941] transition-all hover:bg-[#FDF5EE]"
        >
          重新评估
        </button>
        <span className="text-[11px] text-[#A8927A]">清空本机保存的答案，从第一步重来</span>
      </div>
    </div>
  );
}

// ── 主页面 ──
export default function TaWorthTrustPage() {
  const hydrated = usePersistHydrated(useTrustStore);

  const phase = useTrustStore((s) => s.phase);
  const marital = useTrustStore((s) => s.marital);
  const childrenStatus = useTrustStore((s) => s.childrenStatus);
  const parentsAlive = useTrustStore((s) => s.parentsAlive);
  const siblingRelation = useTrustStore((s) => s.siblingRelation);
  const closeFriends = useTrustStore((s) => s.closeFriends);
  const isSolo = useTrustStore((s) => s.isSolo);
  const candidates = useTrustStore((s) => s.candidates);
  const scores = useTrustStore((s) => s.scores);

  const setPhase = useTrustStore((s) => s.setPhase);
  const setMarital = useTrustStore((s) => s.setMarital);
  const setChildrenStatus = useTrustStore((s) => s.setChildrenStatus);
  const setParentsAlive = useTrustStore((s) => s.setParentsAlive);
  const setSiblingRelation = useTrustStore((s) => s.setSiblingRelation);
  const setCloseFriends = useTrustStore((s) => s.setCloseFriends);
  const setIsSolo = useTrustStore((s) => s.setIsSolo);
  const addCandidate = useTrustStore((s) => s.addCandidate);
  const removeCandidate = useTrustStore((s) => s.removeCandidate);
  const updateCandidate = useTrustStore((s) => s.updateCandidate);
  const setScore = useTrustStore((s) => s.setScore);
  const reset = useTrustStore((s) => s.reset);

  // 报告内容全部由答案派生，不另存一份：刷新后从本机恢复答案即可还原报告，
  // 也避免「答案改了、报告还是旧的」两份数据不同步。
  const scoreResults = candidates.map((c) => calculateCandidateScore(c.id, scores[c.id] ?? {}));
  const recommendation = getRecommendation(scoreResults);

  // 切步后回到顶部：下一步按钮在长页底部，不重置会落在新内容的中段
  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const prevPhase = React.useRef<TrustPhase>(phase);
  React.useEffect(() => {
    if (prevPhase.current === phase) return;
    prevPhase.current = phase;
    // 必须等下一帧：同步时量到的是旧布局，算出被夹断的目标位置
    requestAnimationFrame(() => {
      const el = wrapRef.current;
      if (!el) return;
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 84 });
    });
  }, [phase]);

  const phaseTitle: Record<TrustPhase, string> = {
    social: '意定人选择',
    nominate: '提名候选人',
    evaluate: '评估候选人',
    alternative: '权宜方案',
    report: '评估报告',
  };

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-[#F5F0E8]">
        <nav className="sticky top-0 z-50 border-b border-[#E8D9C2]/50 bg-white/80 px-4 py-4 backdrop-blur-md">
          <div className="mx-auto flex max-w-3xl items-center justify-between">
            <Link href="/chapter/chapter-3" className="text-sm font-medium text-[#8A7E6A] hover:text-[#C87941]">
              ← 返回清楚交代
            </Link>
            <h1 className="text-sm font-bold text-[#4A3728]">意定人选择</h1>
            <div className="w-20" />
          </div>
        </nav>
        <main className="mx-auto max-w-2xl px-4 pt-8">
          <div className="rounded-xl border border-[#E8D9C2] bg-white p-8">
            <p className="text-sm text-[#8A7E6A]">正在读取上次的进度…</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F0E8] pb-20">
      <nav className="sticky top-0 z-50 border-b border-[#E8D9C2]/50 bg-white/80 px-4 py-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <Link href="/chapter/chapter-3" className="text-sm font-medium text-[#8A7E6A] hover:text-[#C87941]">
            ← 返回清楚交代
          </Link>
          <h1 className="text-sm font-bold text-[#4A3728]">{phaseTitle[phase]}</h1>
          <div className="w-20" />
        </div>
      </nav>

      <main ref={wrapRef} className="mx-auto max-w-2xl px-4 pt-8">
        {phase === 'social' && (
          <>
            <div className="mb-8">
              <PreflightSection />
            </div>
            <SocialPhase
              marital={marital}
              childrenStatus={childrenStatus}
              parentsAlive={parentsAlive}
              siblingRelation={siblingRelation}
              closeFriends={closeFriends}
              isSolo={isSolo}
              onMarital={setMarital}
              onChildren={setChildrenStatus}
              onParents={setParentsAlive}
              onSibling={setSiblingRelation}
              onFriends={setCloseFriends}
              onSolo={setIsSolo}
              onNext={() => setPhase('nominate')}
            />
          </>
        )}

        {phase === 'nominate' && (
          <NominatePhase
            candidates={candidates}
            onAdd={addCandidate}
            onRemove={removeCandidate}
            onUpdate={updateCandidate}
            onNoCandidate={() => setPhase('alternative')}
            onNext={() => setPhase('evaluate')}
            onBack={() => setPhase('social')}
          />
        )}

        {phase === 'evaluate' && (
          <EvaluatePhase
            candidates={candidates}
            scores={scores}
            onScore={setScore}
            onNext={() => setPhase('report')}
            onBack={() => setPhase('nominate')}
          />
        )}

        {phase === 'alternative' && (
          <AlternativePhase onBack={() => setPhase('nominate')} />
        )}

        {phase === 'report' && (
          <ReportPhase
            candidates={candidates}
            scoreResults={scoreResults}
            recommendation={recommendation}
            onReset={reset}
          />
        )}
      </main>
    </div>
  );
}
