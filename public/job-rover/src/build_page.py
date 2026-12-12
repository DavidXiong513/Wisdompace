# -*- coding: utf-8 -*-
"""把 jobs_v7.json 注入模板，生成最终的 jobs_matrix.html

之前这一步是手敲 Python 命令做的，每次改数据都要重敲一遍，容易漏字段。
固化成脚本：以后只要
    python src/build_data.py     # 重算数据
    python src/build_page.py     # 重新生成页面
两步就能完整复现。

字段顺序必须和模板里 `const F=data.rows.map(...)` 的索引一一对应，改任何一边都要同步另一边。
"""
import json, os, sys, io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))   # …/jobs/src
JOB = os.path.dirname(HERE)                          # …/jobs
TPL = os.path.join(HERE, 'template.html')
DATA = os.path.join(JOB, 'data', 'jobs_v8.json')
OUT = os.path.join(JOB, 'jobs_matrix.html')

# 与模板 F 映射严格对应：
# 0 n  1 sal 2 ai 3 busy 4 hourly 5 g 6 cat 7 tier
# 8 city 9 ind 10 lo 11 hi 12 src 13 ctier 14 ind2 15 sec 16 al 17 nm
COLS = ['name', 'salary', 'ai', 'busy', 'hourly', 'g', 'cat', 'tier',
        'city', 'ind', 'sal_lo', 'sal_hi', 'src', 'ctier', 'industry', 'sector',
        'alias', 'norm', 'top']

DEFAULTS = {'ind': '', 'ctier': '', 'industry': '', 'sector': '', 'alias': '', 'norm': '', 'top': ''}


def main():
    d = json.load(open(DATA, encoding='utf-8'))
    rows = []
    for j in d['jobs']:
        r = []
        for c in COLS:
            v = j.get(c, DEFAULTS.get(c, ''))
            if c == 'norm' and not v:
                v = j['name']
            r.append(v)
        rows.append(r)

    payload = json.dumps({
        'rows': rows, 'cloud': d['cloud'],
        'median_hourly': d['meta']['median_hourly'],
        'median_salary': d['meta']['median_salary'],
        'meta': d['meta'],
    }, ensure_ascii=False, separators=(',', ':'))

    # 零工视图数据（可选）：与主数据一起内联，缺文件时前端自动降级
    gig_path = os.path.join(JOB, 'data', 'gig_v1.json')
    if os.path.exists(gig_path):
        gig = json.load(open(gig_path, encoding='utf-8'))
        gig_json = json.dumps(gig, ensure_ascii=False, separators=(',', ':'))
    else:
        gig_json = 'null'

    pub_path = os.path.join(JOB, 'data', 'acts_public_v1.json')
    if os.path.exists(pub_path):
        pub = json.load(open(pub_path, encoding='utf-8'))
        pub_json = json.dumps(pub, ensure_ascii=False, separators=(',', ':'))
    else:
        pub_json = 'null'

    tpl = open(TPL, encoding='utf-8').read()
    if '/*__DATA__*/' not in tpl:
        raise SystemExit('模板里找不到 /*__DATA__*/ 占位符')
    if '/*__GIG__*/' not in tpl:
        raise SystemExit('模板里找不到 /*__GIG__*/ 占位符')
    html = tpl.replace('/*__DATA__*/', 'const data=' + payload + ';')
    html = html.replace('/*__GIG__*/', 'data.gig=' + gig_json + ';')
    if '/*__PUB__*/' not in tpl:
        raise SystemExit('模板里找不到 /*__PUB__*/ 占位符')
    html = html.replace('/*__PUB__*/', 'data.pub=' + pub_json + ';')
    open(OUT, 'w', encoding='utf-8').write(html)

    print(f'岗位 {len(rows)} 条｜字段 {len(COLS)} 列｜payload {len(payload.encode("utf-8"))/1024:.1f} KB')
    if gig_json != 'null':
        print(f"零工 {len(gig.get('gigs', []))} 条（有来源 {gig['meta'].get('sourced', 0)} / 行业均值 {gig['meta'].get('anchored', 0)} / 待补 {gig['meta'].get('pending', 0)}）")
    if pub_json != 'null':
        print(f"体制内 {len(pub.get('jobs', []))} 条试点，未合并进主数据集")
    print(f'输出 {OUT}（{len(html.encode("utf-8"))/1024:.0f} KB，自包含单文件）')


if __name__ == '__main__':
    main()

