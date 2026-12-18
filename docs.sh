#!/usr/bin/env bash
set -euo pipefail

# Deploy the VitePress static site to the configured Baota webroot.
# Safe defaults: build only when no frozen artifact is supplied, overlay files,
# and never use sudo or mutate server permissions.
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
DIST_DIR="${DOCS_DIST_DIR:-$ROOT_DIR/packages/docs/.vitepress/dist}"
LOCAL_PACKAGE=""
REMOTE_PACKAGE="/tmp/vue-elite-ui-docs-deploy-$$.tar.gz"
REMOTE_STAGE="${REMOTE_PACKAGE%.tar.gz}.stage"
LOG_FILE="$ROOT_DIR/docs-deploy.log"

REMOTE_USER="${REMOTE_USER:-vm}"
REMOTE_HOST="${REMOTE_HOST:-192.168.1.5}"
REMOTE_PORT="${REMOTE_PORT:-22}"
REMOTE_PATH="${REMOTE_PATH:-/www/wwwroot/veui.rongmeibao.com}"
SSH_KEY="${SSH_KEY:-$HOME/.ssh/id_ed25519}"
SITE_URL="${SITE_URL:-http://veui.rongmeibao.com:8765}"
DEPLOY_MODE="${DOCS_DEPLOY_MODE:-overlay}"
NO_PAUSE="${NO_PAUSE:-0}"

SSH_BASE=(ssh -i "$SSH_KEY" -p "$REMOTE_PORT" -o IdentitiesOnly=yes -o BatchMode=yes)
SCP_BASE=(scp -i "$SSH_KEY" -P "$REMOTE_PORT" -o IdentitiesOnly=yes -o BatchMode=yes)
REMOTE="${REMOTE_USER}@${REMOTE_HOST}"

EXIT_CODE=0

log() {
  local ts
  ts="$(date '+%Y-%m-%d %H:%M:%S')"
  printf '[%s] %s\n' "$ts" "$*" | tee -a "$LOG_FILE"
}

pause_at_end() {
  [[ "$NO_PAUSE" == "1" ]] && return 0
  [[ ! -t 0 && ! -t 1 ]] && return 0
  echo
  if [[ "$EXIT_CODE" -eq 0 ]]; then
    echo "部署完成。日志已保存: $LOG_FILE"
  else
    echo "部署失败 (exit=$EXIT_CODE)。日志: $LOG_FILE"
  fi
  echo
  read -r -p "按回车键关闭窗口..." _
}

on_exit() {
  EXIT_CODE=$?
  set +e
  if [[ -n "$LOCAL_PACKAGE" && -f "$LOCAL_PACKAGE" ]]; then rm -f -- "$LOCAL_PACKAGE"; fi
  pause_at_end
  exit "$EXIT_CODE"
}
trap on_exit EXIT

if [[ ! "$REMOTE_PATH" =~ ^/www/wwwroot/[A-Za-z0-9][A-Za-z0-9._-]*$ ]]; then
  echo "REMOTE_PATH 必须是 /www/wwwroot 下的独立站点目录" >&2
  exit 2
fi
if [[ "$DEPLOY_MODE" != "overlay" && "$DEPLOY_MODE" != "replace" ]]; then
  echo "DOCS_DEPLOY_MODE 只能是 overlay 或 replace" >&2
  exit 2
fi
if [[ "$DEPLOY_MODE" == "replace" && "${DOCS_CONFIRM_REPLACE:-}" != "$REMOTE_PATH" ]]; then
  echo "replace 会删除目标目录中的旧站点文件。必须显式设置 DOCS_CONFIRM_REPLACE 为精确 REMOTE_PATH: $REMOTE_PATH" >&2
  exit 2
fi

if [[ -f "$LOG_FILE" ]]; then mv -f "$LOG_FILE" "$LOG_FILE.prev" 2>/dev/null || true; fi
: > "$LOG_FILE"

remote() { "${SSH_BASE[@]}" "$REMOTE" "$@"; }

log "==== 开始部署 ===="
log "本地目录: $ROOT_DIR"
log "远程目标: ${REMOTE}:${REMOTE_PATH}"
log "部署模式: $DEPLOY_MODE"
log "权限策略: 不使用 sudo，不修改属主/权限/ACL/用户组"
log "日志文件: $LOG_FILE"

if [[ -n "${DOCS_DIST_DIR:-}" ]]; then
  log "==> 使用冻结文档制品: $DIST_DIR"
