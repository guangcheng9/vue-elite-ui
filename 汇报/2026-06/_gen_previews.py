#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""批量生成 3 套风格方向 × 各 3 张预览 (首页/目录页/正文页)。
prompt 仅含面向受众的真实内容 + 视觉方向，不含页码/文件名等元数据。
"""
import subprocess, sys, concurrent.futures
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE / "previews"
OUT.mkdir(exist_ok=True)
GEN = str(HERE / "gen_image.py")

# 共享内容基础（真实数据，来自 content_report.md）
# 3 包 / 7 基础组件 / 2 业务组件 / 6 类 skill / 11 类主题 token

# ---- 方向 A：深空蓝紫·玻璃拟态 ----
A_COMMON = ("16:9 presentation slide, modern tech aesthetic, deep space blue-to-violet "
            "gradient background with mid brightness, frosted glass morphism panels, "
            "subtle neon cyan and magenta accents, soft glowing edges, clean sans-serif "
            "typography, high-end futuristic UI design language, fine grid texture. ")

A = {
"A_cover": A_COMMON + ("Title cover page. Large bold title in English and Chinese: "
    "'vue-elite-ui'. Subtitle: 'Vue 3 组件库 · 阶段成果与工程亮点汇报'. "
    "A glowing translucent crystalline component-cube hovers as the central visual metaphor, "
    "symbolizing a reusable component library. Elegant, atmospheric, minimal text, "
    "strong first impression."),
"A_toc": A_COMMON + ("Table of contents page titled '目录 / CONTENTS'. Five frosted glass "
    "cards arranged vertically with numbers 01-05 in neon, each card a navigation item: "
    "'01 项目定位', '02 已建成核心能力', '03 工程化亮点', '04 阶段判断', '05 后续方向'. "
    "Structural, clear hierarchy, glowing index numbers."),
"A_body": A_COMMON + ("Content body page titled '已建成的核心能力'. Six frosted glass info "
    "cards in a grid showing real data: '3 个独立包 Monorepo', '7 个基础与反馈组件', "
    "'2 个荣煤宝业务组件', '6 类研发 Skill', '11 类主题 Token', 'VitePress 文档站'. "
    "Each card has an icon and a short label. Information-dense but readable, "
    "consistent neon accent on headings."),
}

# ---- 方向 B：科技蓝青·等距构件 ----
B_COMMON = ("16:9 presentation slide, isometric tech illustration style, indigo-blue and "
            "cyan dual color scheme, mid brightness clean background, 3D isometric blocks "
            "and cubes representing software modules and packages, thin glowing connection "
            "lines, blueprint-like grid, crisp modern sans-serif typography, "
            "structured engineering visual language. ")

B = {
"B_cover": B_COMMON + ("Title cover page. Big title 'vue-elite-ui' with subtitle "
    "'可复用 · 可配置 · 可扩展的 Vue 3 组件基础设施'. Central visual: an isometric stack of "
    "glowing 3D cubes assembling into a larger structure, representing a component library "
    "built from modular pieces. Confident, technical, clean."),
"B_toc": B_COMMON + ("Table of contents page '目录'. Five isometric platform tiles connected "
    "by glowing paths, each labeled: '01 项目定位', '02 核心能力', '03 工程亮点', "
    "'04 阶段判断', '05 后续方向'. Sense of a connected system roadmap."),
"B_body": B_COMMON + ("Content body page titled '主题系统与设计 Token'. Left side: an isometric "
    "control panel. Right side: a list of token categories with color swatches: "
    "'品牌色 · 状态色 · 文字色 · 背景色 · 边框 · 圆角 · 间距 · 字号 · 阴影 · 动画 · 组件尺寸'. "
    "Show '亮色 / 深色双主题' toggle. Technical, organized, readable labels."),
}

# ---- 方向 C：电光蓝橙·流体光带 ----
C_COMMON = ("16:9 presentation slide, dynamic tech style, electric blue with warm orange "
            "contrast accents, mid brightness deep background, flowing luminous ribbon "
            "light streaks, energetic motion, subtle particle field, bold modern "
            "sans-serif typography, innovative and energetic visual language. ")

C = {
"C_cover": C_COMMON + ("Title cover page. Bold title 'vue-elite-ui', subtitle "
    "'从脚手架到组件库核心工程体系'. A flowing ribbon of light forms an abstract 'E' / "
    "component shape as the hero visual, electric blue core with orange highlights. "
    "Striking, energetic, minimal text."),
"C_toc": C_COMMON + ("Table of contents page '目录 / CONTENTS'. Five flowing segments of a "
    "single light ribbon, each segment a chapter with orange number: '01 项目定位', "
    "'02 核心能力', '03 工程亮点', '04 阶段判断', '05 后续方向'. Continuous flowing structure."),
"C_body": C_COMMON + ("Content body page titled '荣煤宝业务组件 · 分层封装模式'. A flowing diagram: "
    "bottom layer '通用基础组件 (EliButton / EliBacktop)' flows upward via light ribbons into "
    "top layer '荣煤宝业务组件 (EliRmbButton / EliRmbBacktop)'. Show keywords "
    "'variant · 预设样式 · 参数透传 · CSS 变量'. Clear layered relationship, orange accent "
    "on the business layer, readable labels."),
}

ALL = {**A, **B, **C}

def run(name, prompt):
    out = OUT / f"{name}.png"
    r = subprocess.run([sys.executable, GEN, "--prompt", prompt, "--out", str(out)],
                       capture_output=True, text=True, encoding="utf-8", errors="replace")
    ok = out.exists() and out.stat().st_size > 10000
    return name, ok, (r.stdout or "") + (r.stderr or "")

if __name__ == "__main__":
    print(f"生成 {len(ALL)} 张预览图 -> {OUT}")
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
        futs = [ex.submit(run, n, p) for n, p in ALL.items()]
        for f in concurrent.futures.as_completed(futs):
            name, ok, log = f.result()
            print(f"{'[OK]' if ok else '[FAIL]'} {name}")
            if not ok:
                print("   ", log.strip().splitlines()[-1] if log.strip() else "no log")
