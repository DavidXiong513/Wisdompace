# 职场行业岗位全景图 · 系统包

> **当前所在位置**：`D:/AICode/MyWisdompace/public/job-rover/`
> 即 WisdomPace（Next.js）的静态资源目录下，线上访问路径为 **`/job-rover/jobs_matrix.html`**。
> 整个文件夹自包含，可整体搬走，脚本路径均为相对自身位置。

一个单页数据工具：把 **2020 条岗位薪酬** 铺在「AI 替代风险 × 年薪」的二维坐标上，
支持按产业 / 行业 / 城市层级筛选，支持中文名与英文缩写（HRD / CFO / CEO）双向搜索。

- 成品：`jobs_matrix.html`（257 KB，**自包含单文件，零外部依赖**）
- 数据：2020 个岗位，年薪中位 50 万，跨度 4.8–500 万
- 技术栈：原生 HTML/CSS/JS + 内联 SVG，无框架、无构建工具、无网络请求

---

## 一、目录结构

```
jobs/
├── jobs_matrix.html          ← 【成品】直接打开/嵌入用，数据已内联
├── README.md                 ← 本文件
│
├── src/                      ← 源码（改动入口）
│   ├── template.html         ← 模板：全部样式与交互逻辑，数据处留 /*__DATA__*/ 占位
│   ├── build_data.py         ← 上游数据 → data/jobs_v7.json（含别名与归一化）
│   ├── build_page.py         ← jobs_v7.json + template.html → jobs_matrix.html
│   └── build_charts.py       ← jobs_v7.json → assets/ 三张配图（matplotlib）
│
├── data/
│   ├── jobs_v7.json          ← 【企业岗位数据源】2020 条，18 字段
│   ├── gig_v1.json           ← 【零工数据源】96 条，双视图里的第二个视图
│   └── sources/              ← 上游原始数据（一般不用动）
│       ├── co_clean.json         科锐 952 条（已清洗海外/地区分册）
│       ├── pdf_salary_raw.json   科锐+各行业指南原始解析 1032 条
│       ├── jobs_rs.json          Randstad 346 条（含基层岗）
│       ├── randstad_clean.json   Randstad 清洗后
│       ├── randstad_raw.json     Randstad 原始提取
│       └── dots.json             图1 的 171 个背景点坐标（仅作视觉参照）
│
└── assets/
    ├── v2_c1_dist.png        薪酬分布直方图
    ├── v2_c2_sector.png      四产业中位对比
    ├── v2_c3_scatter.png     2020 点散点图
    └── article/
        ├── article_v2.md         配套文章正文（Markdown）
        └── article_preview.html  文章预览页
```

---

## 二、快速开始

**只想看效果**：双击 `jobs_matrix.html`。

**重建整条链**（需 Python 3.13 + matplotlib）：

```bash
cd jobs
python src/build_data.py     # 上游 → data/jobs_v7.json（约 2 秒）
python src/build_page.py     # 数据 → jobs_matrix.html（约 1 秒）
python src/build_charts.py   # 数据 → assets/*.png（需 matplotlib）
```

三个脚本的路径都相对于自身位置（`HERE/JOB`），**整个 `jobs/` 文件夹可以搬到任意位置运行**。

---

## 三、数据结构

`data/jobs_v7.json` 顶层三个键：`meta`（口径汇总）、`jobs`（2020 条）、`cloud`（171 个背景点）。

每条 `jobs[i]` 共 18 个字段：

