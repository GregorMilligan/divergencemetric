"""Template lecture scene. Copy this file to start a new lecture.

    pip install manim
    manim -pqh manim/template_scene.py TitleCard
"""
import numpy as np
from manim import Axes, FadeOut, Create, ValueTracker, always_redraw, MathTex, UP, RIGHT

from style import LectureScene, BLUE, GOLD, MUTED, INK


class TitleCard(LectureScene):
    def construct(self):
        card = self.title_card("Lecture 1", "What is a divergence?", "Comparing probability distributions")
        self.play(FadeOut(card))

        # Two Gaussians: q slides away from p while KL(p||q) updates live.
        axes = Axes(x_range=[-4, 6, 1], y_range=[0, 0.45, 0.1], x_length=10, y_length=4,
                    axis_config={"color": MUTED, "include_ticks": False})
        mu = ValueTracker(0.0)

        def gauss(m, s):
            return lambda x: np.exp(-0.5 * ((x - m) / s) ** 2) / (s * np.sqrt(2 * np.pi))

        p = axes.plot(gauss(0, 1), color=BLUE, stroke_width=5)
        q = always_redraw(lambda: axes.plot(gauss(mu.get_value(), 1), color=GOLD, stroke_width=5))
        kl = always_redraw(lambda: MathTex(
            r"\mathrm{KL}(p\,\|\,q) = " + f"{mu.get_value() ** 2 / 2:.2f}", color=INK
        ).to_corner(UP + RIGHT))

        self.play(Create(axes), Create(p), Create(q))
        self.add(kl)
        self.play(mu.animate.set_value(3), run_time=4)
        self.wait()
