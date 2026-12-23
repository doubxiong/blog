// 阅读深度埋点（2026-12-22）
//
// 为什么要有：umami 只记页面浏览，一个"点开就走"和一个"逐字读完"在库里长得一模一样。
// 这个脚本在文章页按正文（article.popover-hint）的可见比例打点，事件名统一叫 read：
//   depth=25 / 50 / 75 / 100  读到该比例时各发一次（载入后 3 秒内不判，避免短文章一进来就 100%）
//   depth=0/10/…/100 + exit=1 离开页面（切标签、关闭、SPA 跳转）时补发一次，记下最大深度与停留秒数
// 每条都带 px（正文高度）与 vp（视口高度）：一屏能看完的文章 depth 天然是 100，
// 只有 px 明显大于 vp 时，"到底"才说明读者真滚过，读数侧靠这两个数剔掉假完成。
// 读数口径（爬虫过滤在 SQL 侧）见 DoubHomeService/services/runtime/umami/blog-views.sh。
// 注意：装了广告拦截的访客两个方向都记不到，这里不做补偿。

type Umami = { track: (name: string, data?: Record<string, string>) => void }
type Pending = { depth: string; secs: string; exit: string; px: string; vp: string }

const BUCKETS = [25, 50, 75, 100]

// 正在追踪哪一页；避免"首屏兜底"和 spa 派发的 nav 对同一页重复挂监听
let activePath = ""

const getUmami = (): Umami | undefined => {
  const u = (window as unknown as { umami?: Umami }).umami
  return u && typeof u.track === "function" ? u : undefined
}

const setup = () => {
  const marker = document.getElementById("read-depth")
  if (!marker) return
  const path = location.pathname
  if (activePath === path) return
  const article = document.querySelector<HTMLElement>("article.popover-hint")
  if (!article) return
  activePath = path

  const startedAt = Date.now()
  const sent = new Set<string>()
  const queue: Pending[] = []
  let maxDepth = 0
  let armedAt = startedAt + 3000
  let closed = false

  const secs = () => String(Math.min(3600, Math.round((Date.now() - startedAt) / 1000)))

  const depthNow = () => {
    const rect = article.getBoundingClientRect()
    const top = rect.top + window.scrollY
    const height = rect.height || 1
    const seen = window.scrollY + window.innerHeight - top
    return Math.max(0, Math.min(100, Math.round((seen / height) * 100)))
  }

  const flush = () => {
    const umami = getUmami()
    if (!umami) return false
    while (queue.length > 0) {
      const item = queue.shift()!
      try {
        umami.track("read", {
          depth: item.depth,
          secs: item.secs,
          exit: item.exit,
          px: item.px,
          vp: item.vp,
        })
      } catch (_) {
        // 打点失败不打扰读者
      }
    }
    return true
  }

  const emit = (depth: number, isExit: boolean) => {
    const key = `${depth}:${isExit ? 1 : 0}`
    if (sent.has(key)) return
    sent.add(key)
    // px/vp 一起带上：正文高度决定"100%"是不是天然成立的。一屏能看完的文章，
    // depth 必然是 100，只有 px > vp 时"到底"才说明读者真滚过。
    queue.push({
      depth: String(depth),
      secs: secs(),
      exit: isExit ? "1" : "0",
      px: String(Math.round(article.scrollHeight)),
      vp: String(window.innerHeight),
    })
    flush()
  }

  // umami 的脚本在 window.load 之后才注入，可能比这里晚；缺位时先入队，这里轮询补发
  const pump = window.setInterval(() => {
    if (closed || queue.length === 0) return
    if (flush() || Date.now() - startedAt > 60000) window.clearInterval(pump)
  }, 1000)

  // 只有真的滚动过才判比例。理由：位置推出来的比例在两种情况下会撒谎——
  // 浏览器恢复上次滚动位置（重载时已到底），以及正文尚未排版完（高度近 0，比例直接到 100）。
  // 2026-12-22 晚那四次"3 秒内 25/50/75/100 一起触发"就是这类，量出来正文其实有 3.6k–7.8k px。
  let scrolled = false
  const readPos = () => {
    maxDepth = Math.max(maxDepth, depthNow())
    if (!scrolled || Date.now() < armedAt) return
    for (const b of BUCKETS) {
      if (maxDepth >= b) emit(b, false)
    }
  }

  let raf = 0
  const onScroll = () => {
    scrolled = true
    if (raf) return
    raf = window.requestAnimationFrame(() => {
      raf = 0
      readPos()
    })
  }

  const arm = window.setTimeout(() => {
    armedAt = 0
    // 只更新基线，不发事件：等第一次真实滚动再判
    maxDepth = Math.max(maxDepth, depthNow())
  }, 3000)

  // 离场补发：记最大深度（按 10 取整），让"没滚动就走"的访问也留下一条 depth=0 的证据
  const onExit = () => {
    maxDepth = Math.max(maxDepth, depthNow())
    const bucket = Math.min(100, Math.round(maxDepth / 10) * 10)
    if (!sent.has(`${bucket}:1`)) emit(bucket, true)
  }
  const onVisibility = () => {
    if (document.visibilityState === "hidden") onExit()
  }

  window.addEventListener("scroll", onScroll, { passive: true })
  window.addEventListener("resize", onScroll, { passive: true })
  window.addEventListener("pagehide", onExit)
  document.addEventListener("visibilitychange", onVisibility)

  window.addCleanup(() => {
    closed = true
    window.clearInterval(pump)
    window.clearTimeout(arm)
    if (raf) window.cancelAnimationFrame(raf)
    window.removeEventListener("scroll", onScroll)
    window.removeEventListener("resize", onScroll)
    window.removeEventListener("pagehide", onExit)
    document.removeEventListener("visibilitychange", onVisibility)
    onExit()
    flush()
    activePath = ""
  })

  onScroll()
}

document.addEventListener("nav", setup)

// 首屏兜底：postscript 里 spa 可能在监听注册之前就已派发过 nav
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setup, { once: true })
} else {
  setup()
}
