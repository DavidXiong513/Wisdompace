'use client';

import React from 'react';
import { ITEM_BY_ID } from '@/data/academic-assessment/items';
import { academicTotal, formatDate } from '@/lib/academic-assessment/engine';
import { useAcademicAssessmentStore } from '@/stores/academicAssessmentStore';
import { ACADEMIC_ITEMS } from '@/types/academic-assessment';

const ROLE_LABEL = { student: '学生', parent: '家长' } as const;
const STAGE_LABEL = { junior: '初中', senior: '高中' } as const;

export function HistoryView() {
  const records = useAcademicAssessmentStore((s) => s.records);
  const openRecord = useAcademicAssessmentStore((s) => s.openRecord);
  const deleteRecord = useAcademicAssessmentStore((s) => s.deleteRecord);
  const startNew = useAcademicAssessmentStore((s) => s.startNew);

  const sorted = [...records].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="rounded-2xl border border-[#E8D9C2] bg-white p-6">
        <h1 className="text-xl font-bold text-[#2B2320]">我的记录</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#5C5349]">
          记录只保存在这台设备的浏览器里。同一天测两次会自动加序号；一个手机给多个孩子测时，靠身份和学段区分。
        </p>
      </div>

      {sorted.length === 0 ? (
        <div className="rounded-2xl border border-[#E8D9C2] bg-white p-6 text-sm text-[#8A7E6A]">
          还没有记录。
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((r) => {
            const done = Boolean(r.completedAt);
            return (
              <div key={r.id} className="rounded-2xl border border-[#E8D9C2] bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-[#2B2320]">{r.name}</div>
                    <div className="mt-1 text-xs text-[#8A7E6A]">
                      {formatDate(r.completedAt ?? r.createdAt)}
                      {r.role ? ` · ${ROLE_LABEL[r.role]}` : ''}
                      {r.stage ? ` · ${STAGE_LABEL[r.stage]}` : ''}
                      {r.province ? ` · ${r.province}` : ''}
                    </div>
                  </div>
                  {done ? (
                    <span className="shrink-0 text-sm font-bold text-[#AB1942]">
                      {academicTotal(r.scores).total}/{academicTotal(r.scores).max}
                    </span>
                  ) : (
                    <span className="shrink-0 text-xs text-[#A89F97]">未完成</span>
                  )}
                </div>

                {done ? (
                  <div className="mt-2.5 flex flex-wrap gap-2 text-[11px] text-[#5C5349]">
                    {ACADEMIC_ITEMS.map((id) => (
                      <span key={id} className="rounded-full bg-[#F5F0E8] px-2.5 py-0.5">
                        {ITEM_BY_ID[id].title} {typeof r.scores[id] === 'number' ? r.scores[id] : 0}
                      </span>
                    ))}
                  </div>
                ) : null}

                <div className="mt-3 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => openRecord(r.id)}
                    className="text-xs font-medium text-[#AB1942] hover:underline"
                  >
                    {done ? '查看结果' : '继续填写'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteRecord(r.id)}
                    className="text-xs text-[#A89F97] hover:text-[#5C5349]"
                  >
                    删除
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={startNew}
        className="w-full rounded-md bg-[#AB1942] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#8E1536]"
      >
        新的一次测评
      </button>
    </div>
  );
}
