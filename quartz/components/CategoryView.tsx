import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { getPosts } from "./postIndex"
import {
  DIMENSIONS,
  READING_ROUTES,
  TagDimension,
  TagStat,
  collectTags,
  visibleTags,
} from "./tagRegistry"

/**
 * 分类页（/分类）—— 2026-12-23 三维重构。
 *
 * 从上到下：标题、人工阅读路线、三维筛选（同维度单选、跨维度 AND）、搜索、文章列表。
 * 服务工作端渲染全部行，筛选与搜索在客户端做；状态写进 URL 查询参数（s/w/f/q），
 * 因此刷新、分享、浏览器前进后退都能还原同一屏。
 */
const CategoryView: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
  if ((fileData.slug ?? "") !== "分类") return null

  const posts = getPosts(allFiles)
  const stats = collectTags(posts)
  const postsBySlug = new Map(posts.map((p) => [p.slug, p]))

  const byDim = (dim: TagDimension): TagStat[] => stats.filter((t) => t.dim === dim)

  return (
    <div class="cats" data-total={String(posts.length)}>
      <div class="page-head">
        <h1>挑一篇读</h1>
      </div>
      <p class="cats-intro">也可以从那年看不清许嵩的脸，一直读到七年以后。</p>

      <details class="read-routes" open>
        <summary>
          <span class="rr-head">顺着一句话往下读</span>
        </summary>
        <div class="rr-list">
          {READING_ROUTES.map((route) => {
            const items = route.slugs
              .map((s) => postsBySlug.get(s))
              .filter((p): p is NonNullable<typeof p> => Boolean(p))
            if (items.length < 2) return null
            return (
              <div class="rr-route">
                <p class="rr-title">{route.title}</p>
                <p class="rr-chain">
                  {items.map((p, i) => (
                    <>
                      {i > 0 && (
                        <span class="rr-arw" aria-hidden="true">
                          →
                        </span>
                      )}
                      <a class="rr-link" href={p.href}>
                        {p.title}
                      </a>
                    </>
                  ))}
                </p>
              </div>
            )
          })}
        </div>
      </details>

      <section class="cat-filters" aria-label="分类筛选">
        {DIMENSIONS.map((d) => (
          <div class="cf-row" data-dim={d.key}>
            <span class="cf-label">{d.label}</span>
            <div class="cf-chips">
              {byDim(d.key).map((t) => (
                <button
                  class="chip"
                  type="button"
                  data-dim={t.dim}
                  data-tag={t.tag}
                  data-desc={t.desc}
                  aria-pressed="false"
                >
                  {t.tag}
                  <span class="cf-n">{t.count}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>

      <div class="cf-bar">
        <input
          class="cf-search"
          type="search"
          placeholder="搜标题或年份"
          aria-label="搜索标题或年份"
        />
        <span class="cf-count">共 {posts.length} 篇</span>
        <button class="cf-clear" type="button" hidden>
          清除筛选
        </button>
      </div>

      <div class="cf-desc" hidden />

      <div class="cat-list">
        {posts.map((p) => (
          <a
            class="arc-row"
            href={p.href}
            data-tags={p.tagList.join(" ")}
            data-title={p.title}
            data-year={p.year}
          >
            <span class="arc-date">{p.dateText}</span>
            <span class="arc-title">{p.title}</span>
            <span class="arc-tags">{visibleTags(p.tagList).join(" · ")}</span>
            <span class="arc-arrow" aria-hidden="true">
              →
            </span>
          </a>
        ))}
      </div>

      <p class="cat-empty" hidden>
        没有同时符合这些条件的文章。
      </p>
    </div>
  )
}

CategoryView.afterDOMLoaded = `
(() => {
  const root = document.querySelector(".cats")
  if (!root || root.dataset.bound) return
  root.dataset.bound = "1"

  const chips = Array.from(root.querySelectorAll(".chip"))
  const rows = Array.from(root.querySelectorAll(".cat-list .arc-row"))
  const search = root.querySelector(".cf-search")
  const countEl = root.querySelector(".cf-count")
  const clearBtn = root.querySelector(".cf-clear")
  const emptyEl = root.querySelector(".cat-empty")
  const descEl = root.querySelector(".cf-desc")
  const total = Number(root.dataset.total || rows.length)
  const PARAMS = { series: "s", topic: "w", form: "f" }
  const DIMS = ["series", "topic", "form"]

  const state = { series: "", topic: "", form: "", q: "" }

  const readURL = () => {
    const p = new URLSearchParams(location.search)
    state.series = p.get(PARAMS.series) || ""
    state.topic = p.get(PARAMS.topic) || ""
    state.form = p.get(PARAMS.form) || ""
    state.q = p.get("q") || ""
  }

  const writeURL = (push) => {
    const p = new URLSearchParams(location.search)
    DIMS.forEach((d) => {
      const v = state[d]
      if (v) p.set(PARAMS[d], v)
      else p.delete(PARAMS[d])
    })
    if (state.q) p.set("q", state.q)
    else p.delete("q")
    const qs = p.toString()
    const url = location.pathname + (qs ? "?" + qs : "")
    if (push) history.pushState({ cats: true }, "", url)
    else history.replaceState({ cats: true }, "", url)
  }

  const matches = (r) => {
    const tags = (r.dataset.tags || "").split(" ").filter(Boolean)
    for (const d of DIMS) {
      const want = state[d]
      if (want && !tags.includes(want)) return false
    }
    const q = state.q.trim().toLowerCase()
    if (q) {
      const hay = ((r.dataset.title || "") + " " + (r.dataset.year || "")).toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  }

  const apply = () => {
    chips.forEach((c) => {
      const on = state[c.dataset.dim] === c.dataset.tag
      c.classList.toggle("on", on)
      c.setAttribute("aria-pressed", on ? "true" : "false")
    })

    let shown = 0
    rows.forEach((r) => {
      const vis = matches(r)
      r.style.display = vis ? "" : "none"
      if (vis) shown += 1
    })

    const filtered = DIMS.some((d) => state[d]) || state.q.trim() !== ""
    if (countEl) countEl.textContent = filtered ? shown + " 篇（共 " + total + " 篇）" : "共 " + total + " 篇"
    if (clearBtn) clearBtn.hidden = !filtered
    if (emptyEl) emptyEl.hidden = !(filtered && shown === 0)

    if (descEl) {
      const picked = chips.filter((c) => c.classList.contains("on"))
      descEl.textContent = ""
      picked.forEach((c) => {
        const line = document.createElement("span")
        line.className = "cf-desc-line"
        const name = document.createElement("b")
        name.textContent = c.dataset.tag
        line.appendChild(name)
        line.appendChild(document.createTextNode("　" + (c.dataset.desc || "")))
        descEl.appendChild(line)
      })
      descEl.hidden = picked.length === 0
    }

    if (search && search.value !== state.q) search.value = state.q
  }

  chips.forEach((c) => {
    c.addEventListener("click", () => {
      const d = c.dataset.dim
      state[d] = state[d] === c.dataset.tag ? "" : c.dataset.tag
      writeURL(true)
      apply()
    })
  })

  let timer = null
  if (search) {
    search.addEventListener("input", () => {
      state.q = search.value
      apply()
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => writeURL(false), 200)
    })
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      DIMS.forEach((d) => (state[d] = ""))
      state.q = ""
      writeURL(true)
      apply()
    })
  }

  window.addEventListener("popstate", () => {
    readURL()
    apply()
  })

  readURL()
  apply()
})()
`

export default (() => CategoryView) satisfies QuartzComponentConstructor
