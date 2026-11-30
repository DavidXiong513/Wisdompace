// ── 意定人选择工具数据 ──

// ── 先弄清三件事（P1：设立窗口期 / 生效条件 / 四角色） ──

export type PreflightPoint = {
  id: string;
  tag: string;
  title: string;
  summary: string;
  details: string[];
};

export const preflightPoints: PreflightPoint[] = [
  {
    id: "window",
    tag: "窗口期",
    title: "什么时候签",
    summary: "唯一前提是：签字那一刻，你还有完全民事行为能力。",
    details: [
      "别等确诊阿尔茨海默病、脑梗之后才「补签」——那时的意思表示是否成立，只能靠事后打官司去证明。",
      "上海静安法院（2025）沪0106民特1号：老人在签约 6 天后，病历即记载「血管性认知功能障碍」，协议效力最终未获认定。",
      "有脑血管病史、高龄、家族有失智史的，应在诊断明确之前完成签署，并同步固定证据（公证或见证 + 录音录像）。",
    ],
  },
  {
    id: "effect",
    tag: "生效",
    title: "签了不等于生效",
    summary: "协议签完就成立，但监护人要到「你丧失或部分丧失民事行为能力」那天才能行使职责。",
    details: [
      "这叫附生效条件的协议。在那天之前，TA 不是你的监护人，也不能以监护人身份替你办事。",
      "所以协议里要写清「怎么证明我失能」：经法院宣告，或有资质机构确诊。写清了，日后争议会少很多。",
      "真到要用的时候，实务上通常是「认定行为能力 + 指定监护人」一并申请，法院一判解决。",
      "反悔是不对称的：你失能前，任何一方都可以解除，通知到达即生效；一旦你失能，监护人无正当理由就不能退出了（北京丰台 2025 京0106民初21187号）。",
    ],
  },
  {
    id: "roles",
    tag: "角色",
    title: "四个角色别混",
    summary: "监护人管你活着时候的事；遗产管理人管你死后的事，两者不是一个身份。",
    details: [
      "意定监护人：依《民法典》第三十三条，由书面协议事先选定，代理你实施民事法律行为。",
      "监护监督人：监督监护人履职，全国无统一规定，上海条例鼓励在协议中确定。",
      "财产管理人：可由监护人兼任，也可另设；除为你的利益外不得处分你的财产（第三十四、三十五条）。",
      "遗产管理人：依第一千一百四十五至一千一百四十九条，自你去世时起。",
      "所以协议里若写「死后一切财产由监护人处理」，性质是遗嘱或遗赠，不是监护——要另立遗嘱。",
    ],
  },
];

// ── 协议八要素（报告页自查清单） ──

export type AgreementElement = {
  id: string;
  label: string;
  hint: string;
};

export const agreementElements: AgreementElement[] = [
  {
    id: "basic",
    label: "双方基本信息 + 监护人能力说明",
    hint: "写清对方凭什么能当这个监护人，日后可作能力证据。",
  },
  {
    id: "scope",
    label: "监护事项范围",
    hint: "生活照料、医疗决定、财产管理、诉讼代理——并区分概括授权与特别授权。",
  },
  {
    id: "trigger",
    label: "监护职责的启动条件",
    hint: "什么状态算失能、由谁来认定（法院宣告 / 有资质机构确诊）。",
  },
  {
    id: "property",
    label: "财产管理规则与财产清单",
    hint: "清单越具体越好；处分权限、报告频次都写进去。",
  },
  {
    id: "remuneration",
    label: "监护报酬与费用承担",
    hint: "可以无偿，但费用（交通、护工、诉讼）由谁承担要写。",
  },
  {
    id: "supervisor",
    label: "监护监督安排",
    hint: "指定监督人，或约定向某人/某组织定期报告。",
  },
  {
    id: "revoke",
    label: "协议的解除、撤销与变更",
    hint: "你失能前可单方解除；失能后监护人无正当理由不得退出。",
  },
  {
    id: "dispute",
    label: "争议解决方式",
    hint: "约定协商、调解或诉讼管辖，避免家人各自起诉。",
  },
];

