import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

// 2026-12-16 接入自建 Artalk 评论（服务跑在 mini，隧道 comments.doub.cc.cd）。
// 为什么不用 giscus：本站要的是「不注册也能留言」，giscus 要 GitHub 账号。
// 归属地：服务端只认 CF-Connecting-IP，展示 disc 化的省份，真实 IP 只进审核后台。
const SERVER = "https://comments.doub.cc.cd"
const SITE = "云秋雁"

export default (() => {
  const Artalk: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
    const slug = fileData.slug ?? ""
    // 只在「刻舟」下的文章页出现，列表页、首页、关于页都不挂
    if (!slug.startsWith("刻舟/") || slug.endsWith("/index")) {
      return null
    }
    const pageKey = "/" + slug
    const pageTitle = String(fileData.frontmatter?.title ?? "")

    const init = `
(function(){
  var tries = 0;
  function boot(){
    if(!document.getElementById('artalk-comments')) return;
    if(!window.Artalk){ if(tries++ > 150) return; return setTimeout(boot, 60); }
    window.Artalk.init({
      el: '#artalk-comments',
      pageKey: ${JSON.stringify(pageKey)},
      pageTitle: ${JSON.stringify(pageTitle)},
      site: ${JSON.stringify(SITE)},
      server: ${JSON.stringify(SERVER)},
      darkMode: 'auto',
      useBackendConf: true
    });
  }
  boot();
})();`

    return (
      <div class="artalk-block">
        <h2 class="artalk-head">说点什么</h2>
        <div id="artalk-comments" />
        <link rel="stylesheet" href={`${SERVER}/dist/Artalk.css`} />
        <script src={`${SERVER}/dist/Artalk.js`} defer />
        <script dangerouslySetInnerHTML={{ __html: init }} />
      </div>
    )
  }

  return Artalk
}) satisfies QuartzComponentConstructor
