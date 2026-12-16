import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { getPosts } from "./postIndex"

const iconShuffle = (
  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
    <path d="M4 7h3.2c1.6 0 2.4.8 3.4 2.2l2.8 4c1 1.4 1.8 2.2 3.4 2.2H20" />
    <path d="M4 17h3.2c1.6 0 2.4-.8 3.4-2.2" />
    <path d="M17 4.6 20 7.4 17 10" />
    <path d="M17 13.4 20 16.2 17 19" />
  </svg>
)

// 阅读页顶部：返回全部文章 / 字号 / 随机一篇，另附 2px 阅读进度条
const ReadTools: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
  const slug = fileData.slug ?? ""
  if (!slug.startsWith("刻舟/") || slug.endsWith("/index")) return null

  const posts = getPosts(allFiles)
  const pool = posts.map((p) => p.href).join("|")

  return (
    <div class="read-tools" data-pool={pool} data-current={"/" + slug}>
      <div class="progress" aria-hidden="true">
        <span class="progress-bar" />
      </div>
      <a class="rt-back" href={`/${encodeURI("全部文章")}`}>
        ← 全部文章
      </a>
      <div class="rt-right">
        <button class="rt-font" data-delta="-1" type="button" aria-label="字号缩小">
          小
        </button>
        <button class="rt-font" data-delta="1" type="button" aria-label="字号放大">
          大
        </button>
        <a class="rt-random" href="#" data-random aria-label="随机读一篇">
          {iconShuffle}
        </a>
      </div>
    </div>
  )
}

ReadTools.afterDOMLoaded = `
(() => {
  const root = document.querySelector(".read-tools")
  if (root && !root.dataset.bound) {
    root.dataset.bound = "1"
    const pool = (root.dataset.pool || "").split("|").filter(Boolean)
    const here = root.dataset.current || location.pathname

    let offset = 0
    try { offset = parseInt(localStorage.getItem("read-size") || "0", 10) || 0 } catch (e) {}
    if (offset < -2) offset = -2
    if (offset > 5) offset = 5
    const applySize = () => {
      const base = window.innerWidth <= 650 ? 18 : 19
      document.documentElement.style.setProperty("--read", base + offset + "px")
    }
    applySize()

    root.addEventListener("click", (e) => {
      const f = e.target.closest(".rt-font")
      if (f) {
        offset = Math.max(-2, Math.min(5, offset + parseInt(f.dataset.delta, 10)))
        try { localStorage.setItem("read-size", String(offset)) } catch (err) {}
        applySize()
        return
      }
      const r = e.target.closest("[data-random]")
      if (r) {
        e.preventDefault()
        const choices = pool.filter((h) => h !== here)
        if (choices.length) location.href = choices[Math.floor(Math.random() * choices.length)]
      }
    })

    const bar = root.querySelector(".progress-bar")
    const onScroll = () => {
      const h = document.documentElement
      const total = h.scrollHeight - h.clientHeight
      const p = total > 0 ? Math.min(1, Math.max(0, h.scrollTop / total)) : 0
      if (bar) bar.style.width = (p * 100).toFixed(2) + "%"
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", () => {
      applySize()
      onScroll()
    })
    onScroll()
  }
})()
`

export default (() => ReadTools) satisfies QuartzComponentConstructor