| # | 字段 | 类型 | 说明 |
|---|---|---|---|
| 1 | `name` | str | 岗位原始名（保留报告原样，含冗余英文时用于追溯） |
| 2 | `norm` | str | **归一化名**，去掉尾部粘连英文，用于显示与去重 |
| 3 | `alias` | str | 英文缩写，空格分隔（如 `HRD`、`TA Director TA`） |
| 4 | `salary` | float | 年薪（万元）。科锐取「一线 P50」，Randstad 为月薪×12 |
| 5 | `sal_lo` / `sal_hi` | float | 薪酬带宽（P25 / P75） |
| 6 | `hourly` | float | 估算时薪（元）= 年薪×10000 ÷ (1800 + 12×busy) |
| 7 | `ai` | int 0–100 | AI 替代风险（**推算值**，非失业概率） |
| 8 | `busy` | int 0–100 | 工作强度（**推算值**） |
| 9 | `cat` | str | 15 个职业门类（生产制造/医疗护理/金融/IT…） |
| 10 | `g` | str | 8 个配色分组（技术/金融/医疗教育/工程制造/职能/商务/创意/生活服务） |
| 11 | `tier` | str | 层级：`jr` / `mid` / `mgr` / `top` |
| 12 | `sector` | str | 产业（4 个，来自 MD 分类体系） |
| 13 | `industry` | str | 行业大类（12 个，来自 MD 分类体系） |
| 14 | `city` | str | `一线` / `二线` / 具体城市名（Randstad） |
| 15 | `ctier` | str | 城市层级：`超一线` / `准一线` |
| 16 | `src` | str | 数据来源：`co`（科锐）/ `rs`（Randstad）/ `md`（分类大全推算） |
| 17 | `value` | float | 时薪相对中位的倍数 |
| 18 | `quad` | str | 四象限归属：高薪且稳 / 高薪高危 / 低薪高危 / 暂时稳 |

`build_page.py` 里的 `COLS` 常量定义了这 18 个字段的**输出顺序**，
与 `template.html` 中 `const F=data.rows.map(...)` 的索引**严格一一对应**。改任一边必须同步另一边。

---

## 四、数据口径（嵌入门槛，务必读完）

### 4.1 薪酬是硬的

`salary` / `sal_lo` / `sal_hi` 全部来自公开薪酬报告的原始表格，可回溯：

- **科锐国际《2021 人才市场洞察及薪酬指南》** + **《各行业地区岗位人才市场洞察及薪酬指南》**（两份同源）
  → 逐页解析 49 页标准薪酬表，每条含「一线/二线 × P25/P50/P75」六个分位值，取一线 P50
- **Randstad《2021 中国市场展望与薪酬报告》** → 33 页薪酬表，月薪×12

已在解析阶段剔除：海外页（印度/越南/印尼/新加坡/泰国等 39 条）、地区分册（大连/天津/长春/青岛等）。

### 4.2 AI 与强度是软的

`ai` / `busy` **没有任何一条来自报告**，全部按以下方式推算：

```
ai   = 门类基准 × 层级系数 × 岗位语义词乘数
busy = 门类基准 + 层级加成 ± 岗位语义词修正
```

- 门类基准来自图2 那 58 个公开职业值的聚合
- 层级系数：专员 0.62 / 中级 1.0 / 经理 1.62 / 总监 2.45
- 语义修正：含"研发/算法/设计"×0.70，含"录入/单证"×1.25，含"倒班/驻场"+8

**因此图上呈现十几根竖条**（同一门类的 x 值相同），这不是画错了，是「AI 按职业类型离散赋值」的必然结果。

### 4.3 这个样本不代表中国职场

**最重要的一条**：这批数据是「人才市场」的切片，不是就业人口分布。

- 年薪 20 万以下仅 110 条（5.4%），30 万以下仅 12.4%
- 30–80 万区间吃掉 61.4%
- 四个产业的中位几乎一样（54/50/52/50 万）

原因不是数据缺失，是**报告本身只测"人才"不测"人力"**：月嫂（零工）、骑手（众包）、保洁（外包）都不在调研范围内。

**嵌入时请勿把中位数 50 万当作"中国职场平均薪资"呈现**，那是严重误导。
正确表述：这是「公开招聘薪酬报告中收录岗位」的分布。

### 4.4 城市只有两级

