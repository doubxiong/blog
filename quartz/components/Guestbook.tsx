import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

/**
 * 作者页（/author）的「访客簿」——2026-12-24 派工令。
 *
 * 数据落在已有的 Artalk 服务（comments.doub.cc.cd，跑在 mini），
 * 不另建账号系统，也不扩数据库：Artalk 的评论本来就有一列 link（个人主页），
 * 拿来当「你的博客地址」正好；留言线程用独立的 page_key=/author 隔离，
 * 以后改页面标题也不会把留言弄丢。
 *
 * 前端自己画表单和列表（Artalk 自带 UI 的字段和文案与这份设计对不上），
 * 走它的公开接口：
 *   GET  /api/v2/comments?site_name=&page_key=&limit=&offset=
 *   POST /api/v2/comments   {name,site_name,page_key,page_title,nick,email,link,content,rid,ua}
 *   POST /api/v2/captcha/verify {value}
 * 作者身份不对前端开放：只要服务端标记 is_verified（管理员）或给了 badge，就显示「作者」，
 * 访客把昵称写成「云秋雁」也拿不到这个标记。
 *
 * 邮箱：Artalk 要求 email 必填，但这份设计不收集邮箱。
 * 所以每个浏览器本地生成一个随机 id，拼成 g<12位>@guest.local 当身份键，
 * 界面上不出现、不校验、不显示。
 */

const SERVER = "https://comments.doub.cc.cd"
const SITE = "云秋雁"
const PAGE_KEY = "/author"
const PAGE_TITLE = "云秋雁小传"

