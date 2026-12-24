import { i18n } from "../i18n"
import { FullSlug, getFileExtension, joinSegments, pathToRoot } from "../util/path"
import { CSSResourceToStyleElement, JSResourceToScriptElement } from "../util/resources"
import { googleFontHref, googleFontSubsetHref } from "../util/theme"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { unescapeHTML } from "../util/escape"
import { CustomOgImagesEmitterName } from "../plugins/emitters/ogImage"
export default (() => {
  const Head: QuartzComponent = ({
    cfg,
    fileData,
    externalResources,
    ctx,
  }: QuartzComponentProps) => {
    const titleSuffix = cfg.pageTitleSuffix ?? ""
    const title =
      (fileData.frontmatter?.title ?? i18n(cfg.locale).propertyDefaults.title) + titleSuffix
    const description =
      fileData.frontmatter?.socialDescription ??
      fileData.frontmatter?.description ??
      unescapeHTML(fileData.description?.trim() ?? i18n(cfg.locale).propertyDefaults.description)

    const { css, js, additionalHead } = externalResources

    const url = new URL(`https://${cfg.baseUrl ?? "example.com"}`)
    const path = url.pathname as FullSlug
    const baseDir = fileData.slug === "404" ? path : pathToRoot(fileData.slug!)
    const iconPath = joinSegments(baseDir, "static/icon.png")

    // Url of current page
    const socialUrl =
      fileData.slug === "404" ? url.toString() : joinSegments(url.toString(), fileData.slug!)

    const usesCustomOgImage = ctx.cfg.plugins.emitters.some(
      (e) => e.name === CustomOgImagesEmitterName,
    )
    const ogImageDefaultPath = `https://${cfg.baseUrl}/static/og-image.png`

    return (
      <head>
        <title>{title}</title>
        <meta charSet="utf-8" />
        {cfg.theme.cdnCaching && cfg.theme.fontOrigin === "googleFonts" && (
          <>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" />
            <link rel="stylesheet" href={googleFontHref(cfg.theme)} />
            {cfg.theme.typography.title && (
              <link rel="stylesheet" href={googleFontSubsetHref(cfg.theme, cfg.pageTitle)} />
            )}
          </>
        )}
        {/* 2026-12-21：KaTeX 的 CSS / copy-tex 改为按需——只有页面上真的渲染出 .katex 元素才去加载，
            无公式页面不再付 jsDelivr 的连接与 2.8KB CSS。原先这里是 jsdelivr 的 preconnect，也一并去掉。 */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){function go(){if(!document.querySelector(".katex")||window.__katexInjected)return;window.__katexInjected=1;var l=document.createElement("link");l.rel="stylesheet";l.href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css";document.head.appendChild(l);var s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/copy-tex.min.js";s.defer=true;document.head.appendChild(s);}if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",go,{once:true});}else{go();}})();`,
          }}
        />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />

        <meta name="og:site_name" content={cfg.pageTitle}></meta>
        <meta property="og:title" content={title} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta property="og:description" content={description} />
        <meta property="og:image:alt" content={description} />

        {!usesCustomOgImage && (
          <>
            <meta property="og:image" content={ogImageDefaultPath} />
            <meta property="og:image:url" content={ogImageDefaultPath} />
            <meta name="twitter:image" content={ogImageDefaultPath} />
            <meta
              property="og:image:type"
              content={`image/${getFileExtension(ogImageDefaultPath) ?? "png"}`}
            />
          </>
        )}

        {cfg.baseUrl && (
          <>
            <meta property="twitter:domain" content={cfg.baseUrl}></meta>
            <meta property="og:url" content={socialUrl}></meta>
            <meta property="twitter:url" content={socialUrl}></meta>
          </>
        )}

        {/* 2026-12-24 作者页：给它一个独立的 canonical，免得哪天页面在别处被引用时认错源头。
            其它页面保持原样，不动它们已有的 head。 */}
        {fileData.slug === "author" && <link rel="canonical" href={socialUrl} />}

        <link rel="icon" href={iconPath} />
        <meta name="description" content={description} />
        <meta name="generator" content="Quartz" />
        {/* 2026-12-21 性能：三处统计（CF Web Analytics / Umami / 自建明细）原来在 head 里直接 defer 拉取，
            首屏要为三个境外/自建域名各排一次连接。改为页面 load 后再注入——load 已在首屏之后，
            访客记录几乎不受影响，但首屏不再等它们。token 与 website id 保持原值。 */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){
              // 2026-12-24 自有设备豁免：任一设备访问一次 /?nostats 就永久不再注入统计，
              // /?nostats=0 撤销。umami 不存原始 IP，事后无法把自己从数据里认出来，
              // 因此只能从源头断：作者自己的 Mac / iPhone / K70 不再产生任何会话。
              try{
                // 2026-12-24 UA 规则：机型串认得出的自有设备，不依赖任何本地存储，直接从源头断。
                // 清单与 v.doub.cc.cd 的 blog_visits Worker 的 SELF_UA 保持一致。
                if(/23113RKC6C/i.test(navigator.userAgent||"")){window.__statsOptOut=1;return;}
                var q=location.search||"";
                if(/[?&]nostats=0(&|$)/.test(q)){localStorage.removeItem("doub-nostats");}
                else if(/[?&]nostats(=|&|$)/.test(q)){localStorage.setItem("doub-nostats","1");}
                if(localStorage.getItem("doub-nostats")==="1"){window.__statsOptOut=1;return;}
              }catch(e){}
              function add(src,attrs){var s=document.createElement("script");s.src=src;s.defer=true;for(var k in attrs){s.setAttribute(k,attrs[k]);}document.head.appendChild(s);}function go(){if(window.__statsInjected)return;window.__statsInjected=1;add("https://static.cloudflareinsights.com/beacon.min.js",{"data-cf-beacon":"{\\"token\\":\\"c37cea6a59434475984acf248365adb2\\"}"});add("https://stats.doub.cc.cd/script.js",{"data-website-id":"6b383664-d072-4bd5-be05-d8a0c9ea6deb"});add("https://v.doub.cc.cd/b.js",{});}if(document.readyState==="complete"){setTimeout(go,0);}else{window.addEventListener("load",function(){setTimeout(go,0);},{once:true});}})();`,
          }}
        />

        {css.map((resource) => CSSResourceToStyleElement(resource, true))}
        {js
          .filter((resource) => resource.loadTime === "beforeDOMReady")
          .map((res) => JSResourceToScriptElement(res, true))}
        {additionalHead.map((resource) => {
          if (typeof resource === "function") {
            return resource(fileData)
          } else {
            return resource
          }
        })}
      </head>
    )
  }

  return Head
}) satisfies QuartzComponentConstructor
