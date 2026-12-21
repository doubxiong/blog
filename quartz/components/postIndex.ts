import { QuartzPluginData } from "../plugins/vfile"

export type Post = {
  slug: string
  href: string
  title: string
  year: string
  md: string
  dateText: string
  tagList: string[]
  source: string
  time: number
}

export function isPost(file: QuartzPluginData): boolean {
  const slug = file.slug ?? ""
  if (!slug.startsWith("刻舟/")) return false
  if (slug.endsWith("/index") || slug === "刻舟/index") return false
  return true
}

function toDate(file: QuartzPluginData): Date | null {
  const fm = (file.frontmatter ?? {}) as Record<string, unknown>
  const raw = fm.date ?? file.dates?.created
  if (!raw) return null
  const d = raw instanceof Date ? raw : new Date(String(raw))
  return Number.isNaN(d.getTime()) ? null : d
}

export function getPosts(allFiles: QuartzPluginData[]): Post[] {
  return allFiles
    .filter(isPost)
    .map((f) => {
      const d = toDate(f)
      const fm = (f.frontmatter ?? {}) as Record<string, unknown>
      const tags = Array.isArray(fm.tags) ? (fm.tags as string[]) : []
      const year = d ? String(d.getFullYear()) : ""
      const mm = d ? String(d.getMonth() + 1).padStart(2, "0") : ""
      const dd = d ? String(d.getDate()).padStart(2, "0") : ""
      return {
        slug: f.slug!,
        href: "/" + f.slug!,
        title: fm.title ? String(fm.title) : "",
        year,
        md: `${mm}.${dd}`,
        dateText: year ? `${year}.${mm}.${dd}` : "",
        tagList: tags,
        source: fm.source ? String(fm.source) : "",
        time: d ? d.getTime() : 0,
      }
    })
    .sort((a, b) => b.time - a.time)
}

export function postsByYear(posts: Post[]): { year: string; items: Post[] }[] {
  const order: string[] = []
  const map = new Map<string, Post[]>()
  for (const p of posts) {
    if (!map.has(p.year)) {
      map.set(p.year, [])
      order.push(p.year)
    }
    map.get(p.year)!.push(p)
  }
  return order.sort((a, b) => (a < b ? 1 : -1)).map((y) => ({ year: y, items: map.get(y)! }))
}

export const CATEGORIES = [
  // 2026-12-20：「自省」拆成 自我 / 少年 / 写作 / 工作
  "自我",
  "少年",
  "写作",
  "工作",
  "日常",
  "读书观影",
  "年终",
  "记人",
  "故乡",
  "短章",
  "现代诗",
  "寓言",
  "餐饮",
  // 2026-12-17 新增
  "消费主义",
  "送礼",
  "见闻",
  "记忆",
  // 2026-12-20 新增
  "死亡",
  "艺术",
  // 2026-12-21 新增
  "生病",
  "独居",
  "居家生活",
]

export function tagHref(tag: string): string {
  return "/tags/" + encodeURIComponent(tag)
}

export function findPost(
  posts: Post[],
  title: string,
  dateText?: string,
): Post | undefined {
  return posts.find((p) => p.title === title && (!dateText || p.dateText === dateText))
}
