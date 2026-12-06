"""Shared Manim styling for Divergence Metric lectures (matches the site palette).

Render a scene:
    manim -pqh manim/template_scene.py TitleCard
"""
from manim import (
    Scene, Text, Line, VGroup, FadeIn, Write, Create, config, DOWN, LEFT, RIGHT, UP, ORIGIN,
)

CREAM = "#FCF8EF"
INK = "#1C1A14"
BODY = "#4A4537"
MUTED = "#857C69"
BLUE = "#1A3685"
GOLD = "#E5B94E"

SERIF = "Spectral"       # install from Google Fonts; falls back to the default font if missing
MONO = "IBM Plex Mono"

config.background_color = CREAM


def eyebrow(text: str) -> VGroup:
    """Uppercase mono label with a short gold rule, as on the website."""
    label = Text(text.upper(), font=MONO, color=BLUE, font_size=22).set_opacity(0.95)
    rule = Line(ORIGIN, 0.6 * RIGHT, color=GOLD, stroke_width=4)
    rule.next_to(label, DOWN, buff=0.15, aligned_edge=LEFT)
    return VGroup(label, rule)


class LectureScene(Scene):
    """Base class: every lecture scene starts from the site look."""

    def title_card(self, lecture: str, title: str, subtitle: str = ""):
        eb = eyebrow(lecture)
        t = Text(title, font=SERIF, weight="LIGHT", color=INK, font_size=64)
        group = VGroup(eb, t)
        if subtitle:
            group.add(Text(subtitle, font=SERIF, color=BODY, font_size=30))
        group.arrange(DOWN, aligned_edge=LEFT, buff=0.35).to_edge(LEFT, buff=1.0)
        self.play(FadeIn(eb, shift=0.2 * UP), run_time=0.6)
        self.play(Write(t), run_time=1.2)
        if subtitle:
            self.play(FadeIn(group[2]), run_time=0.6)
        self.wait(1.5)
        return group
