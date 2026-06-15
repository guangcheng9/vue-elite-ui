#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
通用生图脚本 —— 预览、候选、定稿、返修都走它。
用法:
  python gen_image.py --prompt "..." --out path/to/file.png
  python gen_image.py --prompt-file prompt.txt --out path/to/file.png
  python gen_image.py --edit base.png --prompt "..." --out out.png   # 图像编辑/返修
可选: --size 1536x864  (默认读 config)
配置: 同目录 .image_config.json (base_url / api_key / model / size)
"""
import argparse, base64, json, os, sys, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
CFG_PATH = HERE / ".image_config.json"


def load_cfg():
    if not CFG_PATH.exists():
        sys.exit(f"[ERR] 缺少配置文件: {CFG_PATH}")
    cfg = json.loads(CFG_PATH.read_text(encoding="utf-8"))
    for k in ("base_url", "api_key", "model"):
        v = str(cfg.get(k, "")).strip()
        if not v or v.startswith("在这里填"):
            sys.exit(f"[ERR] 配置项 '{k}' 未填写")
    cfg["base_url"] = cfg["base_url"].rstrip("/")
    return cfg


def call_images(cfg, prompt, size, edit_path=None):
    """直接 HTTP 调用 /v1/images/generations，用 Bearer 鉴权头。"""
    import urllib.request
    base = cfg["base_url"]
    model = cfg["model"]
    headers = {
        "Authorization": f"Bearer {cfg['api_key']}",
        "Content-Type": "application/json",
        "User-Agent": "curl/8.0.1",
        "Accept": "*/*",
    }
    payload = {"model": model, "prompt": prompt, "size": size}
    if edit_path:
        # 该端点的编辑能力：把底图以 image 字段传入（base64 data url）
        with open(edit_path, "rb") as f:
            img_b64 = base64.b64encode(f.read()).decode()
        payload["image"] = f"data:image/png;base64,{img_b64}"
    url = base + "/images/generations"
    req = urllib.request.Request(
        url, data=json.dumps(payload).encode("utf-8"), headers=headers, method="POST"
    )
    with urllib.request.urlopen(req, timeout=180) as r:
        body = json.loads(r.read().decode("utf-8"))
    d = body["data"][0]
    b64 = d.get("b64_json")
    if b64:
        return base64.b64decode(b64)
    u = d.get("url")
    if u:
        with urllib.request.urlopen(u, timeout=180) as r:
            return r.read()
    raise RuntimeError("响应里既无 b64_json 也无 url")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--prompt")
    ap.add_argument("--prompt-file")
    ap.add_argument("--out", required=True)
    ap.add_argument("--size")
    ap.add_argument("--edit", help="待编辑的底图路径(返修用)")
    ap.add_argument("--retries", type=int, default=3)
    args = ap.parse_args()

    cfg = load_cfg()
    size = args.size or cfg.get("size") or "1536x864"
    if args.prompt_file:
        prompt = Path(args.prompt_file).read_text(encoding="utf-8")
    elif args.prompt:
        prompt = args.prompt
    else:
        sys.exit("[ERR] 需要 --prompt 或 --prompt-file")

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)

    last_err = None
    for attempt in range(1, args.retries + 1):
        try:
            data = call_images(cfg, prompt, size, edit_path=args.edit)
            out.write_bytes(data)
            print(f"[OK] {out}  ({len(data)} bytes, size={size}, attempt={attempt})")
            return
        except Exception as e:
            last_err = e
            print(f"[WARN] attempt {attempt} 失败: {e}", file=sys.stderr)
            # 尺寸不支持时回退到常见档位
            msg = str(e).lower()
            if "size" in msg and attempt == 1:
                size = "1792x1024"
                print(f"[INFO] 回退尺寸 -> {size}", file=sys.stderr)
            time.sleep(2 * attempt)
    sys.exit(f"[ERR] 生成失败: {last_err}")


if __name__ == "__main__":
    main()
