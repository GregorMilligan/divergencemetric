"""Shared palette for notebook plots and Manim scenes, matching the site theme.

Usage in a notebook:
    from assets.palette import use_style; use_style()
"""

CREAM = "#FCF8EF"
INK = "#1C1A14"
BODY = "#4A4537"
MUTED = "#857C69"
BLUE = "#1A3685"
GOLD = "#E5B94E"
RULE = "#E6DDC8"
# Extra series colours for multi-line plots (blue first, then warm contrasts).
SERIES = [BLUE, "#C0583A", GOLD, "#3E7C6B", "#7A4E8C", MUTED]


def use_style():
    """Apply the site look to matplotlib."""
    import matplotlib as mpl
    from cycler import cycler

    mpl.rcParams.update({
        "figure.facecolor": CREAM,
        "axes.facecolor": CREAM,
        "savefig.facecolor": CREAM,
        "axes.edgecolor": MUTED,
        "axes.labelcolor": BODY,
        "axes.titlecolor": INK,
        "axes.spines.top": False,
        "axes.spines.right": False,
        "axes.grid": True,
        "grid.color": RULE,
        "grid.linewidth": 0.8,
        "xtick.color": MUTED,
        "ytick.color": MUTED,
        "text.color": BODY,
        "font.family": "serif",
        "font.serif": ["Spectral", "Georgia", "DejaVu Serif"],
        "font.size": 12,
        "axes.titlesize": 14,
        "axes.prop_cycle": cycler(color=SERIES),
        "lines.linewidth": 2.2,
        "legend.frameon": False,
        "figure.dpi": 120,
    })
