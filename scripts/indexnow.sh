#!/usr/bin/env bash
# 把博客的网址主动推送给 IndexNow（必应 / Yandex / Seznam / Naver 共用端点）。
# 用法：
#   scripts/indexnow.sh              # 提交 sitemap 里的全部网址
#   scripts/indexnow.sh <url> [...]  # 只提交指定网址
# 依据：IndexNow 要求站点根目录存在与 key 同名的 .txt 文件，内容即 key。
set -euo pipefail

HOST="blog.doub.cc.cd"
KEY="23b92d11c7af68a1c4e246fcd36af9807ef2db13"
KEY_LOCATION="https://${HOST}/static/${KEY}.txt"   # 根目录留空给第三方站点验证
ENDPOINT="https://api.indexnow.org/indexnow"

urls=()
if [ "$#" -gt 0 ]; then
  urls=("$@")
else
  while IFS= read -r u; do
    [ -n "$u" ] && urls+=("$u")
  done < <(curl -sS --max-time 30 "https://${HOST}/sitemap.xml" \
             | grep -o '<loc>[^<]*</loc>' | sed 's#<loc>##; s#</loc>##')
fi

if [ "${#urls[@]}" -eq 0 ]; then
  echo "没有可提交的网址" >&2
  exit 1
fi

payload=$(mktemp)
trap 'rm -f "$payload"' EXIT
{
  printf '{"host":"%s","key":"%s","keyLocation":"%s","urlList":[' "$HOST" "$KEY" "$KEY_LOCATION"
  first=1
  for u in "${urls[@]}"; do
    [ "$first" -eq 1 ] || printf ','
    first=0
    printf '"%s"' "$u"
  done
  printf ']}'
} > "$payload"

code=$(curl -sS -o /dev/null -w '%{http_code}' --max-time 60 \
  -X POST "$ENDPOINT" \
  -H 'Content-Type: application/json; charset=utf-8' \
  --data-binary @"$payload")

echo "提交 ${#urls[@]} 个网址，IndexNow 返回 HTTP ${code}"
# 200/202 表示已接收；4xx 通常是 key 文件不可访问或 URL 不属于该 host。
[ "$code" = "200" ] || [ "$code" = "202" ]