// ── 启动方式（怎么证明「我失能了」） ──

export type ActivationMode = {
  id: string;
  label: string;
  desc: string;
  usage: string;
};

export const activationModes: ActivationMode[] = [
  {
    id: "court",
    label: "经法院宣告",
    desc: "由利害关系人或有关组织向法院申请认定行为能力，同时申请指定监护人。",
    usage: "最常见。医院、银行、不动产登记部门通常只认这份裁判文书。",
  },
  {
    id: "diagnosis",
    label: "有资质机构确诊",
    desc: "约定以有资质鉴定机构的诊断结论作为启动依据。",
    usage: "启动更快，但对外办事时可能仍需补一份法院裁定。",
  },
];

export const activationNote =
  "多数判决把「经法院宣告」当作约定的证明方式，而不是唯一的生效条件——即使没来得及宣告，法院也可能综合诊断证明、视频、居委会意见认定失能事实。但协议里写清楚，争议会少很多。";

// ── 利益冲突提示（不改评分模型，只在报告里提示） ──

export const conflictNotice = {
  title: "监护可以无偿，管钱必须审慎",
  body: "北京一中院（2021）京01民终1415号：老人与监护人另立委托理财关系、转账 83.7 万元，对方瞒报收益（告知 9%、实际 13%），并把积蓄投入 P2P 与股市，法院判赔 27.7 万元及利息。",
  tip: "如果这位候选人还要替你管钱，建议把「人身照管」和「财产管理」分开——让两个人互相制衡，尤其适合财产体量较大或家庭关系紧张的情况。",
};

// ── 生效空窗期：急症签字（P2） ──

export const medicalGap = {
  title: "协议生效前，急症不等人",
  body: "监护职责要等法院宣告或有资质机构确诊才启动，可急症往往就发生在那一刻之前。制度上你还没有代理权，医院此刻却要有人签字。",
  points: [
    "真正能救场的是两样东西：协议里对医疗事项的特别授权条款，和一份生前预嘱。",
    "即便职责已经启动，意定监护人若是朋友、邻居等非近亲属，仍可能遇到「医院只认近亲属」——这是现实操作问题，不是法律问题。",
    "深圳已通过特区医疗条例赋予生前预嘱法律效力；其他地区虽无专门立法，写下来仍能让家人在最艰难时不必靠猜。",
  ],
  cta: { label: "去写生前预嘱", href: "/tools/choice-rights" },
};

// ── 见证兜底（无法公证时的替代路径） ──

export const witnessFallback = {
  title: "公证做不了，还有见证这条路",
  body: "协议不公证也可以有效：只要书面、在你具备完全民事行为能力时签订即可。北京东城法院 2026 年审结的一案中，92 岁老人与照料其 40 年的邻居签约，仅由社区居委会见证，法院认定真实有效并指定邻居为监护人。",
  steps: [
    "邀请居委会、村委会、老年人组织或养老服务机构到场见证",
    "全程录音录像，保留老人当天的病历或体检记录",
    "按当地见证指引留下谈话笔录与签字（上海已有专门操作指引）",
    "见证人若发现受胁迫、欺诈或行为能力存疑，应当中止并建议先行鉴定",
  ],
};


// ── 社交状况 ──

export type MaritalStatus = "married" | "partner" | "single" | "divorced" | "widowed";
export type ChildrenStatus = "yes" | "no" | "estranged";
export type ParentsStatus = "grandparents" | "both" | "one" | "none";
export type RelationQuality = "close" | "normal" | "distant" | "none";

export const maritalOptions: { value: MaritalStatus; label: string }[] = [
  { value: "married", label: "已婚" },
  { value: "partner", label: "有伴侣（未婚）" },
  { value: "single", label: "未婚单身" },
  { value: "divorced", label: "离异" },
  { value: "widowed", label: "丧偶" },
];

