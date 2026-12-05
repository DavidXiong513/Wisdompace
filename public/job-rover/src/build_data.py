# -*- coding: utf-8 -*-
"""方案 B：科锐（中高端）× Randstad（含基层）分层合并

为什么合并
----------
科锐/各行业指南同源，952 条，只收经理级以上，中位 65 万 —— 单用会整体脱离实际。
Randstad 346 条含质检员/客服/店员等基层，中位 36 万 —— 补的正是科锐缺的那一段。

合并规则
--------
1. 科锐：取「一线 P50」作为年薪，P25/P75 作为带宽；「二线」存在 extra 里不进图
2. Randstad：保留原有月薪×12 的中位与低/高
3. **同名岗位以科锐为准**（分位更全、样本更大），Randstad 独有的基层岗全保留
4. 剔除海外页（印度/越南/印尼…）与地区分册（大连/天津/长春…）
5. AI 暴露度与工作强度：按门类基准 × 层级系数 × 岗位名语义，均标为推算
"""
import json, os, re, statistics as st

HERE = os.path.dirname(os.path.abspath(__file__))   # …/jobs/src
JOB = os.path.dirname(HERE)                          # …/jobs
SRC = os.path.join(JOB, "data", "sources")
CO = json.load(open(os.path.join(SRC, "co_clean.json"), encoding="utf-8"))
RS = json.load(open(os.path.join(SRC, "jobs_rs.json"), encoding="utf-8"))["jobs"]

# 科锐分类 -> 15 个门类
CAT2T = {
    "医药": "医疗护理", "医疗服务": "医疗护理", "医疗器械": "医疗护理",
    "个体化医疗": "医疗护理", "医疗互联网": "医疗护理", "器械设备": "医疗护理",
    "整车及配件": "生产制造", "新能源三电": "生产制造", "自动化": "生产制造",
    "化工行业": "生产制造", "能源行业": "生产制造", "作物科学": "生产制造",
    "动物科学": "生产制造", "消费品行业": "生产制造", "电子产品品牌商": "生产制造",
    "芯片及电子元器件厂商": "生产制造", "产品开发设计与产品生产制造": "生产制造",
    "智能驾驶": "生产制造",
    "物流/供应链": "采购物流", "物流行业": "采购物流", "跨境电商": "采购物流",
    "地产": "房地产建筑", "基础建设": "房地产建筑",
    "教育/培训": "教育培训", "教育": "教育培训",
    "财务": "财务", "人力资源": "人力资源", "广告传媒": "广告传媒",
    "风控": "金融", "投资": "金融", "银行（本土）": "金融", "银行（外资）": "金融",
    "汽车金融及租赁": "金融", "融资租赁": "金融", "证券基金": "金融",
    "IT": "IT", "工业互联网": "IT", "互联网": "IT", "数字化转型": "IT",
    "新零售": "销售",
}
TIER_CITY = {
    "超一线": {"北京", "上海", "广州", "深圳"},
    "准一线": {"成都", "杭州", "重庆", "武汉", "西安", "苏州", "南京", "天津",
             "长沙", "郑州", "东莞", "青岛", "宁波", "合肥", "佛山"},
    "新一线": {"昆明", "福州", "厦门", "济南", "大连", "沈阳", "哈尔滨", "长春",
             "温州", "石家庄", "泉州", "南宁", "贵阳", "太原", "无锡", "珠海",
             "中山", "惠州", "南昌", "兰州", "海口", "呼和浩特", "乌鲁木齐"},
}
def city_tier(city, fallback="新一线"):
    for t, s_ in TIER_CITY.items():
        if city in s_:
            return t
    if city in ("一线", ""):
        return "超一线"
    if city == "二线":
        return fallback
    return "二线及以下"

