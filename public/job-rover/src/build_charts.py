# -*- coding: utf-8 -*-
"""为「这张图上，没有月薪三千的人」生成配图"""
import json, os, io, sys
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
import numpy as np

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
JOB = os.path.dirname(HERE)
D = json.load(open(os.path.join(JOB, 'data', 'jobs_v7.json'), encoding='utf-8'))
JS = D['jobs']

INK = '#2b2320'; RED = '#ab1942'; GREY = '#8a7f77'; LIGHT = '#e8dfda'
BG = '#fdfbf9'

for f in ['C:/Windows/Fonts/msyh.ttc', 'C:/Windows/Fonts/msyhbd.ttc']:
    if os.path.exists(f):
        fm.fontManager.addfont(f)
plt.rcParams['font.family'] = 'Microsoft YaHei'
plt.rcParams['axes.unicode_minus'] = False


def fig(w, h):
    f, a = plt.subplots(figsize=(w, h), dpi=150)
    f.patch.set_facecolor(BG)
    a.set_facecolor(BG)
    for s in ('top', 'right'):
        a.spines[s].set_visible(False)
    for s in ('left', 'bottom'):
        a.spines[s].set_color(LIGHT)
    a.tick_params(colors=GREY, labelsize=9, length=0)
    return f, a


# ---------- 图1：薪酬分布 ----------
def chart_dist():
    sal = sorted(j['salary'] for j in JS)
    n = len(sal)
    bins = [0, 10, 20, 30, 50, 80, 120, 200, 600]
    labels = ['10万\n以下', '10–20', '20–30', '30–50', '50–80', '80–120', '120–200', '200万\n以上']
    cnt = [sum(1 for x in sal if bins[i] <= x < bins[i + 1]) for i in range(len(bins) - 1)]

    f, a = fig(8.6, 4.6)
    colors = [RED if i < 2 else '#c9a9b3' for i in range(len(cnt))]
    bars = a.bar(range(len(cnt)), cnt, color=colors, width=.68, zorder=3)
    for i, (b, c) in enumerate(zip(bars, cnt)):
        a.text(b.get_x() + b.get_width() / 2, c + 12, f'{c}\n{c/n*100:.1f}%',
               ha='center', va='bottom', fontsize=8.6,
               color=RED if i < 2 else GREY, linespacing=1.35,
               fontweight='bold' if i < 2 else 'normal')
    a.set_xticks(range(len(cnt)))
    a.set_xticklabels(labels, fontsize=9, color=INK)
    a.set_ylim(0, max(cnt) * 1.26)
    a.set_yticks([])
    a.grid(axis='y', color=LIGHT, lw=.8, zorder=0)
    a.set_title('2020 个岗位的年薪分布', fontsize=13.5, color=INK, pad=30, loc='left')
    a.text(0, 1.055, f'20 万以下只有 {sum(cnt[:2])} 个，占 {sum(cnt[:2])/n*100:.1f}%',
           transform=a.transAxes, fontsize=10, color=RED, fontweight='bold')
    f.text(.99, .02, '数据：公开薪酬报告，2020 条｜单位：人民币', ha='right',
           fontsize=7.6, color='#b8ada5')
    f.tight_layout(rect=[0, .03, 1, .95])
    f.savefig(os.path.join(JOB, 'assets', 'v2_c1_dist.png'), facecolor=BG)
    plt.close(f)
    print('v2_c1_dist.png', cnt, n)


