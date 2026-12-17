#!/usr/bin/env bash
set -euo pipefail

# 部署 vue-elite-ui 文档站到宝塔 HTML 站点
# 目标: veui.rongmeibao.com -> /www/wwwroot/veui.rongmeibao.com
#
# 使用说明:
# - 双击或从 Git Bash 运行时，结束会暂停，避免窗口秒关
# - 日志会写入 docs-deploy.log，可随时回看
# - 非交互环境（CI）设置 NO_PAUSE=1 可跳过等待

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
DIST_DIR="${DOCS_DIST_DIR:-$ROOT_DIR/packages/docs/.vitepress/dist}"
PACKAGE_NAME="vue-elite-ui-docs-deploy.tar.gz"
LOCAL_PACKAGE="$ROOT_DIR/$PACKAGE_NAME"
REMOTE_PACKAGE="/tmp/$PACKAGE_NAME"
LOG_FILE="$ROOT_DIR/docs-deploy.log"

REMOTE_USER="${REMOTE_USER:-vm}"
REMOTE_HOST="${REMOTE_HOST:-192.168.1.5}"
REMOTE_PORT="${REMOTE_PORT:-22}"
REMOTE_PATH="${REMOTE_PATH:-/www/wwwroot/veui.rongmeibao.com}"
SSH_KEY="${SSH_KEY:-$HOME/.ssh/id_ed25519}"
SITE_OWNER="${SITE_OWNER:-www}"
SITE_GROUP="${SITE_GROUP:-www}"
SITE_URL="${SITE_URL:-http://veui.rongmeibao.com:8765}"
NO_PAUSE="${NO_PAUSE:-0}"

SSH_BASE=(ssh -i "$SSH_KEY" -p "$REMOTE_PORT" -o IdentitiesOnly=yes -o BatchMode=yes)
SCP_BASE=(scp -i "$SSH_KEY" -P "$REMOTE_PORT" -o IdentitiesOnly=yes -o BatchMode=yes)
REMOTE="${REMOTE_USER}@${REMOTE_HOST}"

EXIT_CODE=0

log() {
  # 同时输出到终端和日志文件
  local ts
  ts="$(date '+%Y-%m-%d %H:%M:%S')"
  printf '[%s] %s\n' "$ts" "$*" | tee -a "$LOG_FILE"
}

pause_at_end() {
  # 双击运行 / 交互终端时暂停，方便看完整日志
  if [[ "$NO_PAUSE" == "1" ]]; then
    return 0
  fi
  if [[ ! -t 0 && ! -t 1 ]]; then
    return 0
  fi

  echo
  if [[ "$EXIT_CODE" -eq 0 ]]; then
    echo "部署完成。日志已保存: $LOG_FILE"
  else
    echo "部署失败 (exit=$EXIT_CODE)。请向上滚动查看错误，或打开日志: $LOG_FILE"
  fi
  echo
  read -r -p "按回车键关闭窗口..." _
}

on_exit() {
  EXIT_CODE=$?
  # 避免 set -e 在清理阶段再次中断
  set +e
  rm -f "$LOCAL_PACKAGE" 2>/dev/null
  pause_at_end
  exit "$EXIT_CODE"
}

trap on_exit EXIT

# 新日志从头写，旧日志备份一份
if [[ -f "$LOG_FILE" ]]; then
  mv -f "$LOG_FILE" "$LOG_FILE.prev" 2>/dev/null || true
fi
: > "$LOG_FILE"

remote() {
  "${SSH_BASE[@]}" "$REMOTE" "$@"
}

log "==== 开始部署 ===="
log "本地目录: $ROOT_DIR"
log "远程目标: ${REMOTE}:${REMOTE_PATH}"
log "日志文件: $LOG_FILE"

if [[ -n "${DOCS_DIST_DIR:-}" ]]; then
  log "==> 使用冻结文档制品: $DIST_DIR"
else
  log "==> 构建文档站（仅限旧式全量部署，不用于已锁定版本）"
  cd "$ROOT_DIR"
  pnpm build:docs 2>&1 | tee -a "$LOG_FILE"
  if [[ "${PIPESTATUS[0]}" -ne 0 ]]; then
    log "构建失败: pnpm build:docs 退出码 ${PIPESTATUS[0]}"
    exit 1
  fi
fi

if [[ ! -f "$DIST_DIR/index.html" ]]; then
  log "构建失败: 未找到 $DIST_DIR/index.html"
  exit 1
fi

LOCAL_INDEX_SIZE="$(wc -c < "$DIST_DIR/index.html" | tr -d ' ')"
if [[ "$LOCAL_INDEX_SIZE" -lt 2000 ]]; then
  log "构建产物异常: index.html 只有 ${LOCAL_INDEX_SIZE} 字节"
  exit 1
