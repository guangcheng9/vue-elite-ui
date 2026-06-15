#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""将 19 张 PNG 图片导出为 PPTX 文件。"""
import sys
from pathlib import Path

try:
    from pptx import Presentation
    from pptx.util import Inches
except ImportError:
    print("[ERR] 需要 python-pptx 库。运行: pip install python-pptx")
    sys.exit(1)

def create_pptx(slides_dir, output_file):
    """从图片目录生成 PPTX。"""
    slides_path = Path(slides_dir)
    if not slides_path.exists():
        print(f"[ERR] 目录不存在: {slides_dir}")
        return False

    # 创建演示文稿
    prs = Presentation()
    prs.slide_width = Inches(16)
    prs.slide_height = Inches(9)

    # 按顺序加载 P1-P19
    for i in range(1, 20):
        img_file = slides_path / f"P{i}.png"
        if not img_file.exists():
            print(f"[WARN] 缺少 {img_file}")
            continue

        # 添加空白幻灯片
        blank_slide_layout = prs.slide_layouts[6]  # 空白布局
        slide = prs.slides.add_slide(blank_slide_layout)

        # 添加图片（铺满整个幻灯片）
        left = top = Inches(0)
        slide.shapes.add_picture(str(img_file), left, top, width=prs.slide_width, height=prs.slide_height)

    # 保存
    try:
        prs.save(output_file)
        size_mb = Path(output_file).stat().st_size / (1024 * 1024)
        print(f"[OK] {output_file} ({size_mb:.1f}MB)")
        return True
    except Exception as e:
        print(f"[ERR] 保存失败: {e}")
        return False

def main():
    here = Path(__file__).resolve().parent
    base_dir = here / "2026-06"

    # 导出方案 A
    print("Export Scheme A...")
    create_pptx(base_dir / "slides", here / "vue-elite-ui-A.pptx")

    # 导出方案 C
    print("Export Scheme C...")
    create_pptx(base_dir / "slides_c", here / "vue-elite-ui-C.pptx")

    print("\nDone! Both schemes exported successfully.")

if __name__ == "__main__":
    main()
