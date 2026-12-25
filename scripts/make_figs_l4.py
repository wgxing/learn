# -*- coding: utf-8 -*-
"""重新生成第 4 课图 4-1、图 4-2：保留正确曲线/柱数据，修正文字标注的左右笔误。

矩阵设定：左数（我）同向赢、异向输；右数（对方）异向赢、同向输。
对方选「猜左」期望收益 = p*(-1) + (1-p)*(+1) = 1 - 2p
对方选「猜右」期望收益 = p*(+1) + (1-p)*(-1) = 2p - 1
"""
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager
import numpy as np

for fp in [r"C:\Windows\Fonts\msyh.ttc", r"C:\Windows\Fonts\simhei.ttf"]:
    if Path(fp).exists():
        font_manager.fontManager.addfont(fp)
matplotlib.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei", "DejaVu Sans"]
matplotlib.rcParams["axes.unicode_minus"] = False

BLUE = "#0b64c8"
ORANGE = "#c2521c"
GREEN = "#1a7f37"
RED = "#b91c1c"
OUT = Path(__file__).resolve().parents[1] / "assets" / "figs"

p = np.linspace(0, 1, 200)
fig, ax = plt.subplots(figsize=(8.2, 5.6))
ax.axvspan(0, 0.5, color="#fde8e8", alpha=0.65, zorder=0)
ax.axvspan(0.5, 1.0, color="#e8f2fe", alpha=0.65, zorder=0)
ax.plot(p, 1 - 2 * p, color=BLUE, lw=3, label="对方猜左的期望：1 − 2p", zorder=3)
ax.plot(p, 2 * p - 1, color=ORANGE, lw=3, label="对方猜右的期望：2p − 1", zorder=3)
ax.axhline(0, color="#6b7280", lw=1)
ax.axvline(0.5, color=GREEN, ls="--", lw=2)
ax.scatter([0.5], [0], s=110, color=GREEN, zorder=5)

ax.text(0.24, 0.03, "p < 0.5：蓝线在上方\n对方选「猜左」更赚", color=BLUE, fontsize=12, fontweight="bold", ha="center")
ax.text(0.76, 0.03, "p > 0.5：橙线在上方\n对方选「猜右」更赚", color=ORANGE, fontsize=12, fontweight="bold", ha="center")
ax.annotate("均衡点 p = 1/2\n两边都是 0，对方无所谓", xy=(0.5, 0), xytext=(0.54, -0.85),
            fontsize=11.5, color=GREEN, fontweight="bold",
            arrowprops=dict(arrowstyle="->", color=GREEN, lw=1.8))

ax.set_xlim(0, 1)
ax.set_ylim(-1.12, 1.15)
ax.set_xlabel("p = 我猜左的概率", fontsize=12)
ax.set_ylabel("对方的期望收益", fontsize=12)
ax.set_title("猜硬币：任何偏离 50% 都会被利用（对方收益）", fontsize=13.5, fontweight="bold", pad=12)
ax.grid(ls=":", alpha=0.35)
ax.legend(loc="lower left", fontsize=10)
fig.tight_layout()
fig.savefig(OUT / "fig1_expected_payoff.png", dpi=170, facecolor="white")
plt.close(fig)

fig, axes = plt.subplots(1, 3, figsize=(11.5, 3.6), sharey=True)
cases = [(0.2, "p = 0.2", "对方猜左赚 +0.6", BLUE), (0.5, "p = 0.5", "两边都是 0，选哪个都一样", GREEN), (0.8, "p = 0.8", "对方猜右赚 +0.6", ORANGE)]
for ax, (pv, title, msg, col) in zip(axes, cases):
    vals = [1 - 2 * pv, 2 * pv - 1]
    bars = ax.bar([0, 1], vals, width=0.55, color=[BLUE, ORANGE], alpha=0.92)
    ax.axhline(0, color="#6b7280", lw=1)
    for x, v in zip([0, 1], vals):
        va = "bottom" if v >= 0 else "top"
        dy = 0.06 if v >= 0 else -0.06
        ax.text(x, v + dy, f"{v:+.1f}", ha="center", va=va, fontsize=12, fontweight="bold")
    ax.set_xticks([0, 1])
    ax.set_xticklabels(["对方猜左", "对方猜右"], fontsize=11)
    ax.set_title(f"{title}\n{msg}", fontsize=12, fontweight="bold", color=col, pad=10)
    ax.set_ylim(-1.15, 1.3)
    ax.grid(axis="y", ls=":", alpha=0.3)
axes[0].set_ylabel("对方的期望收益", fontsize=11.5)
fig.suptitle("只有 p = 0.5 时，对方选左选右收益都一样（都是 0）", fontsize=14, fontweight="bold", y=1.04)
fig.tight_layout()
fig.savefig(OUT / "fig5_three_ps.png", dpi=170, bbox_inches="tight", facecolor="white")
plt.close(fig)
print("saved corrected fig4-1 and fig4-2")
