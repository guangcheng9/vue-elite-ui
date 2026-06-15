#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""批量生成全部 19 页正式 PPT 页面。
从 design_spec.md 提取每页的 prompt，调用 gen_image.py 生成。
"""
import re, subprocess, sys, json
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed

HERE = Path(__file__).resolve().parent
SPEC = HERE / "design_spec.md"
GEN = str(HERE / "gen_image.py")
OUT = HERE / "slides"
OUT.mkdir(exist_ok=True)

def extract_prompts(spec_path):
    """从 design_spec.md 提取所有页面的 prompt。"""
    text = spec_path.read_text(encoding="utf-8")
    pages = []
    # 匹配 ## P数字 - 标题 ... ### Prompt ... ``` ... ```
    pattern = r'## (P\d+) - ([^\n]+).*?### Prompt\s*```([^`]+)```'
    for match in re.finditer(pattern, text, re.DOTALL):
        page_id = match.group(1)
        title = match.group(2).strip()
        prompt = match.group(3).strip()
        pages.append((page_id, title, prompt))
    return pages

def generate_one(page_id, title, prompt, out_dir, gen_script):
    """生成单页。"""
    out_file = out_dir / f"{page_id}.png"
    result = subprocess.run(
        [sys.executable, gen_script, "--prompt", prompt, "--out", str(out_file)],
        capture_output=True, text=True, encoding="utf-8", errors="replace"
    )
    ok = out_file.exists() and out_file.stat().st_size > 10000
    return page_id, title, ok, (result.stdout or "") + (result.stderr or "")

def main():
    pages = extract_prompts(SPEC)
    if not pages:
        sys.exit("[ERR] 未从 design_spec.md 提取到任何页面 prompt")

    print(f"从 design_spec.md 提取到 {len(pages)} 页，开始生成 -> {OUT}")

    with ThreadPoolExecutor(max_workers=4) as executor:
        futures = [executor.submit(generate_one, pid, title, prompt, OUT, GEN)
                   for pid, title, prompt in pages]
        for future in as_completed(futures):
            page_id, title, ok, log = future.result()
            status = "[OK]" if ok else "[FAIL]"
            print(f"{status} {page_id} - {title}")
            if not ok:
                last_line = log.strip().splitlines()[-1] if log.strip() else "no log"
                print(f"     {last_line}")

    success = sum(1 for f in OUT.glob("P*.png") if f.stat().st_size > 10000)
    print(f"\n完成：{success}/{len(pages)} 页生成成功")

if __name__ == "__main__":
    main()
