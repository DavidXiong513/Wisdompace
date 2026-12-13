'use client';

import React from 'react';
import { useAcademicAssessmentStore } from '@/stores/academicAssessmentStore';
import { usePersistHydrated } from '@/lib/hooks/usePersistHydrated';
import { Wizard } from './Wizard';
import { ResultView } from './ResultView';
import { HistoryView } from './HistoryView';

export function AssessmentApp() {
  const hydrated = usePersistHydrated(useAcademicAssessmentStore);
  const step = useAcademicAssessmentStore((s) => s.step);
  const records = useAcademicAssessmentStore((s) => s.records);
  const activeId = useAcademicAssessmentStore((s) => s.activeId);
  const startNew = useAcademicAssessmentStore((s) => s.startNew);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F0E8]">
        <div className="animate-pulse text-sm font-medium text-[#8A7E6A]">正在进入自测…</div>
      </div>
    );
  }

  const record = records.find((r) => r.id === activeId) ?? null;
  const showResult = step === 'result' && record !== null && record.completedAt !== null;

  return (
    <div className="min-h-screen bg-[#F5F0E8] px-4 py-10">
      {record === null && step !== 'history' ? (
        <div className="mx-auto max-w-2xl">
          <div className="rounded-2xl border border-[#E8D9C2] bg-white p-8 text-center">
            <h1 className="text-xl font-bold text-[#2B2320]">学业能力自测</h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5C5349]">
              给自己或孩子做一次学习能力自测，大约 2–3 分钟。记录只存在这台设备上。
            </p>
            <button
              type="button"
              onClick={startNew}
              className="mt-6 rounded-md bg-[#AB1942] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#8E1536]"
            >
              开始
            </button>
          </div>
        </div>
      ) : null}

      {step === 'history' ? <HistoryView /> : null}

      {showResult && record ? <ResultView record={record} /> : null}

      {record !== null && step !== 'result' && step !== 'history' ? <Wizard /> : null}
    </div>
  );
}
