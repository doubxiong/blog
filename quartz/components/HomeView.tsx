import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { findPost, getPosts } from "./postIndex"
import { visibleTags } from "./tagRegistry"

const PICKS = [
  {
    no: "01",
    kicker: "人间闲话",
    title: "最近在忙什么",
    date: "2026.09.20",
    quote:
      "我以前觉得「最近在忙什么」是一个十分安全的开场白。后来发觉这句话有个小小的毛病，得忙。",
  },
  {
    no: "02",
    kicker: "关于我",
    title: "刻舟",
    date: "2026.11.27",
    quote: "那么十月六号那天晚上，我出了地铁站，一路上等的究竟是哪一场演唱会的后劲呢？",
  },
  {
    no: "03",
    kicker: "寓言",
    title: "两棵树",
    date: "2026.12.16",
    quote: "大暑最热的那几天过去以后，山谷里有一个傍晚，风出奇地好。",
  },
]

const shuffleIcon = (
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
    <path d="M4 7h3.2c1.6 0 2.4.8 3.4 2.2l2.8 4c1 1.4 1.8 2.2 3.4 2.2H20" />
    <path d="M4 17h3.2c1.6 0 2.4-.8 3.4-2.2" />
    <path d="M17 4.6 20 7.4 17 10" />
    <path d="M17 13.4 20 16.2 17 19" />
  </svg>
)

const HomeView: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
  if ((fileData.slug ?? "") !== "index") return null

  const posts = getPosts(allFiles)
  const pool = posts.map((p) => p.href).join("|")
  const recent = posts.slice(0, 4)
  const epigraph = findPost(posts, "蜀中来客")

  return (
    <div class="home" data-pool={pool}>
      <section class="hero site-wrap">
        <div class="hero-copy">
          <h1>我的喜悲请你忽略不计</h1>
          <p class="lede">
            从一个懵懂无知的矫情少年，
            <br />
            成长为一个懵懂无知矫情的青年。
          </p>
          <a class="about-link" href="/author">
            名字换过几次，没换过人。
            <span class="arw" aria-hidden="true">
              →
            </span>
          </a>
        </div>
        {/* 2026-12-21 性能：hero 两张水墨 wash 是装饰，给低优先级；暗色那张默认不可见，lazy 让浅色主题不用付它的流量 */}
        <img
          class="wash wash-day"
          src="/static/day.webp"
          alt=""
          aria-hidden="true"
          decoding="async"
          fetchpriority="low"
        />
        <img
          class="wash wash-night"
          src="/static/night.webp"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          fetchpriority="low"
        />
      </section>

      <section class="picks-block site-wrap">
        <div class="sec-head">
          <h2>初次见面</h2>
          <span class="rule" />
          <a class="shuffle" href="#" data-random>
            {shuffleIcon}
            随便翻一篇
          </a>
        </div>
        <div class="picks">
          {PICKS.map((p) => {
            const post = findPost(posts, p.title, p.date)
            return (
              <a class="pick" href={post?.href ?? "/"}>
                <div class="pick-top">
                  <span class="pick-no">{p.no}</span>
                  <span class="pick-kicker">{p.kicker}</span>
                </div>
                <h3>{p.title}</h3>
                <p>{p.quote}</p>
                <span class="pick-date">
                  {p.date}
                  <span class="arw" aria-hidden="true">
                    →
                  </span>
                </span>
              </a>
            )
          })}
        </div>
      </section>

      <section class="recent site-wrap">
        <div class="sec-head">
          <h2>近几篇</h2>
          <span class="rule" />
          <a class="all-link" href={`/${encodeURI("全部文章")}`}>
            全部 {posts.length} 篇 →
          </a>
        </div>
        <div class="post-rows">
          {recent.map((p) => (
            <a class="post-row" href={p.href}>
              <span class="post-date">{p.dateText}</span>
              <h3>{p.title}</h3>
              <span class="post-tag">{visibleTags(p.tagList)[0] ?? ""}</span>
              <span class="post-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          ))}
        </div>
        <a class="epigraph" href={epigraph?.href ?? `/${encodeURI("全部文章")}`}>
          <span class="epi-text">如今我们同饮免费苦荞茶水，杯子不曾碰在一起。</span>
          <span class="epi-src">《蜀中来客》　2021</span>
        </a>
      </section>
    </div>
  )
}

HomeView.afterDOMLoaded = `
(() => {
  const root = document.querySelector(".home")
  if (!root || root.dataset.bound) return
  root.dataset.bound = "1"
  const pool = (root.dataset.pool || "").split("|").filter(Boolean)
  const go = (e) => {
    const t = e.target.closest("[data-random]")
    if (!t) return
    e.preventDefault()
    const here = location.pathname
    const choices = pool.filter((h) => h !== here)
    if (!choices.length) return
    location.href = choices[Math.floor(Math.random() * choices.length)]
  }
  root.addEventListener("click", go)
})()
`

export default (() => HomeView) satisfies QuartzComponentConstructor