else
  log "==> 构建文档站（仅用于本地常规构建；正式发布应传入冻结制品）"
  cd "$ROOT_DIR"
  pnpm build:docs 2>&1 | tee -a "$LOG_FILE"
  if [[ "${PIPESTATUS[0]}" -ne 0 ]]; then log "构建失败"; exit 1; fi
fi

if [[ ! -f "$DIST_DIR/index.html" ]]; then log "构建失败: 未找到 $DIST_DIR/index.html"; exit 1; fi
LOCAL_INDEX_SIZE="$(wc -c < "$DIST_DIR/index.html" | tr -d ' ')"
if [[ "$LOCAL_INDEX_SIZE" -lt 2000 ]]; then log "构建产物异常: index.html 只有 ${LOCAL_INDEX_SIZE} 字节"; exit 1; fi

log "==> 打包 dist (${LOCAL_INDEX_SIZE} bytes index.html)"
LOCAL_PACKAGE="$(mktemp "$ROOT_DIR/.docs-deploy.XXXXXX")"
tar -C "$DIST_DIR" -czf "$LOCAL_PACKAGE" .
tar -tzf "$LOCAL_PACKAGE" >/dev/null
log "本地压缩包: $LOCAL_PACKAGE ($(wc -c < "$LOCAL_PACKAGE" | tr -d ' ') bytes)"

log "==> 检查远程目录存在且部署用户可写（不提权、不修复权限）"
remote "test -d '$REMOTE_PATH' && test -w '$REMOTE_PATH'"
log "远程目录写权限检查通过"

log "==> 上传压缩包到服务器"
"${SCP_BASE[@]}" "$LOCAL_PACKAGE" "${REMOTE}:${REMOTE_PACKAGE}" 2>&1 | tee -a "$LOG_FILE"
log "上传完成: ${REMOTE}:${REMOTE_PACKAGE}"

log "==> 在远端临时目录解包并检查首页（目标站点尚未清理）"
remote "rm -rf -- '$REMOTE_STAGE' && mkdir -p '$REMOTE_STAGE' && tar -xzf '$REMOTE_PACKAGE' -C '$REMOTE_STAGE' && test -s '$REMOTE_STAGE/index.html'"

if [[ "$DEPLOY_MODE" == "replace" ]]; then
  log "==> 按已明确选择的 replace 模式清理站点文件（保留 .user.ini/.htaccess）；无备份/自动回滚"
  remote "find '$REMOTE_PATH' -mindepth 1 -maxdepth 1 ! -name '.user.ini' ! -name '.htaccess' -exec rm -rf -- {} +"
else
  log "==> overlay 模式：仅覆盖制品中的同名文件，不删除旧文件；若需清理陈旧路由，请使用经审核的 replace 模式"
fi

log "==> 部署静态站点（以部署用户身份执行）"
remote "cp -R '$REMOTE_STAGE/.' '$REMOTE_PATH/' && rm -rf -- '$REMOTE_STAGE' '$REMOTE_PACKAGE'"

log "==> 校验远程首页"
REMOTE_CHECK="$(remote "python3 - <<'PY'
from pathlib import Path
p = Path('$REMOTE_PATH/index.html')
data = p.read_text(encoding='utf-8', errors='ignore')
print(p.stat().st_size)
print('vue-elite-ui' in data)
print('assets' in data)
print((p.parent / 'assets').exists())
PY")"
REMOTE_SIZE="$(echo "$REMOTE_CHECK" | sed -n '1p' | tr -d '\r')"
HAS_TITLE="$(echo "$REMOTE_CHECK" | sed -n '2p' | tr -d '\r')"
HAS_ASSETS_DIR="$(echo "$REMOTE_CHECK" | sed -n '4p' | tr -d '\r')"
log "远程 index.html 大小: $REMOTE_SIZE"
log "包含 vue-elite-ui: $HAS_TITLE"
log "存在 assets 目录: $HAS_ASSETS_DIR"
if [[ "$REMOTE_SIZE" -lt 2000 || "$HAS_TITLE" != "True" || "$HAS_ASSETS_DIR" != "True" ]]; then
  log "部署校验失败: 远程仍可能是宝塔默认页或上传不完整"
  exit 1
fi

log "==> 部署完成: $SITE_URL"
log "注意：此脚本只做通用首页检查；release manifest、线上路由和内容 hash 需另行独立审计"
log "==== 部署结束 ===="