export const childrenOptions: { value: ChildrenStatus; label: string }[] = [
  { value: "yes", label: "有子女，关系良好" },
  { value: "estranged", label: "有子女，但关系疏远" },
  { value: "no", label: "无子女" },
];

export const parentsOptions: { value: ParentsStatus; label: string }[] = [
  { value: "grandparents", label: "祖辈都还健在" },
  { value: "both", label: "双方都健在" },
  { value: "one", label: "一方还健在" },
  { value: "none", label: "均已不在" },
];

export const relationOptions: { value: RelationQuality; label: string }[] = [
  { value: "close", label: "关系亲密" },
  { value: "normal", label: "关系尚可" },
  { value: "distant", label: "关系疏远" },
  { value: "none", label: "已无联系" },
];

// ── 候选人类型 ──

export type CandidateRelation =
  | "spouse"
  | "child"
  | "parent"
  | "sibling"
  | "friend"
  | "lawyer"
  | "social-worker"
  | "institution"
  | "custom";

export type Candidate = {
  id: string;
  name: string;
  relation: CandidateRelation;
  phone?: string;
};

export const relationTypeOptions: {
  value: CandidateRelation;
  label: string;
  icon: string;
}[] = [
  { value: "spouse", label: "配偶/伴侣", icon: "💑" },
  { value: "child", label: "子女", icon: "👧" },
  { value: "parent", label: "父母", icon: "👨‍👩‍👧" },
  { value: "sibling", label: "兄弟姐妹", icon: "👫" },
  { value: "friend", label: "亲密朋友", icon: "🤝" },
  { value: "lawyer", label: "律师/法律顾问", icon: "⚖️" },
  { value: "social-worker", label: "社工/专业护理", icon: "🩺" },
  { value: "institution", label: "专业机构/信托", icon: "🏛️" },
  { value: "custom", label: "其他", icon: "✏️" },
];

// ── 评估维度 ──

export type EvalDimension = {
  id: string;
  label: string;
  question: string;
  description: string;
};

export const evalDimensions: EvalDimension[] = [
  {
    id: "values",
    label: "价值观理解",
    question: "TA 是否理解你的价值观和人生观？",
    description: "当你无法表达时，TA 能否按照你的真实意愿做出符合你价值观的决定？",
  },
  {
    id: "capability",
    label: "决策能力",
    question: "TA 是否有能力在压力下替你做决定？",
    description: "面对突发状况和复杂局面，TA 能否冷静分析、果断决策，而非逃避或情绪化？",
  },
  {
    id: "willingness",
    label: "承担责任",
    question: "TA 是否愿意承担这份责任？",
    description: "意定人是一份沉甸甸的责任。TA 是否真正理解这份托付的分量，并愿意接受？",
  },
  {
    id: "availability",
    label: "时间精力",
    question: "TA 是否有足够的时间和精力？",
    description: "TA 当前的生活状态是否允许在关键时刻为你投入必要的时间和精力？",
  },
];

export const scoreOptions: { value: number; label: string }[] = [
  { value: 1, label: "完全不符合" },
  { value: 2, label: "不太符合" },
  { value: 3, label: "基本符合" },
  { value: 4, label: "比较符合" },
  { value: 5, label: "完全符合" },
];

// ── 权宜方案（独居者路径） ──

export type AlternativePlan = {
  id: string;
  title: string;
  icon: string;
  description: string;
  steps: string[];
  contactTemplate?: string;
  /** 容易误解、需要额外点明的一句 */
  caution?: string;
};

