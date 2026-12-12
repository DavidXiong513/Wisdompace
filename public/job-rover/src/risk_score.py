"""AI 替代风险打分：活动字典与计算函数（唯一真源）

口径（2026-12-08 定稿，经 20 条 A/B 重测，平均偏差 1.75 分）：
  风险 = 线上占比 × SOP 程度 ÷ 100
  线上占比 = 线上活动小时 ÷ 总小时
  SOP 程度 = Σ(线上活动小时 × 该活动 SOP 档) ÷ 线上小时

一致性 ≠ 正确性：字典保证可复现，但 8 个默认档本身仍是判断。
调整这些默认值时，全部岗位分数会同时更新。
"""

# 线上活动与其默认 SOP 档（0 无法规定结果 / 0.25 可辅助 / 0.5 需人审 / 1 可无人干预）
ACTIVITY_SOP = {
    # 撰写按「产出物」拆四档（2026-12-11）。判据不是岗位，是这几小时写出来的东西长什么样：
    #   没有先例、结论要自己给 → 创意；可编译可测试 → 代码；
    #   有固定格式与口径、事实来自内部 → 材料；有原文可依 → 翻译
    "撰写─创意": 0.25,
    "撰写─代码": 0.40,
    "撰写─材料": 0.50,
    "撰写─翻译": 0.75,
    "撰写": 0.25,          # 兜底：未分类时按最保守处理
    "核算": 0.75,
    "录入": 1.00,
    # 审核只拆两端（2026-12-11）。中间的 234 个岗位保持 0.75——审核的对象
    # 跨岗位类型，按岗位名分不清「核对单据」和「审批方案」，宁可不分。
    "审核─核对": 0.90,     # 审单据/数值/记录：对错可被外部验证
    "审核─专业": 0.45,     # 审方案/合同/图纸/诊断：结论要担责，短期不可验证
    "审核": 0.75,
    "检索": 0.50,
    "分析": 0.25,
    "演示": 0.50,
    "系统操作": 1.00,
}

# 线下活动：会议 / 沟通协调 / 谈判 / 现场 / 操作 / 带教管理 / 判断决策
OFFLINE = ("会议", "沟通协调", "谈判", "现场", "操作", "带教管理", "判断决策")

# 例外：默认档不适用时显式标注，必须能追溯到 JD 备注
OVERRIDE = {
    "审核(创意)": 0.25,   # 审美判断，无清单可循
    "审核(内容)": 0.50,   # 有平台规则，但需把握尺度
}


def _base(act):
    return act.split("(")[0]


def risk_score(activities):
    """activities: [(活动名, 小时), ...] → (风险分, 线上%, SOP%)"""
    total = sum(h for _, h in activities)
    if total <= 0:
        return 0, 0, 0
    scr = sum(h for a, h in activities if _base(a) in ACTIVITY_SOP)
    if scr <= 0:
        return 0, 0, 0
    rule = sum(
        h * OVERRIDE.get(a, ACTIVITY_SOP[_base(a)])
        for a, h in activities
        if _base(a) in ACTIVITY_SOP
    )
    on_pct = scr / total
    sop_pct = rule / scr
    return round(on_pct * sop_pct * 100), round(on_pct * 100), round(sop_pct * 100)


def validate(activities):
    """检查活动名是否都在字典内，防止拼错导致静默归零。"""
    known = set(ACTIVITY_SOP) | set(OFFLINE) | set(OVERRIDE)
    bad = [a for a, _ in activities if a not in known]
    if bad:
        raise ValueError(f"不在活动字典内的活动：{bad}")
    return True


# ──「撰写」四分类：判据不是岗位，是这几小时写出来的东西长什么样 ──
import re as _re

_R_TRANS = _re.compile(r"翻译|本地化|译审")
_R_PD = _re.compile(r"产品总监")
_R_PM = _re.compile(r"产品经理")
_R_RM = _re.compile(r"客户经理|客户关系")
_R_IT_CODE = _re.compile(r"研发|开发")
_R_IT_DOC = _re.compile(r"安全")
_R_IT_PRE = _re.compile(r"售前|解决方案")
_R_IT_OPS = _re.compile(r"服务台|桌面|售后|服务交付")
_R_CODE = _re.compile(
    r"软件|算法|编程|嵌入式|IC设计|FPGA|SOC|Java|python|前端|后端|架构师|程序|"
    r"数据工程|AI工程师|深度学习|计算机视觉|区块链|移动端|统计编程"
)
_R_DOC = _re.compile(
    r"财务|会计|税务|审计|法务|合规|注册|法规|质量|专利|董秘|董事会秘书|政工|行政|"
    r"人事|人力|EHS|环境健康安全|安全经理|安全总监|采购|报关|关务|单证|档案|病案|"
    r"医保|书记员|精算|风控|内审|出纳|核算|评估|监察|检测|测试|统计|造价|招标|验证"
)


