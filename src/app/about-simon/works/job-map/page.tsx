'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import JobRoverFrame from '@/components/about-simon/JobRoverFrame';

const RAW_URL = '/job-rover/jobs_matrix.html';

/**
 * 职场行业岗位全景图 · 独立嵌入页
 *
 * 与「二河白道」同一套做法：入口留在上层页面（这里是 services），
 * 点进来才是承载交互的独立页，不在正文里塞一大块 iframe。
 *
 * 与游戏页的差别：这是文档型内容（纵向很长），所以不定高铺满视口，
 * 而是让 iframe 随内容撑开、页面正常滚动——避免 iframe 内部再套一层滚动条。
 */
export default function JobMapPage() {
  const { i18n } = useTranslation();
  const isEn = !(i18n.language || 'zh-CN').startsWith('zh');

  return (
    <div className="min-h-screen bg-[var(--as-bg-primary)]">
      <div className="border-b border-[var(--as-gray-100)] bg-[var(--as-bg-card)]">
        <div className="mx-auto flex max-w-[1144px] items-center gap-3 px-3 py-2.5 sm:px-6">
          <Link
            href="/about-simon/services"
            scroll={false}
            className="shrink-0 text-xs text-[var(--as-gray-500)] transition-colors hover:text-[var(--as-primary-600)]"
          >
            ← {isEn ? 'Services' : '服务产品'}
          </Link>
          <span className="shrink-0 text-[var(--as-gray-300)]">|</span>

          <h1 className="as-serif shrink-0 text-sm font-bold text-[var(--as-primary-700)] sm:text-base">
            {isEn ? 'Job & Industry Landscape' : '职场行业岗位全景图'}
          </h1>

          <p className="hidden min-w-0 flex-1 truncate text-[11.5px] leading-relaxed text-[var(--as-gray-500)] md:block">
            {isEn
              ? '2,020 roles on AI substitution risk × annual pay. The chart itself is in Chinese.'
              : '2020 个岗位的薪酬 × 强度 × AI 替代风险 · 按产业 / 行业 / 城市分层'}
          </p>

          <a
            href={RAW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto shrink-0 rounded-full border border-[var(--as-gray-200)] px-2.5 py-1 text-[10px] text-[var(--as-gray-500)] transition-colors hover:border-[var(--as-primary-600)] hover:text-[var(--as-primary-600)]"
          >
            {isEn ? 'Open ↗' : '单独打开 ↗'}
          </a>
        </div>
      </div>

      <main className="mx-auto max-w-[1144px] px-3 py-3 sm:px-6 sm:py-4">
        <div className="overflow-hidden rounded-2xl border border-[var(--as-gray-100)] bg-white shadow-md">
          <JobRoverFrame
            title={isEn ? 'Job and industry landscape (chart in Chinese)' : undefined}
          />
        </div>

        <p className="mt-3 px-1 text-[11.5px] leading-relaxed text-[var(--as-gray-500)]">
          {isEn ? (
            <>
              Pay is traceable to public salary reports; AI substitution risk is coded job by job across 15 standard
              activities (849 roles); workload is modelled by category. This view covers salaried roles only — gig and freelance
              work has its own switch inside the tool. The ¥500k median is not China’s average pay.
            </>
          ) : (
            <>
              薪酬来自公开薪酬报告、逐条可回溯；AI 替代风险按 15 类标准活动逐岗编码（849 个岗位名一岗一码），
              工作强度为门类推算。这张图只含
              企业岗位，零工与自由职业在工具内另有视图——<b className="font-semibold text-[var(--as-gray-600)]">中位 50 万不是中国职场平均薪资</b>。
            </>
          )}
        </p>
      </main>
    </div>
  );
}
