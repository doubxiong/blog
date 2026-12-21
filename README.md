# Quartz v4

## 搜索引擎收录（本仓库的运维约定）

- **IndexNow 密钥**：`quartz/static/_root/c42da224ca14d064ac499a494ff8ad93.txt`，文件名与文件内容必须**完全一致**（这是 IndexNow 的校验方式；2026-12-16 首次放置时两者不一致，导致密钥无效、提交被拒）。`_root/` 下的文件会被 `.github/workflows/deploy.yaml` 的「Copy root-level static files」步骤复制到站点根目录，所以它在 `https://blog.doub.cc.cd/<key>.txt` 可直接访问。
- **重新提交全部文章**（改了内容或新增文章后跑一次）：
  ```bash
  KEY=c42da224ca14d064ac499a494ff8ad93
  python3 - "$KEY" <<'PY'
  import json,sys,re,urllib.request
  key=sys.argv[1]
  urls=re.findall(r'<loc>(.*?)</loc>',
    urllib.request.urlopen("https://blog.doub.cc.cd/sitemap.xml",timeout=25).read().decode())
  body=json.dumps({"host":"blog.doub.cc.cd","key":key,
    "keyLocation":f"https://blog.doub.cc.cd/{key}.txt","urlList":urls}).encode()
  print(urllib.request.urlopen(urllib.request.Request("https://api.indexnow.org/indexnow",
    data=body,headers={"Content-Type":"application/json; charset=utf-8"}),timeout=30).status)
  PY
  ```
  返回 `202` 即被受理；IndexNow 覆盖 Bing / Yandex / Seznam / Naver，**不覆盖 Google 和百度**。
- **Google / 百度**：两家都不认 IndexNow，只能走各自站长平台（Google Search Console、百度搜索资源平台）。站点是 GitHub Pages（无备案），百度收录基本拿不到，别在这上面花时间。

> “[One] who works with the door open gets all kinds of interruptions, but [they] also occasionally gets clues as to what the world is and what might be important.” — Richard Hamming

Quartz is a set of tools that helps you publish your [digital garden](https://jzhao.xyz/posts/networked-thought) and notes as a website for free.

🔗 Read the documentation and get started: https://quartz.jzhao.xyz/

[Join the Discord Community](https://discord.gg/cRFFHYye7t)

## Sponsors

<p align="center">
  <a href="https://github.com/sponsors/jackyzha0">
    <img src="https://cdn.jsdelivr.net/gh/jackyzha0/jackyzha0/sponsorkit/sponsors.svg" />
  </a>
</p>
