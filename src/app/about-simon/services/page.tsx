'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import AboutHero from '@/components/about-simon/AboutHero';
import ScrollToTopButton from '@/components/about-simon/ScrollToTopButton';
import SectionNav from '@/components/about-simon/SectionNav';

/**
 * 章节顺序 = 说服链条，不要随意调换：
 *   1 组织项目（我能做什么）→ 2 企业客户（谁信我）→ 3 裁员故事（规模背后是人，视角从组织转向个体）
 *   → 4/5 模型与全景图（两个视角的共同底座）→ 6 个体咨询（为你提供什么）→ 7 客户评价（别人说好）
 * 背景色靠 as-section / as-section-alt 交替，调顺序时务必保持交替不断档。
 */
const SECTIONS = [
  { id: 'b-services', label: '组织项目', enKey: 'navOrgProjects' },
  { id: 'clients', label: '企业客户', enKey: 'navClients' },
  { id: 'story', label: '裁员故事', enKey: 'navStory' },
  { id: 'c-products', label: '个体咨询', enKey: 'navIndividual' },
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

/**
 * 客户评价 —— 全部来自「在行」平台的实名留言（2019–2026，共 44 条 / 9.7 分 / 56 次约聊）
 *
 * 注意：这里只放 C 端（1 对 1 个人咨询）的客户反馈。
 * B 端企业项目的信任支撑在下方「服务过的企业」区块（客户名单 + 数量），两者刻意分开呈现，
 * 避免读者把个人咨询的口碑误读成组织项目的交付能力。
 *
 * 呈现原则：
 * 1. 不展示原始昵称，改为身份化描述：既保护客户隐私，也避免「昵称不像真人」的观感
 * 2. 保留真实年月——跨 7 年仍在增加，时间跨度本身就是可信度
 * 3. 每条只留「具体结果 + 一句感受」，砍掉客套
 * 4. 完整原文由页末外链回到在行：既是合规，也比自证更有力
 */
const VOICES = [
  {
    who: '2026 年新客户',
    whoEn: 'New client, 2026',
    date: '2026.08',
    text: '有专业工具辅助分析，最终给出可落地执行的办法和方案。',
    textEn: 'Professional tools supported the analysis, and I left with an actionable plan.',
  },
  {
    who: '初次咨询者',
    whoEn: 'First-time client',
    date: '2024.11',
    text: '见面之前先让我填信息表了解情况，线下用了各种量化工具，把问题拆解得很清楚。',
    textEn:
      'He had me fill in a form beforehand, then used quantitative tools in person to break the issues down clearly.',
  },
  {
    who: '重返职场的宝妈',
    whoEn: 'A mother returning to work',
    date: '2024.03',
    text: '简历改完，面试邀约明显变多，还实现了跨行，最后找到了薪水满意的工作。',
    textEn:
      'After the resume rewrite, invitations picked up noticeably. I switched industries and landed an offer I am happy with.',
  },
  {
    who: '裁员咨询',
    whoEn: 'Layoff consultation',
    date: '2023.07',
    text: '站在不同视角全面分析，结合深厚的行业经验和具体的劳动法知识给出建议。',
    textEn:
      'He analysed from several angles and grounded his advice in real industry experience and labour law.',
  },
  {
    who: '关键面试咨询',
    whoEn: 'Key interview prep',
    date: '2022.04',
    text: '结合我的简历和岗位 JD，在线实时模拟面试，从画面调试到关键问答逐一演练。',
    textEn: 'We ran a live mock interview against my CV and the JD — from setup to every hard question.',
  },
  {
    who: '被裁员的互联网从业者',
    whoEn: 'Laid-off tech worker',
    date: '2019.05',
    text: '一个人在上海，家人朋友只能给安慰。是老师及时给到的具体建议，让我很安心。',
    textEn: 'Alone in Shanghai, my family could only offer comfort. His concrete advice steadied me.',
  },
];

/** 在行导师主页 —— 44 条评价原文的出处 */
const ZAIH_URL = 'https://www.zaih.com/falcon/mentors/2bxahqla7fk';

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
        sections={SECTIONS.map(s => ({
          id: s.id,
          label: isEn ? t(`aboutContent.services.${s.enKey}`) : s.label,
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
      <section id="clients" className="as-section-alt">
        <div className="as-container">
          <div className="mb-6 text-center">
            <h2 className="as-serif text-3xl font-bold text-[var(--as-primary-700)]">
              <span className="as-heading-line">
                {isEn ? t('aboutPageData.services.sectionClients') : '服务过的企业'}
              </span>
            </h2>
          </div>
          {/* B 端数据条：只放组织项目的指标。
              原先混排了「9.7/10 在行评分」「近千位职场个体」两个 C 端指标，
              会让人误以为这是个人咨询的成果。C 端数据已移到上方「个人客户怎么说」区块。 */}
          <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[0, 1, 2, 3].map(i => (
              <div key={i} className="rounded-lg bg-white p-4 text-center shadow-sm">
                <p className="as-serif text-2xl font-bold text-[var(--as-primary-600)]">
                  {isEn
                    ? t(`aboutPageData.services.stats.${i}.value`)
                    : ['125+', '4 类', '7 大', '近 20 年'][i]}
                </p>
                <p className="mt-1 text-xs text-[var(--as-gray-500)]">
                  {isEn
                    ? t(`aboutPageData.services.stats.${i}.label`)
                    : ['服务企业', '企业性质', '覆盖行业', 'HR 实战'][i]}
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
          <div className="mb-6 text-center">
            <h2 className="as-serif text-3xl font-bold text-[var(--as-primary-700)]">
              <span className="as-heading-line">
                {isEn ? 'Job & Industry Landscape' : '职场行业岗位全景图'}
              </span>
            </h2>
            <p className="mt-2 text-sm text-[var(--as-gray-500)]">
              {isEn
                ? '2,020 roles plotted on AI substitution risk × annual pay, sliced by sector, industry and city tier.'
                : '2020 个岗位铺在「AI 替代风险 × 年薪」的坐标上，按产业、行业、城市分层。'}
            </p>
          </div>
          <div className="mx-auto max-w-[760px] rounded-2xl border border-[var(--as-gray-100)] bg-[var(--as-bg-card)] p-6 text-center shadow-md sm:p-8">
            <div className="flex flex-wrap justify-center gap-2">
              {(isEn
                ? ['Pay: traceable to reports', 'AI: 849 roles coded', 'Sample: 2,020 salaried + 96 gig']
                : ['薪酬：逐条可回溯', 'AI：849 个岗位名一岗一码', '样本：企业岗位 2020 ＋ 零工 96']
              ).map((chip) => (
                <span
                  key={chip}
                  className="rounded-full bg-[var(--as-primary-50)] px-2.5 py-1 text-[11.5px] text-[var(--as-primary-600)]"
                >
                  {chip}
                </span>
              ))}
            </div>
            <Link
              scroll={false}
              href="/about-simon/works/job-map"
              className="mt-5 inline-block rounded-full bg-[var(--as-primary-600)] px-7 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-[var(--as-primary-700)]"
            >
              {isEn ? 'Open the landscape →' : '打开全景图 →'}
            </Link>
            <p className="mt-4 text-[11.5px] leading-relaxed text-[var(--as-gray-500)]">
              {isEn
                ? 'The ¥500k median is the median of these 2,020 reported roles — not China’s average pay.'
                : '图中位 50 万，是这 2020 个「被薪酬报告收录的岗位」的中位数，不是中国职场平均薪资。'}
            </p>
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

            {/* 学业能力自测入口：面向中学生与家长，与上方 6 张咨询卡不同人群，
                放在网格末尾并跨两列，避免第 7 张卡落单留半格空白。 */}
            <div className="as-card p-5 lg:col-span-2">
              <div className="lg:grid lg:grid-cols-12 lg:items-center lg:gap-8">
                <div className="lg:col-span-8">
                  <div className="mb-2 flex items-center gap-2">
                    <h3 className="as-serif text-lg font-bold text-[var(--as-primary-700)]">
                      学业能力自测
                    </h3>
                  </div>
                  <p className="text-xl font-bold text-[var(--as-accent)]">免费</p>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--as-gray-600)]">
                    给中学生和家长的一份自测：看清孩子的学习能力结构——哪块是长板、哪块是短板、下一步往哪儿使劲最划算。2 分钟完成，给出行动建议与特长通道判断。
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--as-gray-500)]">
                    仅供参考，不预测升学结果；招生政策以当地当年规定为准。
                  </p>
                </div>
                <div className="mt-4 lg:col-span-4 lg:mt-0 lg:flex lg:flex-col lg:items-end lg:gap-4">
                  <div className="flex flex-wrap gap-2 lg:justify-end">
                    {['五项能力结构', '行动建议', '特长通道识别'].map(f => (
                      <span
                        key={f}
                        className="rounded-full bg-[var(--as-primary-50)] px-2.5 py-0.5 text-xs text-[var(--as-primary-600)]"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                  <Link
                    scroll={false}
                    href="/tools/academic-assessment"
                    className="mt-3 inline-block rounded-md bg-[var(--as-primary-600)] px-4 py-2 text-sm font-medium text-white transition hover:bg-[var(--as-primary-700)] lg:mt-0"
                  >
                    立即体验 →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 客户评价（C 端专属）──
          设计说明：最初试过用暖棕深色块做"另起一章"，但与整站「米底 + 白卡 + 细边框」
          的纸质书卷语言冲突，读者会看到一块贴上去的色块。
          现在改回站点既有语言：
          · 背景用比页面米白再暖一度的 primary-50，像夹在书页里的一张纸签，比上方 alt 区更亮
            但不跳；上下各一条 1px 灰棕细线加重分隔，同时和下方叙事节拉开层次
          · 白卡 + 细边框承接 C 端产品卡的视觉，但去掉 hover 抬升（点评不可点，不该有交互暗示）
          · 不放"聊成两小时"这类超时卖点：读起来像时间不要钱、没有边界，反而不专业
          标题与副标题都点明「个人咨询」，与下方 B 端「服务过的企业」严格区分。 */}
      <section
        id="voices"
        className="as-section border-y border-[var(--as-gray-100)] bg-[var(--as-primary-50)]"
      >
        <div className="as-container">
          <div className="mb-9 text-center">
            <h2 className="as-serif text-3xl font-bold text-[var(--as-primary-700)]">
              <span className="as-heading-line">
                {jt('aboutPageData.services.voicesTitle', '个人客户怎么说')}
              </span>
            </h2>
            <p className="mt-4 text-xs tracking-wide text-[var(--as-gray-500)]">
              {jt('aboutPageData.services.voicesSub', '1 对 1 个人咨询 · 在行平台实名评价')}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {VOICES.map(v => (
              <article
                key={`${v.date}-${v.who}`}
                className="flex flex-col rounded-lg border border-[var(--as-gray-100)] bg-[var(--as-bg-card)] p-5 shadow-[var(--as-shadow-sm)]"
              >
                <span
                  aria-hidden="true"
                  className="as-serif text-4xl leading-none text-[var(--as-primary-200)]"
                >
                  &ldquo;
                </span>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--as-gray-700)]">
                  {isEn ? v.textEn : v.text}
                </p>
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--as-gray-100)] pt-3 text-xs text-[var(--as-gray-500)]">
                  <span>{isEn ? v.whoEn : v.who}</span>
                  <span className="tabular-nums">{v.date}</span>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-5 sm:flex-row">
            <div className="flex items-center gap-6 sm:gap-8">
              <div className="flex items-baseline gap-1.5">
                <span className="as-serif text-2xl font-bold text-[var(--as-primary-700)]">
                  9.7
                </span>
                <span className="text-sm text-[var(--as-gray-500)]">{isEn ? '/ 10' : '分'}</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="as-serif text-2xl font-bold text-[var(--as-primary-700)]">
                  44
                </span>
                <span className="text-sm text-[var(--as-gray-500)]">
                  {isEn ? 'reviews' : '条评价'}
                </span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="as-serif text-2xl font-bold text-[var(--as-primary-700)]">
                  56
                </span>
                <span className="text-sm text-[var(--as-gray-500)]">
                  {isEn ? 'sessions' : '次约聊'}
                </span>
              </div>
            </div>

            <a
              href={ZAIH_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 rounded-full border border-[var(--as-primary-300)] px-5 py-2 text-sm font-medium text-[var(--as-primary-700)] transition hover:border-[var(--as-primary-500)] hover:bg-[var(--as-primary-50)]"
            >
              {jt('aboutPageData.services.voicesLink', '查看全部 44 条评价 →')}
            </a>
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