fi

log "==> 打包 dist (${LOCAL_INDEX_SIZE} bytes index.html)"
rm -f "$LOCAL_PACKAGE"
tar -C "$DIST_DIR" -czf "$LOCAL_PACKAGE" .
log "本地压缩包: $LOCAL_PACKAGE ($(wc -c < "$LOCAL_PACKAGE" | tr -d ' ') bytes)"

log "==> 检查远程目录与 sudo"
remote "test -d '$REMOTE_PATH'"
remote "sudo -n true"
log "远程目录与 sudo 检查通过"

log "==> 授权部署用户写权限 (ACL + www 组)"
remote "sudo bash -s" <<EOF 2>&1 | tee -a "$LOG_FILE"
set -euo pipefail
SITE='$REMOTE_PATH'
DEPLOY_USER='$REMOTE_USER'
OWNER='$SITE_OWNER'
GROUP='$SITE_GROUP'

mkdir -p "\$SITE"
chown -R "\$OWNER:\$GROUP" "\$SITE" || true
chmod -R u+rwX,g+rwX "\$SITE" || true

if getent group "\$GROUP" >/dev/null 2>&1; then
  usermod -aG "\$GROUP" "\$DEPLOY_USER" || true
fi

if command -v setfacl >/dev/null 2>&1; then
  setfacl -R -m "u:\${DEPLOY_USER}:rwx" "\$SITE" || true
  setfacl -R -d -m "u:\${DEPLOY_USER}:rwx" "\$SITE" || true
  setfacl -R -m "g:\${GROUP}:rwx" "\$SITE" || true
  setfacl -R -d -m "g:\${GROUP}:rwx" "\$SITE" || true
  echo "ACL_OK"
else
  chmod -R g+rwX "\$SITE" || true
  echo "ACL_FALLBACK_GROUP_WRITE"
fi

ls -ld "\$SITE"
id "\$DEPLOY_USER" || true
getfacl -p "\$SITE" 2>/dev/null | sed -n '1,20p' || true
EOF

log "==> 上传压缩包到服务器"
"${SCP_BASE[@]}" "$LOCAL_PACKAGE" "${REMOTE}:${REMOTE_PACKAGE}" 2>&1 | tee -a "$LOG_FILE"
log "上传完成: ${REMOTE}:${REMOTE_PACKAGE}"

log "==> 警告：将清空并覆盖活动站点目录（hidden .user.ini/.htaccess 保留）；本脚本不提供原子切换或自动回滚"
log "==> 解压覆盖站点目录"
remote "sudo bash -s" <<EOF 2>&1 | tee -a "$LOG_FILE"
set -euo pipefail
SITE='$REMOTE_PATH'
PKG='$REMOTE_PACKAGE'
DEPLOY_USER='$REMOTE_USER'
OWNER='$SITE_OWNER'
GROUP='$SITE_GROUP'

find "\$SITE" -mindepth 1 \\
  ! -name '.user.ini' \\
  ! -name '.htaccess' \\
  -exec rm -rf {} + 2>/dev/null || true

tar -xzf "\$PKG" -C "\$SITE"

chown -R "\$OWNER:\$GROUP" "\$SITE" || true
chmod -R u+rwX,g+rwX "\$SITE" || true

if command -v setfacl >/dev/null 2>&1; then
  setfacl -R -m "u:\${DEPLOY_USER}:rwx" "\$SITE" || true
  setfacl -R -d -m "u:\${DEPLOY_USER}:rwx" "\$SITE" || true
fi

if [[ -f "\$SITE/.user.ini" ]]; then
  chown root:root "\$SITE/.user.ini" || true
  chmod 644 "\$SITE/.user.ini" || true
fi

rm -f "\$PKG"
echo "REMOTE_FILES"
ls -la "\$SITE"
EOF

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
HAS_ASSETS_TEXT="$(echo "$REMOTE_CHECK" | sed -n '3p' | tr -d '\r')"
HAS_ASSETS_DIR="$(echo "$REMOTE_CHECK" | sed -n '4p' | tr -d '\r')"

log "远程 index.html 大小: $REMOTE_SIZE"
log "包含 vue-elite-ui: $HAS_TITLE"
log "包含 assets 文本: $HAS_ASSETS_TEXT"
log "存在 assets 目录: $HAS_ASSETS_DIR"

if [[ "$REMOTE_SIZE" -lt 2000 || "$HAS_TITLE" != "True" || "$HAS_ASSETS_DIR" != "True" ]]; then
  log "部署校验失败: 远程仍可能是宝塔默认页或上传不完整"
  exit 1
fi

log "==> 部署成功: $SITE_URL"
log "==> 权限已授权给用户: $REMOTE_USER (ACL + $SITE_GROUP 组)"
log "==== 部署结束 ===="

