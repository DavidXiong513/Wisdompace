'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import AboutHero from '@/components/about-simon/AboutHero';
import ScrollToTopButton from '@/components/about-simon/ScrollToTopButton';
import SectionNav from '@/components/about-simon/SectionNav';
import JobRoverFrame from '@/components/about-simon/JobRoverFrame';

const SECTIONS = [
  { id: 'b-services', label: '组织项目' },
  { id: 'c-products', label: '个体咨询' },
  { id: 'story', label: '裁员故事' },
  { id: 'clients', label: '企业客户' },
];

const B_SERVICES = [
  {
    icon: '🔄',
    title: '组织变革与升级',
    items: [
      '组织诊断与四象限定位',
      '变革路径设计与落地推手',
      '组织架构优化与人才盘点',
      '文化重塑与价值观落地',
    ],
  },
  {
    icon: '📊',
    title: '干部管理与人才梯队',
    items: [
      '关键岗位胜任力建模',
      '人才盘点与九宫格落位',
      '继任者计划与梯队搭建',
      '高潜人才加速发展',
    ],
  },
  {
    icon: '⚡',
    title: '组织人效提升',
    items: [
      '人效指标体系搭建',
      '组织精简与人员优化',
      '绩效考核与薪酬激励体系设计',
      'AI工具与组织赋能',
    ],
  },
  {
    icon: '🧭',
    title: '通用管理主题培训与沙龙',
    items: [
      '非人力资源的人力资源管理',
      '非职权领导力',
      '20+后浪人群洞察与管理',
      '团队信任与协作打造',
    ],
  },
];

const C_PRODUCTS = [
  {
    title: 'MBTI 专业测评 v2.1',
    price: '详询',
    desc: '93题完整版 + 专业解读报告 + 1对1咨询（30分钟）。不是简单的类型标签，而是深度理解自己性格模式的入口。',
    badge: '',
    badgeColor: '',
    features: ['MBTI 四维度深度解析', '职业适配建议', '沟通风格指南', '1对1专业咨询'],
    href: '/tools/mbti-test',
  },
  {
    title: '生涯规划咨询',
    price: '详询',
    priceHref: '/about-simon/connect',
    badge: '旗舰产品',
    badgeColor: 'var(--as-accent)',
    desc: '基于20年+HR实战经验 + 全球生涯规划师认证，帮你厘清职业方向，制定可落地的转型计划。',
    features: ['现状诊断', '方向锚定', '路径规划', '行动方案'],
  },
  {
    title: '能力兴趣42项评估',
    price: '免费',
    desc: '四象限分类：优势区、潜力区、后备区、放弃区。用数据告诉你，什么值得深耕，什么应该放手。',
    badge: '',
    badgeColor: '',
    features: ['42项能力兴趣维度', '四象限可视化', '发展建议'],
    href: '/tools/ability-test',
  },
  {
    title: '心理情绪压力自测',
    price: '免费',
    desc: 'SDS抑郁量表 + SAS焦虑量表 + LES生活事件量表，三重评估你的心理状态。',
    badge: '',
    badgeColor: '',
    features: ['三维度评估', '风险等级判定', '专业建议'],
    href: '/tools/emotional-assessment',
  },
  {
    title: '三思决策法',
    price: '免费',
    desc: '一个简洁有力的决策工具：你真正想要什么？你愿意放弃什么？你准备好了吗？',
    badge: '',
    badgeColor: '',
    features: ['场景化引导', '决策报告生成'],
    href: '/tools/three-questions',
  },
  {
    title: '个性化定制咨询',
    price: '详询',
    priceHref: '/about-simon/connect',
    badge: '',
    badgeColor: '',
    desc: '不被标准流程框住。你的问题可能跨领域、跨阶段，我来为你量身定制解决方案。',
    features: ['需求深度梳理', '方案量身设计', '1对1全程陪伴', '弹性调整迭代'],
  },
];

const CLIENT_CATEGORIES = [
  {
    label: '🏢 外资单位',
    count: '40+',
    clients:
      '箭牌糖类、罗氏研发/诊断、小皮、柯达研发中心、江森能源控制、艾利中国、库柏耐吉电气、安捷伦科技、惠普、家乐福中国、艾默生、巴特勒、华夏邓白氏、摩托罗拉、YKK拉链、施奈德、欧莱雅、惠氏、杜邦、拜尔制药、索尼中国、霍尼韦尔、飞利浦、登士柏中国、正大集团等',
  },
  {
    label: '🤝 合资单位',
    count: '5+',
    clients: '上海通用汽车、和黄药业、华夏邓白氏、延锋伟世通、厦门国际银行',
  },
  {
    label: '🏛️ 国营单位',
    count: '15+',
    clients:
      'SMG文广传媒、上海财大MBA、申银万国期货、上海城建集团、上汽集团、上海建筑设计研究院、招行信用卡中心、中国银行、豫园商城、现代集团、中国农业银行、国泰基金等',
  },
  {
    label: '🚀 民营单位',
    count: '15+',
    clients:
      '沪东重机、华虹电子、浙商银行、中青旅、友讯科技、中达电通、宏力半导体、尚德太阳能、海康威视、前程无忧、上海奕尚、华住集团、携程集团',
  },
];

