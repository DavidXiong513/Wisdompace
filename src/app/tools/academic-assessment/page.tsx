import type { Metadata } from 'next';
import Link from 'next/link';
import { AssessmentApp } from '@/components/tools/academic-assessment/AssessmentApp';

export const metadata: Metadata = {
  title: '学业能力自测',
  description:
    '给中学生和家长的学习能力自测：五项能力结构、行动建议、特长通道识别。仅供参考，不预测升学结果。',
};

export default function AcademicAssessmentPage() {
  return (
    <>
      <nav className="bg-[#F5F0E8] px-4 pt-6">
        <div className="mx-auto max-w-2xl">
          <Link href="/about-simon/services" className="text-xs text-[#8A7E6A] hover:text-[#5C5349]">
            ← 返回服务页
          </Link>
        </div>
      </nav>
      <AssessmentApp />
    </>
  );
}
