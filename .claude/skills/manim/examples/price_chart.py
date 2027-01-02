"""Example: a candlestick chart draws itself, then a title lands.

Works in landscape and portrait. The prices are made up.
"""

from manim import *

# -r changes the pixels only. Match the frame to them, or portrait is distorted.
config.frame_width = config.frame_height * config.aspect_ratio
config.background_color = "#0B1020"

UP_COLOR, DOWN_COLOR = "#22C55E", "#EF4444"
CANDLES = [  # open, high, low, close
    (20, 24, 18, 23), (23, 25, 21, 22), (22, 28, 21, 27), (27, 29, 24, 25),
    (25, 31, 24, 30), (30, 33, 28, 29), (29, 36, 28, 35), (35, 40, 34, 39),
]


class PriceChart(Scene):
    def construct(self):
        width = config.frame_width * 0.84
        axes = Axes(
            x_range=[0, len(CANDLES) + 1],
            y_range=[15, 45, 5],
            x_length=width,
            y_length=config.frame_height * 0.5,
            tips=False,
            axis_config={"color": GREY_C, "include_ticks": False},
        ).to_edge(DOWN, buff=1)

        body_width = axes.x_axis.unit_size * 0.55
        candles = VGroup()
        for i, (o, h, l, c) in enumerate(CANDLES, start=1):
            color = UP_COLOR if c >= o else DOWN_COLOR
            wick = Line(axes.c2p(i, l), axes.c2p(i, h), color=color)
            body = Rectangle(
                width=body_width,
                height=abs(axes.c2p(0, c)[1] - axes.c2p(0, o)[1]),
                color=color,
                fill_opacity=1,
            ).move_to(axes.c2p(i, (o + c) / 2))
            candles.add(VGroup(wick, body))

        title = Text("Your headline here", weight=BOLD)
        title.scale_to_fit_width(min(title.width, width)).to_edge(UP, buff=1)
        note = Text("Illustrative data", font_size=20, color=GREY_B)
        note.next_to(axes, DOWN, buff=0.25)

        self.play(Create(axes), FadeIn(note), run_time=0.8)
        self.play(
            LaggedStart(*[GrowFromEdge(c, DOWN) for c in candles], lag_ratio=0.25),
            run_time=2,
        )
        self.play(FadeIn(title, shift=DOWN * 0.3), run_time=0.6)
        self.wait(1)