const SCRIPT = `
(() => {
  const root = document.querySelector(".guestbook")
  if (!root || root.dataset.bound) return
  root.dataset.bound = "1"

  const SERVER = root.dataset.server
  const SITE = root.dataset.site
  const PAGE_KEY = root.dataset.pageKey
  const PAGE_TITLE = root.dataset.pageTitle
  const LIMIT = 10

  const form = root.querySelector(".gb-form")
  const nickEl = root.querySelector(".gb-nick")
  const linkEl = root.querySelector(".gb-link")
  const textEl = root.querySelector(".gb-text")
  const btn = root.querySelector(".gb-submit")
  const statusEl = root.querySelector(".gb-status")
  const listEl = root.querySelector(".gb-list")
  const moreBtn = root.querySelector(".gb-more")
  const replyBox = root.querySelector(".gb-replying")
  const replyWho = root.querySelector(".gb-reply-who")
  const cancelReply = root.querySelector(".gb-cancel-reply")
  const captchaBox = root.querySelector(".gb-captcha")
  const captchaImg = root.querySelector(".gb-captcha-img")
  const captchaInput = root.querySelector(".gb-captcha-value")
  const captchaRefresh = root.querySelector(".gb-captcha-refresh")

  const state = { rid: 0, offset: 0, rootsCount: 0, loading: false, busy: false, comments: [], captcha: "" }

  function setStatus(t) { statusEl.textContent = t || "" }

  function el(tag, cls, text) {
    const e = document.createElement(tag)
    if (cls) e.className = cls
    if (text != null) e.textContent = text
    return e
  }

  function guestEmail() {
    const key = "gb-guest-id"
    let v = null
    try { v = localStorage.getItem(key) } catch (e) {}
    if (!v || !/^[a-f0-9]{12}$/.test(v)) {
      v = ""
      for (let i = 0; i < 12; i++) v += "0123456789abcdef"[Math.floor(Math.random() * 16)]
      try { localStorage.setItem(key, v) } catch (e) {}
    }
    return "g" + v + "@guest.local"
  }

  function httpUrl(v) {
    if (!v) return ""
    try {
      const u = new URL(v)
      if (u.protocol === "http:" || u.protocol === "https:") return u.href
    } catch (e) {}
    return null
  }

  function fmtDate(s) {
    const d = String(s || "").split(" ")[0]
    return d ? d.replace(/-/g, ".") : ""
  }

  function nameNode(c) {
    const url = httpUrl(c.link)
    if (!url) return el("span", "gb-name", c.nick || "过客")
    const a = el("a", "gb-name gb-name-link", c.nick || "过客")
    a.href = url
    a.target = "_blank"
    a.rel = "ugc nofollow noopener noreferrer"
    a.appendChild(el("span", "gb-arrow", "↗"))
    return a
  }

  function itemNode(c) {
    const wrap = el("div", c.rid ? "gb-item gb-child" : "gb-item")
    wrap.dataset.id = String(c.id)
    const head = el("div", "gb-head")
    const who = el("span", "gb-who")
    who.appendChild(nameNode(c))
    const isAuthor = c.is_verified === true || !!c.badge_name
    if (isAuthor) who.appendChild(el("span", "gb-badge", c.badge_name || "作者"))
    head.appendChild(who)
    head.appendChild(el("time", "gb-date", fmtDate(c.date)))
    wrap.appendChild(head)
    const body = el("p", "gb-body")
    body.textContent = String(c.content || "")
    wrap.appendChild(body)
    const foot = el("div", "gb-foot")
    const rbtn = el("button", "gb-reply", "回复")
    rbtn.type = "button"
    rbtn.addEventListener("click", () => startReply(c))
    foot.appendChild(rbtn)
    wrap.appendChild(foot)
    wrap.appendChild(el("div", "gb-children"))
    return wrap
  }

  function rootIdOf(c, map) {
    let cur = c
    let guard = 0
    while (cur && cur.rid && map[cur.rid] && guard++ < 12) cur = map[cur.rid]
    return cur && !cur.rid ? cur.id : null
  }

  function render() {
    const map = {}
    state.comments.forEach((c) => { map[c.id] = c })
    const roots = []
    const kids = {}
    state.comments.forEach((c) => {
      if (!c.rid) { roots.push(c); return }
      const rid = rootIdOf(c, map)
      if (rid == null) { roots.push(c); return }
      ;(kids[rid] = kids[rid] || []).push(c)
    })
    listEl.textContent = ""
    roots.forEach((r) => {
      const node = itemNode(r)
      const slot = node.querySelector(".gb-children")
      ;(kids[r.id] || []).sort((a, b) => a.id - b.id).forEach((k) => slot.appendChild(itemNode(k)))
      listEl.appendChild(node)
    })
    moreBtn.hidden = roots.length >= state.rootsCount || state.rootsCount === 0
  }

  function merge(list) {
    const seen = {}
    state.comments.forEach((c) => { seen[c.id] = true })
    list.forEach((c) => { if (!seen[c.id]) { state.comments.push(c); seen[c.id] = true } })
  }

  async function load(mode) {
    if (state.loading) return
    state.loading = true
    if (mode === "reset") { state.offset = 0; state.comments = [] }
    try {
      const q = "?site_name=" + encodeURIComponent(SITE) +
        "&page_key=" + encodeURIComponent(PAGE_KEY) +
        "&limit=" + LIMIT + "&offset=" + state.offset
      const res = await fetch(SERVER + "/api/v2/comments" + q)
      if (!res.ok) throw new Error("load failed")
      const data = await res.json()
      state.rootsCount = Number(data.roots_count || 0)
      merge(Array.isArray(data.comments) ? data.comments : [])
      state.offset += LIMIT
      render()
    } catch (e) {
      // 列表拉不下来就静静停着，不喊「暂无评论」，也不假装有留言
    } finally {
      state.loading = false
    }
  }

  function startReply(c) {
    state.rid = c.id
    replyWho.textContent = "回复「" + (c.nick || "过客") + "」"
    replyBox.hidden = false
    textEl.focus()
  }

  function stopReply() {
    state.rid = 0
    replyBox.hidden = true
  }

  function showCaptcha(img) {
    state.captcha = img || ""
    if (img) {
      captchaImg.src = img
      captchaBox.hidden = false
      captchaInput.value = ""
      captchaInput.focus()
    } else {
      captchaBox.hidden = true
      captchaInput.value = ""
    }
  }

  async function verifyCaptcha() {
    const value = (captchaInput.value || "").trim()
    if (!value) return false
    try {
      const res = await fetch(SERVER + "/api/v2/captcha/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value: value }),
      })
      const data = await res.json()
      return !!(data && data.is_pass)
    } catch (e) {
      return false
    }
  }

  async function refreshCaptcha() {
    try {
      const res = await fetch(SERVER + "/api/v2/captcha")
      const data = await res.json()
      if (data && data.img_data) showCaptcha(data.img_data)
    } catch (e) {}
  }

  async function submitComment() {
    if (state.busy) return
    const content = (textEl.value || "").trim()
    const nick = (nickEl.value || "").trim().slice(0, 20) || "过客"
    const rawLink = (linkEl.value || "").trim()
    let link = ""
    if (rawLink) {
      link = httpUrl(rawLink)
      if (!link) { setStatus("主页地址要写成 http:// 或 https:// 开头。"); return }
    }
    if (!content) { setStatus("还没写。"); return }

    state.busy = true
    btn.disabled = true
    setStatus("")
    try {
      const res = await fetch(SERVER + "/api/v2/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: nick,
          site_name: SITE,
          page_key: PAGE_KEY,
          page_title: PAGE_TITLE,
          nick: nick,
          email: guestEmail(),
          link: link,
          content: content,
          rid: state.rid,
          ua: navigator.userAgent,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (data && data.need_captcha) {
        showCaptcha(data.img_data)
        setStatus("照图里的字填一下。")
        return
      }
      if (!res.ok || !data || !data.id) {
        setStatus((data && data.msg) || "没留上，再试一次。")
        return
      }
      textEl.value = ""
      stopReply()
      showCaptcha("")
      setStatus(data.is_pending ? "记下了，稍后可见。" : "记下了。")
      await load("reset")
    } catch (e) {
      setStatus("网络不太顺，再试一次。")
    } finally {
      state.busy = false
      btn.disabled = false
    }
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault()
    if (state.busy) return
    if (state.captcha) {
      const pass = await verifyCaptcha()
      if (!pass) {
        setStatus("不太对，再看一眼。")
        await refreshCaptcha()
        return
      }
      showCaptcha("")
    }
    await submitComment()
  })

  if (moreBtn) {
    moreBtn.addEventListener("click", () => { load("more") })
  }
  if (cancelReply) {
    cancelReply.addEventListener("click", () => { stopReply(); textEl.focus() })
  }
  if (captchaRefresh) {
    captchaRefresh.addEventListener("click", (e) => { e.preventDefault(); refreshCaptcha() })
  }

  load("reset")
})()
`

