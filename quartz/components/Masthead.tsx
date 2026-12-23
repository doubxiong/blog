import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

const links = [
  { label: "首页", href: "/", slug: "index" },
  { label: "全部文章", href: `/${encodeURI("全部文章")}`, slug: "全部文章" },
  { label: "分类", href: `/${encodeURI("分类")}`, slug: "分类" },
]

export interface MastheadOptions {
  // 右侧工具位（搜索、明暗切换）。子组件的 css/脚本在这里一并上抛，
  // 否则它们不在 layout 顶层，Quartz 收集不到资源。
  tools?: QuartzComponent[]
}

const MENU_SCRIPT = `
(() => {
  const btn = document.querySelector(".menu-toggle")
  const nav = document.getElementById("mastNav")
  if (!btn || !nav || btn.dataset.bound) return
  btn.dataset.bound = "1"
  const close = () => {
    document.body.classList.remove("menu-open")
    btn.setAttribute("aria-expanded", "false")
  }
  btn.addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open")
    btn.setAttribute("aria-expanded", String(open))
  })
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) close()
  })
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close()
  })
  window.addEventListener("resize", () => {
    if (window.innerWidth > 650) close()
  })

  // Quartz 只内置 Ctrl/Cmd+K，这里补上「/」唤起搜索
  document.addEventListener("keydown", (e) => {
    const el = e.target
    const typing =
      el instanceof HTMLElement && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return
    if (e.key === "/") {
      const btn = document.querySelector(".search-button")
      if (btn) {
        e.preventDefault()
        btn.dispatchEvent(new MouseEvent("click", { bubbles: true }))
      }
    }
  })
})()
`

export default ((opts?: MastheadOptions) => {
  const tools = opts?.tools ?? []

  const Masthead: QuartzComponent = (props: QuartzComponentProps) => {
    const slug = props.fileData.slug ?? ""
    return (
      <header class="mast">
        <div class="mast-inner site-wrap">
          {/* 2026-12-23：页头三个元素各有各的去处。
              云秋雁／Doub Vaelin → 关于页（个人介绍）；刻舟印章 → 栏目扉页。
              此前整块是一个指向 / 的 <a>，印章和「关于」都和「首页」重复。 */}
          <div class="brand">
            <a class="name" href="/about" aria-label="云秋雁 · 关于我">
              云秋雁
            </a>
            <a class="seal" href="/刻舟/" aria-label="刻舟 · 栏目首页" title="刻舟 · 栏目首页">
              刻舟
            </a>
            <a class="en" href="/about" aria-label="Doub Vaelin · 关于我">
              Doub Vaelin
            </a>
          </div>

          <nav class="mast-nav" id="mastNav" aria-label="主导航">
            {links.map((l) => (
              <a href={l.href} class={slug === l.slug ? "on" : undefined}>
                {l.label}
              </a>
            ))}
          </nav>

          <div class="mast-tools">
            {tools.map((Tool) => (
              <Tool {...props} />
            ))}
            <button class="menu-toggle" aria-label="菜单" aria-expanded="false" aria-controls="mastNav">
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                stroke-width="1.65"
                aria-hidden="true"
              >
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </svg>
            </button>
          </div>
        </div>
      </header>
    )
  }

  const collect = (key: "css" | "beforeDOMLoaded" | "afterDOMLoaded") =>
    tools.flatMap((t) => {
      const v = t[key]
      if (!v) return []
      return Array.isArray(v) ? v : [v as string]
    })

  Masthead.css = collect("css")
  Masthead.beforeDOMLoaded = collect("beforeDOMLoaded")
  Masthead.afterDOMLoaded = [...collect("afterDOMLoaded"), MENU_SCRIPT]

  return Masthead
}) satisfies QuartzComponentConstructor<MastheadOptions>
