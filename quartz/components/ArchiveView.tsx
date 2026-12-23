import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { getPosts, postsByYear } from "./postIndex"
import { collectTags, visibleTags } from "./tagRegistry"

const ArchiveView: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
  if ((fileData.slug ?? "") !== "全部文章") return null

  const posts = getPosts(allFiles)
  const groups = postsByYear(posts)

  return (
    <div class="archive">
      <div class="page-head">
        <h1>全部文章</h1>
        <span class="page-count">{posts.length}篇</span>
      </div>

      <div class="filters" role="group" aria-label="分类筛选">
        <button class="chip on" data-tag="全部" type="button">
          全部
        </button>
        {collectTags(posts).map((t) => (
          <button class="chip" data-tag={t.tag} type="button">
            {t.tag}
          </button>
        ))}
      </div>

      {groups.map((g) => (
        <section class="year-block" data-year={g.year}>
          <h2 class="year">
            <span>{g.year}</span>
            <span class="rule" />
          </h2>
          {g.items.map((p) => (
            <a class="arc-row" href={p.href} data-tags={p.tagList.join(" ")}>
              <span class="arc-date">{p.md}</span>
              <span class="arc-title">{p.title}</span>
              <span class="arc-tags">{visibleTags(p.tagList).join(" · ")}</span>
              <span class="arc-arrow" aria-hidden="true">
                →
              </span>
            </a>
          ))}
        </section>
      ))}
    </div>
  )
}

ArchiveView.afterDOMLoaded = `
(() => {
  const root = document.querySelector(".archive")
  if (!root || root.dataset.bound) return
  root.dataset.bound = "1"
  const chips = Array.from(root.querySelectorAll(".chip"))
  const rows = Array.from(root.querySelectorAll(".arc-row"))
  const blocks = Array.from(root.querySelectorAll(".year-block"))
  const countEl = root.querySelector(".page-count")
  const totalText = countEl ? countEl.textContent : ""

  const current = () => {
    const h = decodeURIComponent(location.hash.replace(/^#/, ""))
    return h && h !== "全部" ? h : "全部"
  }

  // 注意：不能用 r.hidden —— .arc-row 的 display:grid 会盖掉浏览器默认的 [hidden]{display:none}，
  // 结果是标签筛选只折叠了年份标题、行本身仍全量显示。这里统一用行内 display 控制。
  const apply = (tag) => {
    chips.forEach((c) => c.classList.toggle("on", c.dataset.tag === tag))
    let shown = 0
    rows.forEach((r) => {
      const tags = (r.dataset.tags || "").split(" ").filter(Boolean)
      const vis = tag === "全部" || tags.includes(tag)
      r.style.display = vis ? "" : "none"
      if (vis) shown += 1
    })
    blocks.forEach((b) => {
      const any = Array.from(b.querySelectorAll(".arc-row")).some((r) => r.style.display !== "none")
      b.style.display = any ? "" : "none"
    })
    if (countEl) countEl.textContent = tag === "全部" ? totalText : shown + "篇"
    root.dataset.tag = tag
  }

  chips.forEach((c) => {
    c.addEventListener("click", () => {
      const tag = c.dataset.tag
      if (tag === "全部") {
        history.pushState(null, "", location.pathname + location.search)
        apply("全部")
      } else {
        location.hash = encodeURIComponent(tag)
      }
    })
  })

  window.addEventListener("hashchange", () => apply(current()))
  apply(current())
})()
`

export default (() => ArchiveView) satisfies QuartzComponentConstructor