# 科锐分类 -> (产业, 行业大类)  —— 依照 MD《产业&行业 VS 职业分类大全》
IND_MAP = {
    # 第二产业
    "整车及配件": ("第二产业-工业&制造业", "制造行业"),
    "智能驾驶": ("第二产业-工业&制造业", "制造行业"),
    "新能源三电": ("第二产业-工业&制造业", "制造行业"),
    "产品开发设计与产品生产制造": ("第二产业-工业&制造业", "制造行业"),
    "自动化": ("第二产业-工业&制造业", "制造行业"),
    "化工行业": ("第二产业-工业&制造业", "能源·化工·环保"),
    "能源行业": ("第二产业-工业&制造业", "能源·化工·环保"),
    "电子产品品牌商": ("第二产业-工业&制造业", "电子·通信·硬件"),
    "芯片及电子元器件厂商": ("第二产业-工业&制造业", "电子·通信·硬件"),
    "地产": ("第二产业-工业&制造业", "房地产行业"),
    "基础建设": ("第二产业-工业&制造业", "房地产行业"),
    # 第三产业
    "医药": ("第三产业-服务业", "医疗行业"),
    "医疗服务": ("第三产业-服务业", "医疗行业"),
    "个体化医疗": ("第三产业-服务业", "医疗行业"),
    "医疗器械": ("第三产业-服务业", "医疗行业"),
    "器械设备": ("第三产业-服务业", "医疗行业"),
    "医疗互联网": ("第三产业-服务业", "医疗行业"),
    "金融": ("第三产业-服务业", "金融行业"),
    "财务": ("第三产业-服务业", "金融行业"),
    "风控": ("第三产业-服务业", "金融行业"),
    "投资": ("第三产业-服务业", "金融行业"),
    "银行（本土）": ("第三产业-服务业", "金融行业"),
    "银行（外资）": ("第三产业-服务业", "金融行业"),
    "汽车金融及租赁": ("第三产业-服务业", "金融行业"),
    "融资租赁": ("第三产业-服务业", "金融行业"),
    "证券基金": ("第三产业-服务业", "金融行业"),
    "消费品行业": ("第三产业-服务业", "快消&消费品"),
    "新零售": ("第三产业-服务业", "快消&消费品"),
    "教育/培训": ("第三产业-服务业", "广告·传媒·教育·文化"),
    "教育": ("第三产业-服务业", "广告·传媒·教育·文化"),
    "广告传媒": ("第三产业-服务业", "广告·传媒·教育·文化"),
    "人力资源": ("第三产业-服务业", "服务·外包·中介"),
    "物流/供应链": ("第三产业-服务业", "交通·贸易·物流"),
    "物流行业": ("第三产业-服务业", "交通·贸易·物流"),
    "跨境电商": ("第三产业-服务业", "交通·贸易·物流"),
    "作物科学": ("第一产业-农业", "政府&农林渔牧"),
    "动物科学": ("第一产业-农业", "政府&农林渔牧"),
    # 第四产业
    "IT": ("第四产业-信息技术产业", "IT&互联网行业"),
    "互联网": ("第四产业-信息技术产业", "IT&互联网行业"),
    "工业互联网": ("第四产业-信息技术产业", "IT&互联网行业"),
    "数字化转型": ("第四产业-信息技术产业", "IT&互联网行业"),
}
# Randstad 的行业字段
IND_MAP_RS = {
    "智能制造及研发": ("第二产业-工业&制造业", "制造行业"),
    "医疗健康": ("第三产业-服务业", "医疗行业"),
    "金融服务": ("第三产业-服务业", "金融行业"),
    "文娱消费": ("第三产业-服务业", "广告·传媒·教育·文化"),
    "ICT互联网": ("第四产业-信息技术产业", "IT&互联网行业"),
}

T2G = {"IT": "技术", "生产制造": "工程制造", "房地产建筑": "工程制造",
       "金融": "金融", "财务": "金融", "医疗护理": "医疗教育", "教育培训": "医疗教育",
       "广告传媒": "创意", "人力资源": "职能", "采购物流": "商务", "销售": "商务"}
# 门类 -> (AI 基准, 强度基准)，来自图2 的 58 个锚点
BASE = {
    "生产制造": (30, 64), "医疗护理": (2, 72), "金融": (57, 86), "广告传媒": (17, 73),
    "IT": (49, 78), "销售": (48, 84), "财务": (32, 82), "人力资源": (48, 70),
    "法务": (22, 80), "市场": (38, 82), "客户服务": (68, 82),
    "采购物流": (25, 78), "行政": (54, 56), "高级管理": (2, 88), "教育培训": (32, 62),
}
TIER = [("top", re.compile(r"首席|CEO|CFO|CTO|COO|CIO|CMO|CDO|总裁|副总裁|合伙人|总经理|总监|VP|总编|总工|院长|厂长|行长|董秘|董事会秘书")),
        ("mgr", re.compile(r"经理|主管|负责人|组长|督导|主任|部长")),
        ("jr",  re.compile(r"助理|专员|文员|实习生|培训生|技术员|质检员|店员|客服|操作工|技工|员$"))]
