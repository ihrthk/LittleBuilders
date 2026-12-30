#!/bin/bash
# ============================================
# Mac 版启动器：在访达里双击这个文件，就能在家里 Wi-Fi 上开玩
# 电脑打开 http://localhost:8080 ，iPad 用 Safari 打开窗口里显示的地址
# ============================================

cd "$(dirname "$0")" || exit 1

# ----------------------------------------
# 先检查运行条件，缺什么直接说清楚，不甩一堆报错
# ----------------------------------------
if ! command -v python3 >/dev/null 2>&1; then
  echo "没有找到 python3。"
  echo "请先安装：在终端执行 xcode-select --install，装完后重新双击本文件。"
  echo
  read -r -p "按回车键关闭窗口。"
  exit 1
fi

if [ -x /usr/bin/xcode-select ] && ! /usr/bin/xcode-select -p >/dev/null 2>&1; then
  echo "这台 Mac 还没装「命令行开发者工具」，python3 现在还不能用。"
  echo "在终端执行 xcode-select --install，按提示装完后重新双击本文件。"
  echo
  read -r -p "按回车键关闭窗口。"
  exit 1
fi

if [ ! -f dist/index.html ]; then
  echo "还没有构建出游戏文件（缺 dist/index.html）。"
  echo "请在项目目录执行一次："
  echo "    pnpm install && pnpm build"
  echo
  read -r -p "按回车键关闭窗口。"
  exit 1
fi

# ----------------------------------------
# 启动。想换端口就在这里改，例如在最后加上 --port 8090
# ----------------------------------------
echo "正在启动，第一次可能弹出「是否允许 python3 接受传入网络连接」，点「允许」iPad 才能连上。"
echo
python3 serve.py "$@"
status=$?

echo
if [ "$status" -ne 0 ] && [ "$status" -ne 130 ]; then
  echo "启动没有成功，看上面的提示。"
else
  echo "服务器已停止。"
fi
read -r -p "按回车键关闭窗口。"
