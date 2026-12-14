'use client';

import React from 'react';
import { ITEMS, PROVINCES } from '@/data/academic-assessment/items';
import {
  CALIBRATION,
  CAN,
  CANNOT,
  INTENT_OPTIONS,
  INTENT_QUESTION,
  INTRO,
} from '@/data/academic-assessment/content';
import { bandIndex } from '@/lib/academic-assessment/engine';
import { useAcademicAssessmentStore } from '@/stores/academicAssessmentStore';
import { ItemId, Role, Stage, TALENT_ITEMS } from '@/types/academic-assessment';
import { RichText } from './RichText';

const ROLE_OPTIONS: { value: Role; label: string; hint: string }[] = [
  { value: 'student', label: '我是学生本人', hint: '自己给自己打分' },
  { value: 'parent', label: '我是学生家长', hint: '给孩子的能力打分' },
];

const STAGE_OPTIONS: { value: Stage; label: string }[] = [
  { value: 'junior', label: '初中' },
  { value: 'senior', label: '高中' },
];

function OptionButton({
  label,
  hint,
  onClick,
}: {
  label: string;
  hint?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-xl border border-[#E8D9C2] bg-white px-4 py-3.5 text-left transition hover:border-[#AB1942]"
    >
      <div className="text-base font-semibold text-[#2B2320]">{label}</div>
      {hint ? <div className="mt-0.5 text-xs text-[#8A7E6A]">{hint}</div> : null}
    </button>
  );
}

function ItemCard({ id, role, stage }: { id: ItemId; role: Role; stage: Stage }) {
  const item = ITEMS.find((x) => x.id === id);
  const scores = useAcademicAssessmentStore((s) => {
    const rec = s.records.find((r) => r.id === s.activeId);
    return rec?.scores ?? {};
  });
  const setScore = useAcademicAssessmentStore((s) => s.setScore);
  const setUnknown = useAcademicAssessmentStore((s) => s.setUnknown);

  if (!item) return null;
  const raw = scores[id];
  const touched = typeof raw === 'number';
  const unknown = raw === null;
  // 未打分时滑块停在最左并置灰：不预填任何分数，避免把答案往中间锚定。
  // 记录里没有值就不算分，必须逐项点过或拖过才能看结果。
  const value = touched ? (raw as number) : 0;
  const current = touched ? bandIndex(value) : -1;
  const who = role === 'parent' ? '孩子' : '你';

  return (
    <div className="rounded-2xl border border-[#E8D9C2] bg-white p-5">
      <div className="flex items-baseline gap-2">
        <h3 className="text-lg font-bold text-[#2B2320]">{item.title}</h3>
        {!item.academic ? (
          <span className="rounded-full bg-[#F5F0E8] px-2 py-0.5 text-[11px] text-[#8A7E6A]">
            不计入总分
          </span>
        ) : null}
      </div>
      <p className="mt-1.5 text-sm leading-relaxed text-[#5C5349]">
        <RichText text={item.what} />
      </p>
      {item.notMean ? (
        <p className="mt-1 text-xs leading-relaxed text-[#8A7E6A]">
          <RichText text={item.notMean} />
        </p>
      ) : null}

      <p className="mt-3 text-[11px] text-[#A89F97]">点下面任意一档，或拖动滑块微调</p>
      <div className="mt-1.5 space-y-1">
        {item.bands.map((band, i) => {
          const active = i === current;
          const range = band.range[0] === band.range[1] ? `${band.range[0]}` : `${band.range[0]}–${band.range[1]}`;
          return (
            <button
              key={range}
              type="button"
              aria-pressed={active}
              onClick={() => setScore(id, band.range[0])}
              className={
                active
                  ? 'flex min-h-[40px] w-full items-center gap-2 rounded-lg bg-[#FDF5F7] px-2.5 py-1.5 text-left text-xs leading-relaxed text-[#2B2320] ring-1 ring-[#AB1942]/30'
                  : 'flex min-h-[40px] w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs leading-relaxed text-[#8A7E6A] transition hover:bg-[#F5F0E8]'
              }
            >
              <span className="w-9 shrink-0 font-semibold">{range}</span>
              <span>
                <RichText text={stage === 'junior' ? band.junior : band.senior} />
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-[#8A7E6A]">
          <span>{unknown ? '这一项填了不清楚' : touched ? `${who}目前这一项` : '还没打分'}</span>
          <span className={touched ? 'text-base font-bold text-[#AB1942]' : 'text-xs text-[#A89F97]'}>
            {unknown ? '不计入' : touched ? value : '未选择'}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={10}
          step={1}
          value={value}
          disabled={unknown}
          aria-label={`${item.title} 评分`}
          onChange={(e) => setScore(id, Number(e.target.value))}
          // 滑块停在默认值时 React 不触发 onChange，所以按下即提交当前值：
          // 否则「想打 0 分」的人怎么都记不进去。
          onPointerDown={(e) => setScore(id, Number((e.currentTarget as HTMLInputElement).value))}
          className={
            touched
              ? 'mt-1 w-full accent-[#AB1942]'
              : 'mt-1 w-full accent-[#C9A3AE] opacity-60'
          }
        />
        <div className="flex justify-between text-[11px] text-[#A89F97]">
          <span>0</span>
          <span>10</span>
        </div>
        <button
          type="button"
          onClick={() => setUnknown(id, !unknown)}
          className="mt-2 text-[11px] text-[#8A7E6A] underline decoration-dotted underline-offset-2 hover:text-[#5C5349]"
        >
          {unknown ? '其实我知道，回去选一个分数' : '这些我不清楚'}
        </button>
      </div>
    </div>
  );
}

export function Wizard() {
  const step = useAcademicAssessmentStore((s) => s.step);
  const records = useAcademicAssessmentStore((s) => s.records);
  const activeId = useAcademicAssessmentStore((s) => s.activeId);
  const setRole = useAcademicAssessmentStore((s) => s.setRole);
  const setStage = useAcademicAssessmentStore((s) => s.setStage);
  const setProvince = useAcademicAssessmentStore((s) => s.setProvince);
  const finish = useAcademicAssessmentStore((s) => s.finish);
  const startItems = useAcademicAssessmentStore((s) => s.startItems);
  const setIntent = useAcademicAssessmentStore((s) => s.setIntent);
  const goBack = useAcademicAssessmentStore((s) => s.goBack);
  const openHistory = useAcademicAssessmentStore((s) => s.openHistory);

  const record = records.find((r) => r.id === activeId) ?? null;
  if (!record) return null;

  const role = record.role ?? 'student';
  const stage = record.stage ?? 'senior';
  const introKey = `${role}-${stage}` as const;
  const itemsHint = `每一项拖动滑块打分，**选最像${role === 'parent' ? '孩子' : '你'}的那一档**，两档之间可以取中间值。`;
  const missingScores = ITEMS.filter((item) => record.scores[item.id] === undefined).length;
  const missingIntents = TALENT_ITEMS.filter((t) => !record.intents[t]).length;
  const missing = missingScores + missingIntents;

  return (
    <div className="mx-auto max-w-2xl">
      {step !== 'role' ? (
        <button
          type="button"
          onClick={goBack}
          className="mb-3 text-xs text-[#8A7E6A] transition hover:text-[#5C5349]"
        >
          ← 返回上一步
        </button>
      ) : null}
      {step === 'role' ? (
        <div className="rounded-2xl border border-[#E8D9C2] bg-white p-6">
          <p className="text-xs tracking-wide text-[#8A7E6A]">第 1 步 / 共 3 步</p>
          <h1 className="mt-2 text-xl font-bold text-[#2B2320]">你是学生本人，还是学生家长？</h1>
          <p className="mt-2 text-sm text-[#5C5349]">
            两种身份的问法不一样：家长版会提醒「家长普遍容易高估」。
          </p>
          <div className="mt-5 space-y-3">
            {ROLE_OPTIONS.map((o) => (
              <OptionButton key={o.value} label={o.label} hint={o.hint} onClick={() => setRole(o.value)} />
            ))}
          </div>
        </div>
      ) : null}

      {step === 'stage' ? (
        <div className="rounded-2xl border border-[#E8D9C2] bg-white p-6">
          <p className="text-xs tracking-wide text-[#8A7E6A]">第 2 步 / 共 3 步</p>
          <h1 className="mt-2 text-xl font-bold text-[#2B2320]">目前读初中还是高中？</h1>
          <p className="mt-2 text-sm text-[#5C5349]">
            初中和高中的升学政策完全不同，结果页的建议也不一样。
          </p>
          <div className="mt-5 space-y-3">
            {STAGE_OPTIONS.map((o) => (
              <OptionButton key={o.value} label={o.label} onClick={() => setStage(o.value)} />
            ))}
          </div>
        </div>
      ) : null}

      {step === 'province' ? (
        <div className="rounded-2xl border border-[#E8D9C2] bg-white p-6">
          <p className="text-xs tracking-wide text-[#8A7E6A]">第 3 步 / 共 3 步</p>
          <h1 className="mt-2 text-xl font-bold text-[#2B2320]">在哪个省份？</h1>
          <p className="mt-2 text-sm text-[#5C5349]">
            只用来把政策提示落到你身上，不会给出任何「你所在地区降多少分」的数字——各地差异太大，写死必然有地方是错的。
          </p>
          <div className="mt-5">
            <select
              value={record.province}
              onChange={(e) => setProvince(e.target.value)}
              aria-label="选择省份"
              className="w-full rounded-xl border border-[#E8D9C2] bg-white px-4 py-3 text-base text-[#2B2320] outline-none focus:border-[#AB1942]"
            >
              <option value="" disabled>
                请选择
              </option>
              {PROVINCES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : null}

      {step === 'intro' ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#E8D9C2] bg-white p-6">
            <h1 className="text-xl font-bold text-[#2B2320]">学业能力自测</h1>
            <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#5C5349]">
              {INTRO[introKey].map((p, i) => (
                <p key={i}>
                  <RichText text={p} />
                </p>
              ))}
            </div>
            <div className="mt-4 rounded-xl bg-[#FDF5F7] p-3.5 text-xs leading-relaxed text-[#5C5349]">
              <RichText text={CALIBRATION[role]} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#E8D9C2] bg-white p-5">
              <h2 className="text-sm font-bold text-[#2B2320]">它能帮你</h2>
              <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#5C5349]">
                {CAN.map((t) => (
                  <li key={t}>· {t}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-[#E8D9C2] bg-white p-5">
              <h2 className="text-sm font-bold text-[#2B2320]">它不能帮你</h2>
              <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#5C5349]">
                {CANNOT.map((t) => (
                  <li key={t}>· {t}</li>
                ))}
              </ul>
            </div>
          </div>

          <button
            type="button"
            onClick={startItems}
            className="w-full rounded-md bg-[#AB1942] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#8E1536]"
          >
            开始打分
          </button>
        </div>
      ) : null}

      {step === 'items' ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#E8D9C2] bg-white p-5">
            <h1 className="text-lg font-bold text-[#2B2320]">五项自评</h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5C5349]">
              <RichText text={itemsHint} />
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#8A7E6A]">
              0 分表示「完全没接触过」，和「接触过但很差」不是一回事。
            </p>
          </div>

          {ITEMS.map((item) => (
            <ItemCard key={item.id} id={item.id} role={role} stage={stage} />
          ))}

          <div className="rounded-2xl border border-[#E8D9C2] bg-white p-5">
            <h3 className="text-base font-bold text-[#2B2320]">{INTENT_QUESTION}</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#8A7E6A]">
              把「孩子喜欢」和「要走这条路」分开。不打算走的话，结果页不会拿招生方案来打扰你。
            </p>
            {TALENT_ITEMS.map((tid) => {
              const picked = record.intents[tid];
              const title = ITEMS.find((x) => x.id === tid)?.title ?? tid;
              return (
                <div key={tid} className="mt-4">
                  <div className="text-xs font-semibold text-[#2B2320]">{title}</div>
                  <div className="mt-2 space-y-2">
                    {INTENT_OPTIONS.map((o) => {
                      const on = picked === o.value;
                      return (
                        <button
                          key={o.value}
                          type="button"
                          onClick={() => setIntent(tid, o.value)}
                          className={
                            on
                              ? 'w-full rounded-xl border border-[#AB1942] bg-[#FDF5F7] px-3.5 py-2.5 text-left'
                              : 'w-full rounded-xl border border-[#E8D9C2] bg-white px-3.5 py-2.5 text-left transition hover:border-[#AB1942]'
                          }
                        >
                          <div className="text-sm text-[#2B2320]">{o.label}</div>
                          <div className="mt-0.5 text-[11px] text-[#8A7E6A]">{o.hint}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={finish}
            disabled={missing > 0}
            className={
              missing > 0
                ? 'w-full cursor-not-allowed rounded-md bg-[#D9CFC4] px-5 py-3 text-sm font-medium text-white'
                : 'w-full rounded-md bg-[#AB1942] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#8E1536]'
            }
          >
            {missing > 0 ? `还有 ${missing} 项没打分` : '看结果'}
          </button>
          <button
            type="button"
            onClick={openHistory}
            className="w-full py-2 text-xs text-[#8A7E6A] hover:text-[#5C5349]"
          >
            我的记录
          </button>
        </div>
      ) : null}
    </div>
  );
}



