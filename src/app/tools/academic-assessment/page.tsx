import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: '学业能力自测 · 开发中',
  description:
    '给中学生和家长的学习能力自测：五项能力结构、行动建议、特长通道识别。仅供参考，不预测升学结果。',
};

export default function AcademicAssessmentPage() {
  return (
    <div className="min-h-screen bg-[#F5F0E8] px-4 py-16">
      <div className="mx-auto max-w-xl">
        <div className="rounded-2xl border border-[#E8D9C2] bg-white p-8">
          <p className="text-xs tracking-wide text-[#8A7E6A]">工具开发中</p>
          <h1 className="mt-2 text-2xl font-bold text-[#2B2320]">学业能力自测</h1>

          <p className="mt-4 text-sm leading-relaxed text-[#5C5349]">
            这个工具还在开发中。上线后你可以在这里完成五项自评——逻辑推理、知识记忆、语言表达、才艺、体育——看到自己的学习能力结构、下一步行动建议，以及特长是否够得着升学通道。
          </p>

          <ul className="mt-4 space-y-1.5 text-sm leading-relaxed text-[#5C5349]">
            <li>· 学生本人或家长都可以填</li>
            <li>· 初中与高中分开给建议</li>
            <li>· 仅供参考，不预测升学结果</li>
          </ul>

          <p className="mt-6 text-xs leading-relaxed text-[#8A7E6A]">
            招生政策每年调整，各省各校差异大，以当地当年招生规定为准。
          </p>

          <Link
            href="/about-simon/services"
            className="mt-6 inline-block text-sm text-[#AB1942] hover:underline"
          >
            ← 返回服务页
          </Link>
        </div>
      </div>
    </div>
  );
}
