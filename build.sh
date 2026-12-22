#!/bin/sh
# Gắn mã phiên bản mới trước mỗi lần đẩy web: sh build.sh
V=$(date +%Y%m%d%H%M%S)
sed -i "s/var B='[^']*'/var B='$V'/" index.html
sed -i "s/chat\.js?v=[^\"]*/chat.js?v=$V/" index.html
printf '{"v":"%s"}\n' "$V" > version.json
echo "$V"