export const alternativePlans: AlternativePlan[] = [
  {
    id: "notary",
    title: "意定监护公证",
    icon: "📜",
    description:
      "通过公证处办理意定监护协议，指定信任的人或机构在您丧失行为能力时代为决策。这是证明力最强的做法。",
    caution:
      "但公证不是生效要件：书面签订、签时有完全民事行为能力，协议就有效。公证的作用是固化「签时有行为能力 + 意思真实」这条证据链，让日后没人翻得动。",
    steps: [
      "联系当地公证处，咨询意定监护公证办理流程",
      "准备身份证、户口本、健康证明等材料",
      "与被监护人（您指定的人）一同前往公证处签署协议",
      "公证处出具公证书，具有法律约束力",
    ],
    contactTemplate: "公证处咨询电话：12348（法律服务热线）",
  },
  {
    id: "lawyer",
    title: "律师/法律顾问",
    icon: "⚖️",
    description: "委托专业律师作为您的法律代理人，在您无法自理时代为处理法律、财务和医疗决策。",
    steps: [
      "寻找擅长老年人权益或意定监护的律师事务所",
      "签订委托代理协议，明确代理范围和权限",
      "指定律师在特定条件下代为行使决策权",
      "定期（每年）更新委托协议，确保有效性",
    ],
    contactTemplate: "当地律师协会：可查询专业领域律师名单",
  },
  {
    id: "community",
    title: "社区/民政服务",
    icon: "🏘️",
    description: "社区居委会和民政部门可以提供意定监护的指导和协助，部分地区已建立独居老人关爱机制。",
    steps: [
      "前往所在社区居委会或街道办事处咨询",
      "了解当地独居老人关怀服务和意定监护政策",
      "登记个人信息，建立定期联络机制",
      "了解政府购买的养老服务和紧急救助通道",
    ],
    contactTemplate: "社区居委会 / 街道民政科 / 12345市民服务热线",
  },
  {
    id: "mutual",
    title: "互助型意定监护",
    icon: "🤝",
    description: "与志同道合的朋友建立互助关系，互相作为对方的意定监护人。适用于社交圈较窄但有可信赖朋友的情况。",
    steps: [
      "从亲密朋友中筛选 1-2 位值得信任的人",
      "坦诚沟通意定监护的想法和期望",
      "了解对方是否也有类似需求，建立双向互助",
      "共同前往公证处签署互为意定监护人的协议",
    ],
  },
  {
    id: "trust-org",
    title: "信托/专业机构",
    icon: "🏛️",
    description: "部分信托公司和专业养老机构提供「意定监护+财产信托」的一站式服务，适合有一定资产的人群。",
    steps: [
      "咨询当地信托公司或专业养老机构",
      "了解意定监护+财产管理的综合服务方案",
      "评估服务费用和保障范围",
      "签订服务协议，定期审视和更新",
    ],
  },
];

// ── 评分计算 ──

export type CandidateScore = {
  candidateId: string;
  scores: Record<string, number>; // dimensionId → score (1-5)
  total: number;
  average: number;
};

export function calculateCandidateScore(
  candidateId: string,
  scores: Record<string, number>
): CandidateScore {
  const values = Object.values(scores);
  const total = values.reduce((s, v) => s + v, 0);
  const average = values.length > 0 ? +(total / values.length).toFixed(1) : 0;
  return { candidateId, scores, total, average };
}

export function getRecommendation(
  scores: CandidateScore[]
): { topId: string; reason: string } | null {
  if (scores.length === 0) return null;
  const sorted = [...scores].sort((a, b) => b.average - a.average);
  const top = sorted[0];

  if (top.average >= 4) {
    return { topId: top.candidateId, reason: "综合评估优秀，是一位可靠的意定人候选人。建议尽快与 TA 沟通并落实。" };
  }
  if (top.average >= 3) {
    return { topId: top.candidateId, reason: "综合评估良好，但部分维度仍有提升空间。建议深入了解后做出决定。" };
  }
  return { topId: top.candidateId, reason: "当前候选人的综合评分偏低。建议考虑权宜方案（专业机构/公证等），或寻找更合适的人选。" };
}
