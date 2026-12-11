"""把「撰写」按产出物拆四档，批量重打标签（时长一律不动）

判据见 docs/撰写档拆分方案.md：不看岗位，看这几小时写出来的东西长什么样。
850 条的活动清单原样保留，只把 ("撰写", h) 改成 ("撰写─子类", h)。
"""
import json
import os
import re

JOB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(JOB, "data")

IT_CODE = re.compile(r"研发|开发")
IT_DOC = re.compile(r"安全")
IT_PRE = re.compile(r"售前|解决方案")
IT_OPS = re.compile(r"服务台|桌面|售后|服务交付")
CODE = re.compile(
    r"软件|算法|编程|嵌入式|IC设计|FPGA|SOC|Java|python|前端|后端|架构师|程序|"
    r"数据工程|AI工程师|深度学习|计算机视觉|区块链|移动端|统计编程"
)
DOC = re.compile(
    r"财务|会计|税务|审计|法务|合规|注册|法规|质量|专利|董秘|董事会秘书|政工|行政|"
    r"人事|人力|EHS|环境健康安全|安全经理|安全总监|采购|报关|关务|单证|档案|病案|"
    r"医保|书记员|精算|风控|内审|出纳|核算|评估|监察|检测|测试|统计|造价|招标|验证"
)


def classify(norm, cat):
    if re.search(r"翻译|本地化|译审", norm):
        return "翻译"
    if re.search(r"产品经理|产品总监", norm):
        return "材料"
    if cat == "IT":
        if IT_CODE.search(norm):
            return "代码"
        if IT_DOC.search(norm):
            return "材料"
        if IT_PRE.search(norm):
            return "创意"
        if IT_OPS.search(norm):
            return "材料"
        return "代码"
    if CODE.search(norm):
        return "代码"
    if DOC.search(norm):
        return "材料"
    return "创意"


def migrate(path):
    d = json.load(open(path, encoding="utf-8"))
    stats = {}
    for j in d["jobs"]:
        cat = j.get("cat", "")
        if "acts" not in j:
            continue
        cls = classify(j["norm"], cat)
        hit = False
        for a in j["acts"]:
            if a[0] == "撰写":
                a[0] = "撰写─" + cls
                hit = True
        if hit:
            j["write_class"] = cls
            stats[cls] = stats.get(cls, 0) + 1
    json.dump(d, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    return stats


if __name__ == "__main__":
    for fn in ("acts_v1.json", "acts_public_v1.json"):
        p = os.path.join(DATA, fn)
        s = migrate(p)
        print(f"{fn}: " + "、".join(f"{k} {v}" for k, v in sorted(s.items(), key=lambda x: -x[1])))
