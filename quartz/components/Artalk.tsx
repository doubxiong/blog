import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

// 2026-12-16 接入自建 Artalk 评论（服务跑在 mini，隧道 comments.doub.cc.cd）。
// 为什么不用 giscus：本站要的是「不注册也能留言」，giscus 要 GitHub 账号。
// 归属地：服务端只认 CF-Connecting-IP，前台显示不带 IP 的省份，真实 IP 只进审核后台。
const SERVER = "https://comments.doub.cc.cd"
const SITE = "云秋雁"

const STYLE = `
.artalk-block { margin: 2.6rem 0 1.6rem; padding-top: 1.4rem; border-top: 1px solid var(--lightgray); }
.artalk-head { font-size: 1.02rem; letter-spacing: .08em; margin: 0 0 1.1rem; color: var(--darkgray); font-weight: 600; }
.artalk-block .atk-main-editor { border-color: var(--lightgray); }
`

export default (() => {
  const Artalk: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
    const slug = fileData?.slug ?? ""
    // 只在「刻舟」下的文章页出现，列表页、首页、关于页都不挂
    if (!slug.startsWith("刻舟/") || slug.endsWith("/index")) {
      return null
    }
    const pageKey = "/" + slug
    const pageTitle = String(fileData?.frontmatter?.title ?? "")

    const init = `
(function(){
  var tries = 0;
  // 跟本站的开关走，不跟系统走：Quartz 把当前主题写在 <html saved-theme>。
  // 不这样做的话，深色页面里评论框是一块白卡，而列表区又用了浅底深字，互相看不见。
  function isDark(){
    return document.documentElement.getAttribute('saved-theme') === 'dark';
  }
  function boot(){
    if(!document.getElementById('artalk-comments')) return;
    if(!window.Artalk){ if(tries++ > 150) return; return setTimeout(boot, 60); }
    var inst = window.Artalk.init({
      el: '#artalk-comments',
      pageKey: ${JSON.stringify(pageKey)},
      pageTitle: ${JSON.stringify(pageTitle)},
      site: ${JSON.stringify(SITE)},
      server: ${JSON.stringify(SERVER)},
      darkMode: isDark(),
      useBackendConf: true
    });
    // 用户点月亮/太阳时，同步切评论主题
    new MutationObserver(function(){
      if (inst && typeof inst.setDarkMode === 'function') inst.setDarkMode(isDark());
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['saved-theme'] });
  }
  boot();
})();`

    return (
      <div class="artalk-block">
        <h2 class="artalk-head">说点什么</h2>
        <div id="artalk-comments" />
        <style dangerouslySetInnerHTML={{ __html: STYLE }} />
        <link rel="stylesheet" href={`${SERVER}/dist/Artalk.css`} />
        <script src={`${SERVER}/dist/Artalk.js`} defer />
        <script dangerouslySetInnerHTML={{ __html: init }} />
      </div>
    )
  }

  return Artalk
}) satisfies QuartzComponentConstructor
