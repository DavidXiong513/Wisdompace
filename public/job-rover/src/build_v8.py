"""把 acts_v1 的新分写回岗位数据，生成 jobs_v8.json。

只替换 ai 字段，并附带 online_pct / sop_pct 供详情展示；其余字段原样保留。
生成后由 build_page.py 注入模板（DATA 指向 jobs_v8.json）。
"""
import json
import os

JOB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(JOB, "data")

acts = json.load(open(os.path.join(DATA, "acts_v1.json"), encoding="utf-8"))
d = json.load(open(os.path.join(DATA, "jobs_v7.json"), encoding="utf-8"))

m = {(a["cat"], a["norm"]): a for a in acts["jobs"]}
hit = miss = 0
for j in d["jobs"]:
    a = m.get((j["cat"], j["norm"]))
    if not a:
        miss += 1
        continue
    j["ai_old"] = j["ai"]
    j["ai"] = a["ai_new"]
    j["online_pct"] = a["online_pct"]
    j["sop_pct"] = a["sop_pct"]
    j["top"] = a.get("top", "")
    hit += 1

vals = sorted(j["ai"] for j in d["jobs"])
d["meta"]["version"] = "v8"
d["meta"]["ai_basis"] = "活动字典：风险 = 线上占比 × SOP 程度 ÷ 100"
d["meta"]["ai_median"] = vals[len(vals) // 2]
d["meta"]["ai_range"] = [vals[0], vals[-1]]
d["meta"]["note"] = (
    "薪酬：科锐国际/各行业指南（一线 P50）+ Randstad（月薪×12），均为报告实测；"
    "AI 替代风险按 15 个标准活动的线上占比与数字 SOP 程度推算（849 个岗位名逐一编码），"
    "工作强度仍为门类推算值"
)
d["meta"]["scored"] = hit

out = os.path.join(DATA, "jobs_v8.json")
json.dump(d, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"写入 {out}｜替换 {hit} 条，未匹配 {miss} 条")
print(f"新分中位 {vals[len(vals)//2]}｜范围 {vals[0]}–{vals[-1]}")

