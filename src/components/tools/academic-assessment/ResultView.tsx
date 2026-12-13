'use client';

import React from 'react';
import { ITEM_BY_ID } from '@/data/academic-assessment/items';
import {
  CHANNEL,
  ENDING,
  EXTRA_34,
  FOOTER,
  INTENT_TEXT,
  METHODS,
  POLICY,
  STAGE_TIP,
  TOTAL_NOTE,
  channelLevel,
} from '@/data/academic-assessment/content';
import {
  academicTotal,
  detectStructure,
  formatDate,
  formatSigned,
  pickAdvice,
} from '@/lib/academic-assessment/engine';
import { useAcademicAssessmentStore } from '@/stores/academicAssessmentStore';
import { ACADEMIC_ITEMS, AssessmentRecord } from '@/types/academic-assessment';
import { RichText } from './RichText';

function scoreOf(rec: AssessmentRecord, id: keyof AssessmentRecord['scores']): number {
  const v = rec.scores[id];
  return typeof v === 'number' ? v : 0;
}

function CompareBlock({ current }: { current: AssessmentRecord }) {
  const records = useAcademicAssessmentStore((s) => s.records);
  const compareId = useAcademicAssessmentStore((s) => s.compareId);
  const setCompare = useAcademicAssessmentStore((s) => s.setCompare);

  const done = records
    .filter((r) => r.completedAt && r.id !== current.id)
    .sort((a, b) => (a.completedAt as string).localeCompare(b.completedAt as string));
  if (!done.length) return null;

  const base = (compareId && done.find((r) => r.id === compareId)) || done[done.length - 1];
  const isPrevious = base.id === done[done.length - 1].id;
  const curTotal = academicTotal(current.scores);
  const baseTotal = academicTotal(base.scores);

  return (
    <div className="rounded-2xl border border-[#E8D9C2] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-[#2B2320]">
          {isPrevious ? '与上次相比' : '与所选记录相比'}
        </h2>
        <select
          value={base.id}
          onChange={(e) => setCompare(e.target.value)}
          aria-label="选择对比的记录"
          className="rounded-lg border border-[#E8D9C2] bg-white px-2.5 py-1 text-xs text-[#5C5349]"
        >
          {done.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </div>

      <p className="mt-2 text-xs text-[#8A7E6A]">
        {formatDate(base.completedAt as string)} → {formatDate(current.completedAt ?? current.createdAt)}
      </p>

      <div className="mt-3 space-y-1.5 text-sm text-[#2B2320]">
        <div>
          学术三项总分 {baseTotal} → <strong>{curTotal}</strong>（{formatSigned(curTotal - baseTotal)}）
        </div>
        {ACADEMIC_ITEMS.map((id) => {
          const a = scoreOf(base, id);
          const b = scoreOf(current, id);
          return (
            <div key={id} className="text-xs text-[#5C5349]">
              {ITEM_BY_ID[id].title} {a} → {b}（{formatSigned(b - a)}）
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-xs leading-relaxed text-[#8A7E6A]">
        单项波动很常见，尤其是知识记忆——它最容易受近期复习节奏影响，掉一两分不代表退步。
      </p>
    </div>
  );
}

export function ResultView({ record }: { record: AssessmentRecord }) {
  const reset = useAcademicAssessmentStore((s) => s.reset);
  const openHistory = useAcademicAssessmentStore((s) => s.openHistory);

  const role = record.role ?? 'student';
  const stage = record.stage ?? 'senior';
  const who = role === 'parent' ? '孩子' : '你';
  const total = academicTotal(record.scores);
  const structure = detectStructure(record.scores);
  const advice = pickAdvice(record.scores);
  const policy = POLICY[stage].map((p) => p.replace('{province}', record.province || '本省'));

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="rounded-2xl border border-[#E8D9C2] bg-white p-6">
        <p className="text-xs text-[#8A7E6A]">{record.name}</p>
        <h1 className="mt-1 text-xl font-bold text-[#2B2320]">
          {who}的学业三项总分 <span className="text-[#AB1942]">{total}</span> / 30
        </h1>
        <div className="mt-3 flex flex-wrap gap-2 text-xs text-[#5C5349]">
          {ACADEMIC_ITEMS.map((id) => (
            <span key={id} className="rounded-full bg-[#F5F0E8] px-3 py-1">
              {ITEM_BY_ID[id].title} {scoreOf(record, id)}
            </span>
          ))}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[#8A7E6A]">
          <RichText text={TOTAL_NOTE} />
        </p>
      </div>

      <div className="rounded-2xl border border-[#E8D9C2] bg-white p-5">
        <h2 className="text-sm font-bold text-[#2B2320]">结构：{structure.label}</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#5C5349]">{structure.desc}</p>
      </div>

      {advice.item ? (
        <div className="rounded-2xl border border-[#E8D9C2] bg-white p-5">
          <h2 className="text-sm font-bold text-[#2B2320]">下一步往哪儿使劲</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#5C5349]">
            {ACADEMIC_ITEMS.filter((x) => x !== advice.item).length ? (
              <>
                {who}的三项里，<strong>{ITEM_BY_ID[advice.item].title}</strong>性价比最高——它离上一档只差{' '}
                {advice.gap} 分
                {advice.other && scoreOf(record, advice.other) >= 7
                  ? `，而${ITEM_BY_ID[advice.other].title}已经接近上限，再投入收益有限`
                  : ''}
                。
              </>
            ) : null}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[#5C5349]">
            做法：{METHODS[advice.item]}。
          </p>
          <p className="mt-2 text-xs leading-relaxed text-[#8A7E6A]">{STAGE_TIP[stage]}</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E8D9C2] bg-white p-5">
          <h2 className="text-sm font-bold text-[#2B2320]">下一步往哪儿使劲</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#5C5349]">
            三项都已经在最高档。这个阶段更值得做的是保持节奏，而不是继续加码。
          </p>
        </div>
      )}

      <div className="rounded-2xl border border-[#E8D9C2] bg-white p-5">
        <h2 className="text-sm font-bold text-[#2B2320]">特长通道</h2>
        {(['art', 'sports'] as const).map((id) => {
          const s = scoreOf(record, id);
          const level = channelLevel(stage, s);
          const intent = record.intents[id] ?? 'unsure';
          return (
            <div key={id} className="mt-3">
              <div className="text-xs font-semibold text-[#2B2320]">
                {ITEM_BY_ID[id].title}（{s} 分）
              </div>
              <p className="mt-1 text-sm leading-relaxed text-[#5C5349]">
                <RichText text={INTENT_TEXT[intent]} />
              </p>
              {intent === 'hobby' ? null : (
                <p className="mt-1.5 text-sm leading-relaxed text-[#5C5349]">
                  <RichText text={CHANNEL[stage][id][level]} />
                </p>
              )}
            </div>
          );
        })}
        <p className="mt-3 text-xs leading-relaxed text-[#8A7E6A]">
          {stage === 'junior'
            ? '初中：特长能降分录取，但录取后通常单独编班、不得转普通班，且各地差异极大——以本市当年高中阶段招生方案为准。'
            : '高中：特长不加分，只剩高水平运动队等单独招生通道——以目标院校当年招生简章为准。'}
        </p>
      </div>

      <div className="rounded-2xl border border-[#E8D9C2] bg-white p-5">
        <h2 className="text-sm font-bold text-[#2B2320]">政策提示</h2>
        <div className="mt-2 space-y-2 text-xs leading-relaxed text-[#5C5349]">
          {policy.map((p, i) => (
            <p key={i}>
              <RichText text={p} />
            </p>
          ))}
        </div>
      </div>

      {role === 'parent' && stage === 'junior' ? (
        <div className="rounded-2xl border border-[#E8D9C2] bg-white p-5">
          <p className="text-xs leading-relaxed text-[#5C5349]">
            <RichText text={EXTRA_34} />
          </p>
        </div>
      ) : null}

      <CompareBlock current={record} />

      <div className="rounded-2xl border border-[#E8D9C2] bg-white p-5">
        <div className="space-y-2 text-sm leading-relaxed text-[#5C5349]">
          {ENDING[role].map((p, i) => (
            <p key={i}>
              <RichText text={p} />
            </p>
          ))}
        </div>
      </div>

      <div className="space-y-2 pb-6">
        <button
          type="button"
          onClick={reset}
          className="w-full rounded-md bg-[#AB1942] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#8E1536]"
        >
          重新测评
        </button>
        <button
          type="button"
          onClick={openHistory}
          className="w-full py-2 text-xs text-[#8A7E6A] hover:text-[#5C5349]"
        >
          我的记录
        </button>
        <div className="space-y-1.5 pt-3 text-[11px] leading-relaxed text-[#A89F97]">
          {FOOTER.map((p, i) => (
            <p key={i}>
              <RichText text={p} />
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
