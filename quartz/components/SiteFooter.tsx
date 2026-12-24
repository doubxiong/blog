import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

const SiteFooter: QuartzComponent = (_props: QuartzComponentProps) => {
  const year = new Date().getFullYear()
  return (
    <footer class="site-foot">
      <div class="site-wrap foot-inner">
        <span class="foot-left">© {year} <a class="foot-author" href="/author">云秋雁</a> · Doub Vaelin</span>
        <span class="foot-right">
          <a href="/about">关于我</a>
          <a href="/index.xml">RSS</a>
          <a href="#" class="to-top">
            回页首 ↑
          </a>
        </span>
      </div>
    </footer>
  )
}

SiteFooter.afterDOMLoaded = `
(() => {
  const top = document.querySelector(".to-top")
  if (!top || top.dataset.bound) return
  top.dataset.bound = "1"
  top.addEventListener("click", (e) => {
    e.preventDefault()
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })
  })
})()
`

export default (() => SiteFooter) satisfies QuartzComponentConstructor