# ---------- 图2：四产业中位 ----------
def chart_sector():
    from collections import defaultdict
    g = defaultdict(list)
    for j in JS:
        g[j.get('sector', '')].append(j['salary'])
    order = ['第一产业-农业', '第二产业-工业&制造业', '第三产业-服务业', '第四产业-信息技术产业']
    short = ['第一产业\n农业', '第二产业\n工业制造', '第三产业\n服务业', '第四产业\n信息技术']
    vals = [np.median(g[k]) for k in order]
    nums = [len(g[k]) for k in order]

    f, a = fig(8.6, 4.4)
    bars = a.bar(range(4), vals, color=['#b5651d', '#8a6d3b', '#4a6d8c', '#7a5a7a'],
                 width=.56, zorder=3)
    a.axhline(50, color=RED, lw=1.2, ls=(0, (5, 4)), zorder=4)
    a.text(0, 62, '虚线＝全部 2020 个岗位的中位（50 万）', fontsize=9, color=RED, ha='left')
    for i, (b, v, c) in enumerate(zip(bars, vals, nums)):
        a.text(b.get_x() + b.get_width() / 2, v + 1.4, f'{v:.0f} 万',
               ha='center', fontsize=12, color=INK, fontweight='bold')
        a.text(b.get_x() + b.get_width() / 2, 5.5, f'{c} 条',
               ha='center', fontsize=9, color='#fff')
    a.set_xticks(range(4))
    a.set_xticklabels(short, fontsize=9.4, color=INK, linespacing=1.5)
    a.set_ylim(0, 66)
    a.set_yticks([0, 20, 40, 60])
    a.set_yticklabels(['0', '20', '40', '60 万'], fontsize=8.4)
    a.grid(axis='y', color=LIGHT, lw=.8, zorder=0)
    a.set_title('四个产业的中位年薪，几乎一模一样', fontsize=13.5, color=INK, pad=30, loc='left')
    a.text(0, 1.055, '不是它们平等，是筛子是同一把', transform=a.transAxes,
           fontsize=10, color=GREY)
    f.text(.99, .02, '中位数｜数据：公开薪酬报告', ha='right', fontsize=7.6, color='#b8ada5')
    f.tight_layout(rect=[0, .03, 1, .95])
    f.savefig(os.path.join(JOB, 'assets', 'v2_c2_sector.png'), facecolor=BG)
    plt.close(f)
    print('v2_c2_sector.png', [round(v, 1) for v in vals])


# ---------- 图3：散点（AI × 年薪） ----------
def chart_scatter():
    f, a = fig(7.2, 7.2)
    sal = np.array([j['salary'] for j in JS])
    ai = np.array([j['ai'] for j in JS])
    a.scatter(ai, sal, s=9, c=np.where(sal < 20, RED, '#9aa8b5'),
              alpha=np.where(sal < 20, .85, .45), linewidths=0, zorder=3)
    a.set_yscale('log')
    a.set_ylim(4, 560)
    a.set_xlim(-2, 78)
    a.set_yticks([5, 10, 20, 50, 100, 200, 500])
    a.set_yticklabels(['5', '10', '20', '50', '100', '200', '500 万'], fontsize=8.6)
    a.set_xticks([0, 20, 40, 60])
    a.set_xticklabels(['0', '20%', '40%', '60%'], fontsize=8.8)
    a.grid(color=LIGHT, lw=.7, zorder=0)
    # 20 万以下的分界线
    a.axhline(20, color=RED, lw=1.1, ls=(0, (4, 4)), zorder=4)
    a.text(74, 21.5, '20 万', fontsize=9, color=RED, ha='right')
    a.text(2, 300, '红点：年薪 20 万以下\n共 110 个，5.4%', fontsize=9.6, color=RED,
           va='top', linespacing=1.7)
    a.set_title('2020 个岗位：AI 暴露度 × 年薪', fontsize=13.5, color=INK, pad=14, loc='left')
    a.set_xlabel('AI 暴露度 →', fontsize=9.4, color=GREY, labelpad=8)
    a.set_ylabel('年薪（对数刻度）→', fontsize=9.4, color=GREY, labelpad=8)
    f.text(.99, .015, '数据：公开薪酬报告｜AI 暴露度为推算值', ha='right',
           fontsize=7.4, color='#b8ada5')
    f.tight_layout(rect=[0, .03, 1, .95])
    f.savefig(os.path.join(JOB, 'assets', 'v2_c3_scatter.png'), facecolor=BG)
    plt.close(f)
    print('v2_c3_scatter.png')


if __name__ == '__main__':
    chart_dist()
    chart_sector()
    chart_scatter()