K = {"jr": 0.62, "mid": 1.0, "mgr": 1.62, "top": 2.45}
AI_SEM = [(re.compile(r"研究|研发|算法|架构|设计|规划|策略|分析|发现|科学"), 0.70),
          (re.compile(r"录入|打字|录单|单证|文档|资料"), 1.25),
          (re.compile(r"客服|话务|电话|在线|呼叫|店员|收银"), 1.18),
          (re.compile(r"操作工|普工|装配|包装|分拣|检验"), 0.55)]
BUSY_SEM = [(re.compile(r"现场|驻场|施工|检修|值班|外勤|巡检|倒班|产线"), 8),
            (re.compile(r"文员|内勤|档案|前台|助理"), -8)]


def tier(n):
    if re.search(r"助理|专员|文员", n):
        return "jr"
    for t, p in TIER:
        if p.search(n):
            return t
    return "mid"


def enrich(name, cat, salary, lo, hi, city, src, cur_ind=None):
    t = tier(name)
    b = BASE.get(cat, (30, 75))
    ai = b[0] * (0.85 if t in ("mgr", "top") else 1.0)
    for p, m in AI_SEM:
        if p.search(name):
            ai *= m
            break
    busy = b[1] + (8 if t in ("mgr", "top") else 0)
    for p, d in BUSY_SEM:
        if p.search(name):
            busy += d
            break
    ind = IND_MAP.get(cur_ind, ("", "")) if cur_ind else ("", "")
    return {"name": name, "cat": cat, "g": T2G.get(cat, "生活服务"), "tier": t,
            "industry": ind[1], "sector": ind[0],
            "city": city, "salary": round(salary, 1),
            "sal_lo": round(lo, 1), "sal_hi": round(hi, 1),
            "ai": round(max(0, min(100, ai))), "busy": round(max(0, min(100, busy))),
            "src": src,
            "hourly": round(salary * 10000 / (1800 + 12 * max(0, min(100, busy))), 1)}


