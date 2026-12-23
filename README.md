# Quartz v4

站点（云秋雁）：<https://blog.doub.cc.cd/> ｜ 随笔与寓言，Quartz v4 生成、Cloudflare Pages 部署。

## 搜索引擎收录（本仓库的运维约定）

- **IndexNow 密钥**：`quartz/static/23b92d11c7af68a1c4e246fcd36af9807ef2db13.txt`，线上地址 `https://blog.doub.cc.cd/static/23b92d11c7af68a1c4e246fcd36af9807ef2db13.txt`（2026-12-23 换钥并移出站点根目录，根目录只剩第三方站点验证文件；脚本用 `keyLocation` 指向该地址）。文件名与文件内容必须**完全一致**。**但 2026-12-23 起该文件不在根目录**：根目录让给第三方站点验证，实测 `api.indexnow.org` 只认根目录密钥（子目录返回 422），故推送暂不可用；要用把该文件挪回 `_root/` 即可（这是 IndexNow 的校验方式；2026-12-16 首次放置时两者不一致，导致密钥无效、提交被拒）。`_root/` 下的文件会被 `.github/workflows/deploy.yaml` 的「Copy root-level static files」步骤复制到站点根目录，所以它在 `https://blog.doub.cc.cd/<key>.txt` 可直接访问。
- **重新提交全部文章**（改了内容或新增文章后跑一次）：
  ```bash
  scripts/indexnow.sh              # sitemap 里的全部网址
  scripts/indexnow.sh <url> [...]  # 只推指定网址（新文发布后更快）
  ```
  返回 `200/202` 即被受理；IndexNow 覆盖 Bing / Yandex / Seznam / Naver，**不覆盖 Google 和百度**。全站只有一个密钥，脚本从 `set -e` 段内的 `KEY` 变量取，改密钥只改这一处。
- **Google / 百度**：两家都不认 IndexNow，只能走各自站长平台（Google Search Console、百度搜索资源平台），且都要账号登录 → 属于需要作者本人参与的动作，机器侧无法代劳。去掉 SPA 后行内链接可被爬（`robots.txt` 明确放行搜索引擎、只拦 AI 训练类 UA），`sitemap.xml` 已提交到 IndexNow。
- **域名现状**：站点已从 GitHub Pages 迁到 Cloudflare Pages，中国大陆可直连访问（不再是「无备案就打不开」）；但 `*.cc.cd` 无 ICP 备案，百度收录仍然偏慢。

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