const Guestbook: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  if ((fileData.slug ?? "") !== "author") return null

  return (
    <section
      class="guestbook"
      data-server={SERVER}
      data-site={SITE}
      data-page-key={PAGE_KEY}
      data-page-title={PAGE_TITLE}
    >
      <h2 class="gb-title">访客簿</h2>
      <p class="gb-lede">倘若你也写些东西，烦请留个地址。</p>
      <p class="gb-lede">我去你那里逛逛。</p>

      <form class="gb-form" novalidate>
        <div class="gb-fields">
          <label class="gb-field">
            <span class="gb-label">称呼</span>
            <input class="gb-nick" name="nick" type="text" maxLength={20} autoComplete="nickname" placeholder="怎么称呼你" />
          </label>
          <label class="gb-field">
            <span class="gb-label">个人主页</span>
            <input
              class="gb-link"
              name="link"
              type="url"
              maxLength={200}
              inputMode="url"
              placeholder="你的博客或个人主页，选填"
            />
          </label>
        </div>
        <label class="gb-field gb-field-text">
          <span class="gb-label">留言</span>
          <textarea class="gb-text" name="content" rows={4} maxLength={1000} placeholder="有什么想说的？" />
        </label>

        <div class="gb-replying" hidden>
          <span class="gb-reply-who" />
          <button class="gb-cancel-reply" type="button">
            取消
          </button>
        </div>

        <div class="gb-captcha" hidden>
          <img class="gb-captcha-img" alt="验证码" />
          <input class="gb-captcha-value" type="text" maxLength={8} inputMode="text" placeholder="图里的字" />
          <button class="gb-captcha-refresh" type="button">
            换一张
          </button>
        </div>

        <div class="gb-actions">
          <button class="gb-submit" type="submit">
            留几句话
          </button>
        </div>

        <p class="gb-status" role="status" aria-live="polite" />

        <p class="gb-privacy">
          留言、称呼及自行填写的主页地址将公开展示。
          <a class="gb-privacy-link" href="/about">
            关于隐私与留痕
          </a>
        </p>
      </form>

      <div class="gb-list" />
      <div class="gb-more-wrap">
        <button class="gb-more" type="button" hidden>
          再看一些
        </button>
      </div>
    </section>
  )
}

Guestbook.afterDOMLoaded = SCRIPT

export default (() => Guestbook) satisfies QuartzComponentConstructor
