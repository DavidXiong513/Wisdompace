'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * 职场行业岗位全景图的嵌入框。
 *
 * 看板是自包含的静态页（public/job-rover/jobs_matrix.html），内部图形按容器宽度
 * 等比放大，所以高度不是一个常数：窗口变化、筛选变化都会改变文档高度。
 * 因此不写死高度，改为监听 iframe 里 postMessage 上报的真实高度。
 *
 * 加载完成前先用一个接近真实值的兜底高度，避免页面在加载后突然长高一大截。
 */
const FALLBACK_HEIGHT = 1700;

export default function JobRoverFrame({ title }: { title?: string }) {
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const [height, setHeight] = useState(FALLBACK_HEIGHT);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      // 只接受本页这个 iframe 发来的消息，避免其他 iframe / 第三方脚本干扰
      if (event.origin !== window.location.origin) return;
      if (!frameRef.current || event.source !== frameRef.current.contentWindow) return;

      const payload = event.data as { type?: string; height?: number } | null;
      if (!payload || payload.type !== 'job-rover:height') return;

      const next = Number(payload.height);
      if (!Number.isFinite(next) || next < 600 || next > 6000) return;
      setHeight(Math.round(next));
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return (
    <iframe
      ref={frameRef}
      src="/job-rover/jobs_matrix.html?embed=1"
      title={title ?? '职场行业岗位全景图：2020 个岗位的薪酬与 AI 替代风险坐标'}
      className="w-full border-0 bg-white"
      style={{ height }}
      loading="lazy"
    />
  );
}
