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
    "撰写": 0.25,
    "核算": 0.75,
    "录入": 1.00,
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