科锐报告只提供「一线（北上广深）/ 二线（省会及热点城市）」两档，
其中二线一档混合了准一线（天津/苏州/杭州/重庆/成都）和普通省会，**无法再细分**。
所以筛选器只有「超一线 / 准一线及以下」两级，不是五级。

---

## 五、如何嵌入 WisdomPace

### 方式 A：iframe（Next.js 场景下最省事）

因为本包已放在 `public/job-rover/`，Next.js 会原样静态服务，**无需任何配置**。
CSP 已放行同源 iframe（`frame-src 'self'`），不需要改 `security.config.ts`。

**站内实际用法（照这个抄）**：入口卡留在上层页面（`about-simon/services`），
点击跳独立页 `/about-simon/works/job-map`，那一页里才挂 iframe。
与「二河白道」同一套结构——正文页不放交互，避免把长内容塞进正文打断阅读。

**高度必须自适应，不能写死。** 原因：`setBox()` 把坐标宽度 `W` 封顶 860，但 CSS 是
`width:100%;height:auto`，viewBox 又被改成正方形，所以图形会**按容器宽度等比放大**——
容器多宽，图就多高。实测：1280 视口下整页 1857px，390 视口下 1720px。写死高度改数据就会错位。

模板末尾已内置高度上报（`src/template.html` 最后一段 `<script>`），协议：

```
iframe → parent : { type: 'job-rover:height', height: 1857 }
```

宿主侧接收即可（已封装为 `src/components/about-simon/JobRoverFrame.tsx`）：

```tsx
const [height, setHeight] = useState(1460);   // 兜底值，接近真实高度，避免加载后页面跳一下

useEffect(() => {
  const onMessage = (e: MessageEvent) => {
    if (e.origin !== window.location.origin) return;
    if (e.source !== frameRef.current?.contentWindow) return;
    const d = e.data as { type?: string; height?: number };
    if (d?.type === 'job-rover:height' && Number.isFinite(d.height)) setHeight(Number(d.height));
  };
  window.addEventListener('message', onMessage);
  return () => window.removeEventListener('message', onMessage);
}, []);

<iframe ref={frameRef} src="/job-rover/jobs_matrix.html" style={{ height }} loading="lazy" />
```

要点：
- **加 `?embed=1` 会隐藏图内的 h1 与第一个副标**（只留「纵轴对数刻度…」那行读数说明），
  避免和宿主页面的 H2 重复；不加则保持独立页的完整标题
- **不要照抄固定高度**，除非你确定容器宽度不再变化
- 容器限宽会同时压低高度：`max-w-[1000px]` 时整页约 1700px，全宽（约 1104px）时约 1839px
- **容器宽度要大于 900px**，否则 `<900px` 断点生效、下方三卡会竖排（高度涨到约 2000px）
- 移动端宽度 100% 即可，内部 `<900px` 三卡已改为竖排（实测 390px 无横向溢出）
- 文件 258 KB，`loading="lazy"` 可避免首屏阻塞

### 方式 B：直接内联（需要深度集成时）

把 `jobs_matrix.html` 的 `<style>` / `<body>` 内容抽出来放进现有页面。
**必须改的三处**：
1. `#plot` 的 `setBox()` 依赖 `card.clientWidth`，容器需有确定宽度
2. 全局 `const F/S` 等变量会污染宿主作用域，建议包一层 IIFE 或改名为 `__jobsF`
3. 主题色写死在 CSS 变量里（`--accent:#ab1942`），如要跟随宿主主题需替换

### 方式 C：只用数据（自己做前端）

`data/jobs_v7.json` 就是完整数据集，直接 `fetch` 用。
`cloud` 数组可丢弃（它只是视觉参照点）。

---

## 六、如何修改