def classify_write(norm, cat=""):
    """返回 创意 / 代码 / 材料 / 翻译 四者之一。"""
    if _R_TRANS.search(norm):
        return "翻译"
    # 产品总监定方向（无先例）→ 创意；产品经理写 PRD（有模板）→ 材料。
    # 2026-12-11 A/B 分歧裁决：总监按创意，经理按材料。
    if _R_PD.search(norm):
        return "创意"
    if _R_PM.search(norm):
        return "材料"
    # 客户经理家族：书面产出是结案报告 / 授信材料 / 协议，有模板且事实来自项目 → 材料。
    # 只改 客户经理 会造成 高级客户经理 与它差 5 分，故整族同判。
    if _R_RM.search(norm):
        return "材料"
    if cat == "IT":
        if _R_IT_CODE.search(norm):
            return "代码"
        if _R_IT_DOC.search(norm):
            return "材料"
        if _R_IT_PRE.search(norm):
            return "创意"
        if _R_IT_OPS.search(norm):
            return "材料"
        return "代码"
    if _R_CODE.search(norm):
        return "代码"
    if _R_DOC.search(norm):
        return "材料"
    return "创意"


def split_write(activities, norm, cat=""):
    """把活动清单里的「撰写」替换成「撰写─子类」。时长不动。"""
    cls = classify_write(norm, cat)
    return [("撰写─" + cls, h) if a == "撰写" else (a, h) for a, h in activities], cls


# ──「审核」只拆两端：判据是「审完能不能被外部验证」 ──
# 中间层（234 个岗位）刻意不拆：审核的对象跨岗位类型，同一个人可能既核对单据
# 又审批方案，按岗位名分不出来。分不清就不假装分清，留在 0.75。
AUDIT_CHECK = {
    "出纳", "财务文员", "会计经理", "财务经理", "财务共享中心负责人", "财务共享服务中心负责人",
    "税务经理", "质检员", "质检经理", "检验科主任", "医学检验中心主任", "检测工程师",
    "测试", "测试工程师", "自动化测试", "ADAS测试经理", "质量保证与软件",
    "病案主任", "医保主任", "薪酬福利总监", "薪资福利经理", "进出口经理", "进口/出口经理",
    "IT服务台和桌面", "服务交付经理", "质量稽查/控制经理",
}
AUDIT_JUDGE = {
    "法务岗", "法务经理", "法务总监", "合规经理", "合规总监", "风控经理", "风险管理岗",
    "审计经理", "内审副总裁助理", "授信审批岗", "授信审批主管", "授信审批总经理",
    "法官", "检察官", "法官助理", "检察官助理", "执行法官",
    "医学影像岗", "影像科主任", "病理科主任", "诊断医学经理", "诊断医学总监",
    "投行质控（债）", "保荐代表人", "投行项目负责人",
}


def top_tasks(activities, n=2):
    """最易被接走的任务：线上活动里 时长×SOP 最高的 n 项。
    用来回答「为什么是这个分」——比分数本身好懂。"""
    rows = [(a, h * ACTIVITY_SOP[a]) for a, h in activities if a in ACTIVITY_SOP and ACTIVITY_SOP[a] >= 0.4]
    if not rows:
        rows = [(a, h * ACTIVITY_SOP[a]) for a, h in activities if a in ACTIVITY_SOP]
    rows.sort(key=lambda x: -x[1])

    def _fmt(a):
        if "\u2500" in a:
            b, s = a.split("\u2500", 1)
            return b + "\uff08" + s + "\uff09"
        return a

    return "\u3001".join(_fmt(a) for a, _ in rows[:n])


def split_audit(activities, norm):
    """只给「审的是什么」一望即知的岗位换档，其余保持原样。"""
    k = "核对" if norm in AUDIT_CHECK else ("专业" if norm in AUDIT_JUDGE else None)
    if not k:
        return activities, None
    return [("审核─" + k, h) if a == "审核" else (a, h) for a, h in activities], k