def main():
    rows, seen = [], {}

    # ---- 科锐 ----
    co_n = 0
    for o in CO:
        cat = CAT2T.get(o["cat"])
        if not cat:
            continue
        n = o["nums"][:6]
        if not n[1]:
            continue
        namekey = re.sub(r"\s|/", "", o["name"])
        # 一线
        r1 = enrich(o["name"], cat, n[1] / 10, n[0] / 10, n[2] / 10,
                    "一线", "co", o["cat"])
        r1["ctier"] = "超一线"
        k1 = (namekey, o["cat"], "一线")
        if k1 not in seen:
            seen[k1] = r1; rows.append(r1); co_n += 1
        # 二线（科锐定义为「省会及热点城市」→ 归入新一线）
        if n[4]:
            r2 = enrich(o["name"], cat, n[4] / 10, n[3] / 10, n[5] / 10,
                        "二线", "co", o["cat"])
            # 科锐对二线的定义是「省会及热点城市，例如天津、苏州、杭州、重庆、成都」
            # —— 这批正是准一线，不能算新一线
            r2["ctier"] = "准一线"
            k2 = (namekey, o["cat"], "二线")
            if k2 not in seen:
                seen[k2] = r2; rows.append(r2); co_n += 1

    # ---- Randstad（同名让位给科锐）----
    rs_n = 0
    for j in RS:
        # 科锐已有同名岗位时，只有当 Randstad 明显更低（基层岗）才保留，
        # 否则会被科锐的中高端值覆盖掉整个基层样本
        # Randstad 全保留：同名同岗位在不同公司/城市本来就有价位差，
        # 一刀切会让整个基层样本消失（质检员、客服、店员都在这一层）
        key = ("rs", re.sub(r"\s|/", "", j["name"]), j["salary"])
        cat = {"生产/制造领域专业职能": "生产制造", "IT/互联网/通信领域专业职能": "IT",
               "金融领域专业职能": "金融", "财务/审计/税务": "财务", "医疗护理专业职能": "医疗护理",
               "广告/传媒/设计领域专业职能": "广告传媒", "教育/咨询/翻译领域专业职能": "教育培训",
               "市场": "市场", "销售": "销售", "客户服务/售后支持": "客户服务",
               "采购/贸易/交通/物流领域专业职能": "采购物流", "人力资源": "人力资源",
               "行政/后勤/文秘": "行政", "法务": "法务", "高级管理": "高级管理",
               "公务员/公益事业/科研领域专业职能": "教育培训",
               "销售行政&商务管理": "销售"}.get(j["cat"], "生产制造")
        r = enrich(j["name"], cat, j["salary"], j["sal_lo"], j["sal_hi"],
                   j["city"], "rs", None)
        _i2 = IND_MAP_RS.get(j["ind"], ("", ""))
        r["industry"], r["sector"] = _i2[1], _i2[0]
        r["ctier"] = city_tier(j["city"]) if j["city"] else "超一线"
        seen[key] = r
        rows.append(r)
        rs_n += 1

    # ---------- 英文别名 + 岗位名归一化 ----------
    # 这两步以前是在数据生成之后单独跑的，一旦重算就丢。现在固化进这里。
    import re as _re
    ALIAS_MAIN = [
        (r"^首席执行官|^总裁|^董事长", "CEO GM"), (r"首席财务官", "CFO"),
        (r"首席运营官", "COO"), (r"首席技术官", "CTO"), (r"首席信息官", "CIO"),
        (r"首席市场官", "CMO"), (r"首席数字官|首席数据官", "CDO"),
        (r"首席风险官", "CRO"), (r"首席人力资源官|人力资源副总裁", "CHO HRVP"),
        (r"首席科学家", "Chief Scientist"), (r"^副总裁|副总经理", "VP"),
        (r"^总经理", "GM"), (r"分公司|代表处", "Branch Head"),
        (r"董事会秘书|董秘", "Board Secretary"),
        (r"人力资源总监", "HRD"), (r"人力资源经理", "HRM"),
        (r"人力资源伙伴|人力资源业务合作伙伴|HR ?BP", "HRBP"),
        (r"人力资源信息系统", "HRIS"),
        (r"招聘总监", "TA Director TA"), (r"招聘经理", "TA Manager TA"),
        (r"招聘专员", "TA Recruiter TA"),
        (r"薪酬福利总监|薪资福利总监", "C&B Director"),
        (r"薪酬福利经理|薪资福利经理", "C&B Manager C&B"),
        (r"薪酬福利专员|薪资福利专员|薪酬专员|薪资专员", "C&B Specialist"),
        (r"组织发展总监", "OD Director OD"), (r"组织发展经理|组织发展\\(OD\\)", "OD Manager OD"),
        (r"培训总监", "L&D Director TD"), (r"培训经理", "L&D Manager"),
        (r"培训专员|培训助理", "L&D"), (r"员工关系|企业文化", "ER"),
        (r"软件工程师|开发工程师|后端|前端|全栈", "SE SDE RD"), (r"架构师", "Architect"),
        (r"算法", "Algorithm MLE"), (r"数据科学|数据挖掘|数据分析", "DS DA"),
        (r"产品经理", "PM"), (r"项目经理|项目管理", "PM PJM"),
        (r"测试", "QA"), (r"运维|SRE", "DevOps SRE"),
        (r"网络信息安全|安全工程师|信息安全", "Security"),
        (r"UI|UE|交互设计|视觉设计", "UI UX"), (r"财务总监", "FD"), (r"财务经理", "FM"),
        (r"法务总监|总法律顾问", "GC Legal Head"), (r"法务经理", "Legal Manager"),
        (r"法务专员|法务助理", "Legal Counsel"), (r"合规总监", "Compliance Director"),
        (r"供应链|采购", "SCM"), (r"采购总监", "CPO"),
        (r"质量总监|质量管理|质量经理|质量", "QA QC"),
        (r"销售总监", "Sales Director"), (r"市场总监", "Marketing Director"),
        (r"品牌经理", "BM"), (r"医学总监", "Medical Director MD"),
        (r"医学联络官", "MSL"), (r"临床", "Clinical"), (r"注册", "RA"),
        (r"研发总监", "R&D Director"), (r"生产经理|厂长", "Plant Manager"),
        (r"设备|工程经理", "Engineering Manager"), (r"机械工程师", "ME"),
        (r"电气工程师", "EE"), (r"工艺", "Process"),
        (r"护士", "RN"), (r"药师|药剂", "Pharmacist"), (r"客服", "CS"),
        (r"行政总监", "Admin Director"), (r"行政经理", "Admin Manager"),
        (r"审计", "Audit"), (r"税务", "Tax"), (r"出纳", "Cashier"),
        (r"电商", "E-commerce"), (r"新媒体|内容运营", "Content"),
        (r"用户运营|社群运营", "User Ops"), (r"公关总监|公关经理", "PR"),
        (r"品牌总监", "Brand Director"), (r"物流|仓储", "Logistics"),
    ]
    names = {r["name"] for r in rows}
    for r in rows:
        hit = []
        for pat, a in ALIAS_MAIN:
            if _re.search(pat, r["name"]):
                hit = a.split()
                break
        r["alias"] = " ".join(dict.fromkeys(hit))
        m = _re.match(r"^(.*?)[\s\-]?([A-Za-z][A-Za-z\s/&\-]*)$", r["name"])
        r["norm"] = (m.group(1).strip()
                     if (m and m.group(1).strip() and m.group(1).strip() in names)
                     else r["name"])

    hs = sorted(x["hourly"] for x in rows)
    med = round(hs[len(hs) // 2], 1)
    for x in rows:
        x["value"] = round(x["hourly"] / med, 2)
        x["ai_level"] = "高" if x["ai"] >= 55 else ("中" if x["ai"] >= 30 else "低")
        hs_ = x["salary"] >= 24
        ha = x["ai"] >= 55
        x["quad"] = ("高薪且稳" if hs_ and not ha else "高薪高危" if hs_ and ha
                     else "低薪高危" if ha else "暂时稳")
    b = sorted(x["busy"] for x in rows)
    sal = sorted(x["salary"] for x in rows)

    dots_p = os.path.join(SRC, "dots.json")
    cloud = json.load(open(dots_p)) if os.path.exists(dots_p) else []
    XL, XR, YT, YB = 270, 1065, 90, 1120
    cloud = [{"busy": round((1 - (x - XL) / (XR - XL)) * 100),
              "sal_pct": round((YB - y) / (YB - YT), 3)} for x, y, a in cloud]

    out = {"meta": {
        "total": len(rows), "co": co_n, "rs": rs_n,
        "median_salary": round(st.median(sal), 1),
        "median_hourly": med,
        "p10": sal[len(sal) // 10], "p90": sal[len(sal) * 9 // 10],
        "salary_range": [sal[0], sal[-1]],
        "busy_range": [b[0], b[-1]],
        "cities": sorted({x["city"] for x in rows if x["city"]}),
        "note": "薪酬：科锐国际/各行业指南（一线 P50）+ Randstad（月薪×12），均为报告实测；"
                "AI 暴露度与工作强度为按门类基准×层级的推算值",
    }, "jobs": rows, "cloud": cloud}
    json.dump(out, open(os.path.join(JOB, "data", "jobs_v7.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=0)

    print(f"合计 {len(rows)}（科锐 {co_n} + Randstad {rs_n}）")
    print(f"年薪 中位 {out['meta']['median_salary']} 万，P10 {out['meta']['p10']}，P90 {out['meta']['p90']}，"
          f"范围 {sal[0]}~{sal[-1]}")
    print(f"中位时薪 {med} 元 | busy {b[0]}~{b[-1]}")
    from collections import Counter
    print("\n门类:", dict(Counter(x["cat"] for x in rows).most_common()))
    print("\n分层抽样:")
    for lo, hi in [(0, 10), (10, 20), (20, 35), (35, 60), (60, 100), (100, 600)]:
        v = [x for x in rows if lo <= x["salary"] < hi]
        if v:
            print(f"  {lo:>3}-{hi:<4}万 {len(v):>4} 条  例: "
                  + ", ".join(f"{x['name'][:10]}({x['salary']:.0f})" for x in v[:3]))


if __name__ == "__main__":
    main()