export default function ServicesPage() {
  const { t, i18n } = useTranslation();
  const isEn = !(i18n.language || 'zh-CN').startsWith('zh');
  const jt = (key: string, fallback: string) =>
    isEn ? (t(key) === key ? fallback : t(key)) : fallback;

  const bServices = isEn
    ? B_SERVICES.map((s, i) => ({
        ...s,
        title: t(`aboutPageData.services.bServices.${i}.title`),
        items:
          (t(`aboutPageData.services.bServices.${i}.items`, { returnObjects: true }) as string[]) ||
          s.items,
      }))
    : B_SERVICES;
  const cProducts = isEn
    ? C_PRODUCTS.map((p, i) => ({
        ...p,
        title: t(`aboutPageData.services.cProducts.${i}.title`),
        desc: t(`aboutPageData.services.cProducts.${i}.desc`),
        price: p.price === '免费' ? t(`aboutPageData.services.cProducts.${i}.price`) : p.price,
        badge: p.badge === '旗舰产品' ? t(`aboutPageData.services.cProducts.${i}.badge`) : p.badge,
        features:
          (t(`aboutPageData.services.cProducts.${i}.features`, {
            returnObjects: true,
          }) as string[]) || p.features,
      }))
    : C_PRODUCTS;

  return (
    <div className="as-with-sidebar">
      <SectionNav
        sections={SECTIONS.map((s, i) => ({
          ...s,
          label: isEn
            ? t(
                `aboutContent.services.${['navCoaching', 'navConsulting', 'navWorkshop', 'navProcess'][i]}`
              )
            : s.label,
        }))}
      />
      <AboutHero
        label="Services"
        title={isEn ? jt('aboutPageData.services.heroTitle', '') : '双轮驱动，知行合一'}
        description={
          isEn
            ? jt('aboutPageData.services.heroDesc', '')
            : '一轮服务组织，一轮服务个体。既知企业的痛点，也懂打工人的心声。'
        }
      />
      <section id="b-services" className="as-section">
        <div className="as-container">
          <div className="mb-6 text-center">
            <h2 className="as-serif text-3xl font-bold text-[var(--as-primary-700)]">
              <span className="as-heading-line">
                {isEn ? t('aboutPageData.services.sectionBServices') : 'B端：组织项目'}
              </span>
            </h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {bServices.map(s => (
              <div key={s.title} className="as-card p-5">
                <div className="mb-3 text-3xl">{s.icon}</div>
                <h3 className="as-serif text-xl font-bold text-[var(--as-primary-700)]">
                  {s.title}
                </h3>
                <ul className="mt-3 space-y-1.5">
                  {s.items.map(item => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-sm text-[var(--as-gray-600)]"
                    >
                      <span className="mt-1 text-[var(--as-primary-400)]">✦</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="as-section-alt">
        <div className="as-container">
          <div className="mb-6 text-center">
            <h2 className="as-serif text-3xl font-bold text-[var(--as-primary-700)]">
              <span className="as-heading-line">
                {isEn ? t('aboutPageData.services.statsTitle') : '职场发展模型'}
              </span>
            </h2>
            <p className="mt-2 text-sm text-[var(--as-gray-500)]">
              {isEn
                ? t('aboutPageData.services.statsSub')
                : '从组织诉求到个体成长，两个视角缺一不可'}
            </p>
          </div>
          <div className="flex justify-center">
            <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-[var(--as-gray-100)] bg-white p-4 shadow-md sm:p-6">
              <Image
                src="/images/career-development-model.png"
                alt="Career Development Model"
                width={1200}
                height={800}
                className="h-auto w-full"
                priority
              />
            </div>
          </div>
        </div>
      </section>
      <section id="job-map" className="as-section">
        <div className="as-container">
          <div className="mb-5 text-center">
            <h2 className="as-serif text-3xl font-bold text-[var(--as-primary-700)]">
              <span className="as-heading-line">
                {isEn ? 'Job & Industry Landscape' : '职场行业岗位全景图'}
              </span>
            </h2>
            <p className="mt-2 text-sm text-[var(--as-gray-500)]">
              {isEn
                ? '2,020 roles plotted on AI exposure × annual pay, sliced by sector, industry and city tier. The chart itself is in Chinese.'
                : '2020 个岗位铺在「AI 暴露度 × 年薪」的坐标上，按产业、行业、城市分层。点任意一个点，看它的薪酬带宽、时薪与所处象限。'}
            </p>
          </div>
          <div className="mx-auto mb-4 max-w-[1000px] rounded-xl border border-[var(--as-gray-100)] bg-[var(--as-bg-card)] px-4 py-3">
            <ul className="grid gap-1.5 text-[12.5px] leading-relaxed text-[var(--as-gray-500)] sm:grid-cols-3">
              <li>
                {isEn
                  ? 'Pay: traceable to public salary reports, line by line'
                  : '薪酬：来自公开薪酬报告，逐条可回溯'}
              </li>
              <li>
                {isEn
                  ? 'AI exposure & workload: modelled by job category, not measured'
                  : 'AI 暴露度与强度：按职业门类推算，非实测'}
              </li>
              <li>
                {isEn
                  ? 'Sample: salaried roles in reports, not all employment'
                  : '样本：报告收录的岗位，不含零工与外包'}
              </li>
            </ul>
            <p className="mt-2 border-t border-[var(--as-gray-100)] pt-2 text-[12.5px] leading-relaxed text-[var(--as-gray-600)]">
              <b className="font-semibold text-[var(--as-primary-700)]">
                {isEn ? 'The ¥500k median is not China’s average pay. ' : '中位 50 万不是中国职场平均薪资。'}
              </b>
              {isEn
                ? 'It is the median of these 2,020 roles only — the reports survey salaried “talent”, so gig work, delivery and outsourced cleaning are out of scope.'
                : '它是这 2020 个「被薪酬报告收录的岗位」的中位数。报告只测「人才」不测「人力」，月嫂、骑手、保洁都不在样本里。'}
            </p>
          </div>
          <div className="mx-auto max-w-[1000px] overflow-hidden rounded-2xl border border-[var(--as-gray-100)] bg-white shadow-md">
            <JobRoverFrame
              title={isEn ? 'Job and industry landscape (chart in Chinese)' : undefined}
            />
          </div>
          <div className="mt-4 text-center">
            <Link
              href="/job-rover/jobs_matrix.html"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block rounded-full border border-[var(--as-primary-600)] px-5 py-2 text-sm font-semibold text-[var(--as-primary-600)] transition hover:bg-[var(--as-primary-50)]"
            >
              {isEn ? 'Open full screen ↗' : '全屏打开 ↗'}
            </Link>
          </div>
        </div>
      </section>
      <section id="c-products" className="as-section-alt">
        <div className="as-container">
          <div className="mb-6 text-center">
            <h2 className="as-serif text-3xl font-bold text-[var(--as-primary-700)]">
              <span className="as-heading-line">
                {isEn ? t('aboutPageData.services.sectionCProducts') : 'C端：个体咨询'}
              </span>
            </h2>
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            {cProducts.map(p => (
              <div key={p.title} className="as-card p-5">
                <div className="mb-2 flex items-center gap-2">
                  <h3 className="as-serif text-lg font-bold text-[var(--as-primary-700)]">
                    {p.title}
                  </h3>
                  {p.badge ? (
                    <span
                      className="rounded-full px-2 py-0.5 text-xs font-semibold text-white"
                      style={{ backgroundColor: p.badgeColor || 'var(--as-accent)' }}
                    >
                      {p.badge}
                    </span>
                  ) : null}
                </div>
                <p className="text-xl font-bold text-[var(--as-accent)]">
                  {p.priceHref ? (
                    <Link
                      scroll={false}
                      href={p.priceHref}
                      className="transition hover:text-[var(--as-primary-600)] hover:underline"
                    >
                      {p.price} →
                    </Link>
                  ) : p.price === 'Free' ? (
                    p.price
                  ) : (
                    p.price
                  )}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--as-gray-600)]">{p.desc}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {p.features.map(f => (
                    <span
                      key={f}
                      className="rounded-full bg-[var(--as-primary-50)] px-2.5 py-0.5 text-xs text-[var(--as-primary-600)]"
                    >
                      {f}
                    </span>
                  ))}
                </div>
                {p.href ? (
                  <Link
                    scroll={false}
                    href={p.href}
                    className="mt-4 inline-block rounded-md bg-[var(--as-primary-600)] px-4 py-2 text-sm font-medium text-white transition hover:bg-[var(--as-primary-700)]"
                  >
                    {isEn ? 'Try Now →' : '立即体验 →'}
                  </Link>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </section>
      <section id="story" className="as-section">
        <div className="as-container">
          <div className="mb-8 text-center">
            <span className="text-5xl">💔</span>
            <h2 className="as-serif mt-3 text-3xl font-bold text-[var(--as-primary-700)]">
              {isEn ? t('aboutPageData.services.storyTitle') : '5000+ 裁员背后的故事'}
            </h2>
          </div>
          <div className="mx-auto max-w-4xl space-y-4">
            <p className="text-sm leading-relaxed text-[var(--as-gray-600)]">
              {isEn
                ? t('aboutPageData.services.storyP1')
                : '5000不是一个冰冷的数字。它是5000个深夜的电话，5000次艰难的对话，5000个人生的转折点。每个数字背后，都是一张具体的脸、一个家庭、一段正在经历暴风雨的人生。'}
            </p>
            <p className="text-sm leading-relaxed text-[var(--as-gray-600)]">
              {isEn
                ? t('aboutPageData.services.storyP2')
                : '说到底，公司打工的本质，是组织与个体之间的一场共赢平衡——你贡献能力与时间，公司给予平台与回报。但当业务调整、战略转向，或者你自己的价值主张变了，这个平衡就会被打破。主动跳槽也好，被动裁撤也罢，本质都是一回事：平衡没了，就该重新选择了。'}
            </p>
            <p className="text-sm leading-relaxed text-[var(--as-gray-600)]">
              {isEn
                ? t('aboutPageData.services.storyP3')
                : '我见过下午刚拿优秀员工奖、晚上就被裁的95后——不是她不够好，只是业务线被砍了。我见过在这家公司干了18年的老HR，亲手拟完自己的离职协议后，在车里坐了整整两个小时。我也见过被裁后反而松了一口气的中年人：他说"我早就想走了，只是一直没有勇气"。'}
            </p>
            <p className="text-sm leading-relaxed text-[var(--as-gray-600)]">
              {isEn
                ? t('aboutPageData.services.storyP4')
                : '我能做的，不是在"冷酷"和"温情"之间做选择——因为这件事本身就充满矛盾的张力。我尽量做到的是：让离开的人有尊严，让留下的人不恐惧，让每一次平衡被打破时，双方都能体面转身。'}
            </p>
            <p className="as-serif mt-6 text-center text-base font-semibold text-[var(--as-primary-600)]">
              「
              {isEn
                ? t('aboutPageData.services.storyQuote')
                : '裁员是组织的新陈代谢，但每一个被代谢的人，都值得被看见。'}
              」
            </p>
          </div>
        </div>
      </section>
      <section id="clients" className="as-section-alt">
        <div className="as-container">
          <div className="mb-6 text-center">
            <h2 className="as-serif text-3xl font-bold text-[var(--as-primary-700)]">
              <span className="as-heading-line">
                {isEn ? t('aboutPageData.services.sectionClients') : '服务过的企业'}
              </span>
            </h2>
          </div>
          <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[0, 1, 2, 3].map(i => (
              <div key={i} className="rounded-lg bg-white p-4 text-center shadow-sm">
                <p className="as-serif text-2xl font-bold text-[var(--as-primary-600)]">
                  {isEn
                    ? t(`aboutPageData.services.stats.${i}.value`)
                    : ['9.7/10', '125+', '近千位', '985×2'][i]}
                </p>
                <p className="mt-1 text-xs text-[var(--as-gray-500)]">
                  {isEn
                    ? t(`aboutPageData.services.stats.${i}.label`)
                    : ['在行评分', '服务企业', '职场个体', '教育背景'][i]}
                </p>
              </div>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {CLIENT_CATEGORIES.map((cat, ci) => (
              <div
                key={cat.label}
                className="rounded-lg border border-[var(--as-gray-100)] bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[var(--as-primary-700)]">
                    {isEn ? t(`aboutPageData.services.clientsCategories.${ci}`) : cat.label}
                  </h3>
                  <span className="text-lg font-bold text-[var(--as-primary-400)]">
                    {cat.count}
                  </span>
                </div>
                <p className="mt-2 text-sm text-[var(--as-gray-500)]">{cat.clients}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 text-center text-xs text-[var(--as-gray-400)]">
            {isEn
              ? t('aboutPageData.services.clientsLabel')
              : '覆盖行业：互联网电商 · 旅游OTA · 酒店 · 汽车制造 · 医疗器械 · 制药 · 半导体'}
          </div>
        </div>
      </section>
      <section className="as-section">
        <div className="text-center">
          <p className="text-[var(--as-gray-500)]">
            {isEn ? t('aboutPageData.services.ctaText') : '想看看我写了什么？'}
          </p>
          <Link
            scroll={false}
            href="/about-simon/content"
            className="mt-3 inline-block rounded-full bg-[var(--as-primary-600)] px-8 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[var(--as-primary-700)]"
          >
            {isEn ? t('aboutPageData.services.ctaBtn') : '内容作品 →'}
          </Link>
        </div>
      </section>
      <ScrollToTopButton />
    </div>
  );
}