| 需求 | 改哪里 | 然后 |
|---|---|---|
| 加/改岗位 | `data/jobs_v7.json` 的 `jobs` 数组 | `python src/build_page.py` |
| 改配色/布局/交互 | `src/template.html` | `python src/build_page.py` |
| 换数据源 | `data/sources/` + `src/build_data.py` 的映射表 | `build_data.py` → `build_page.py` |
| 改百分位口径（如改用 P75） | `src/build_data.py` 中 `n[1]/10` 改为 `n[2]/10` | 同上 |
| 加英文别名 | `src/build_data.py` 的 `ALIAS_MAIN` 表 | 同上 |

**别名与归一化已并入 `build_data.py`**，重算数据不会丢——这点早期踩过坑（重算后 alias 全空）。

---

## 七、放在 public 目录下的注意事项

`public/` 里的所有文件都会被 Next.js **原样公开**，任何人都能直接下载。本包含有：

- `src/*.py`（生成脚本）—— 源码会暴露，但不含任何密钥
- `data/jobs_v7.json`（1.5 MB 数据集）—— 数据本身来自公开薪酬报告，不敏感

如果这不可接受，可把 `src/` 与 `data/` 移到项目内的非公开位置（如 `job-rover-src/`），
只把 `jobs_matrix.html` + `assets/` 留在 `public/job-rover/`。
此时需同步修改 `src/build_page.py` 里的 `DATA` 路径。

## 八、已知问题
1. **`人力资源业务合作伙伴` 与 `...合作伙伴HR`** 归一化后合并，但原始 `name` 保留差异，详情卡可能显示两种写法
2. **下拉展开明细最多显示 6 条**，超出折叠为「另有 N 条」——16 条全展开会撑爆下拉高度
3. **AI 替代风险是门类级离散值**，同一岗位在不同公司不会有差异，不能用于个体判断
4. `assets/article/article_v2.md` 里的图片路径是相对 `assets/`，单独移动需同步修改

### 已修（v7 嵌入时）
- **窄屏三卡不堆叠**：`@media(max-width:900px){.side{...}}` 这条写在 `.side` 基础规则**之前**，
  被基础规则覆盖，导致 390px 下三张卡仍挤成三列。已在样式表末尾补一条同名媒体查询修正
- **iframe 高度不能写死**：图形按容器宽度等比放大，高度随窗口变化；模板已内置
  `postMessage({type:'job-rover:height'})` 上报，宿主侧见 `JobRoverFrame.tsx`

---

## 九、版本

- 数据版本：v7（2020 条，2026-12-05）
- 历史版本已清理（v4/v5/v6 为中间推算版，已被 v7 取代）
- 配套文章：《这张图上，没有月薪三千的人》

---

## 十、双视图：零工 · 自由职业（2026-12-05 起）

顶部有「企业岗位 2020 条 / 零工 · 自由职业 96」切换，两套坐标互斥。

**标签的取舍**：数据实际涵盖三类——零工（按单/按时）、灵活用工（劳务派遣与外包，I 类 7 个）、自由职业与自雇（按项目或分成，E/G/H/K 共 33 个）。按钮只写「零工 · 自由职业」，因为空间有限且这两个词读者最容易自我代入；「灵活用工」是企业视角的术语，在展开图注里说全。完整口径见 `gig_v1.json` 的 `meta.scope`。

- **数据**：`data/gig_v1.json`（96 条，12 类），字段与口径写在该文件的 `meta` 里
- **纵轴**：**到手时薪**（对数刻度，按当前可见数据自动定域），不是用户支付价——两者差 10–25% 的平台抽成
- **横轴**：AI 替代风险度（粗估，非实测）
- **点位编码**：
  - 实心方块 = 有公开来源（折算 / 招募 / 推算）
  - 空心方块 = 暂挂行业均值
  - 贴底短竖线 = 已知风险度、薪酬待补（不画 y 值，避免"右上角空白"被误读成没有高风险零工）
- **当前进度**：96 条中有来源 21、行业均值 29、待补 46

`basis` 与 `as_of` 是必填项。零工价格一年内可以腰斩（骑手单价 2025 年从 6–9 元降到 3–4 元），没有时间戳的时薪半年后就是错的。
