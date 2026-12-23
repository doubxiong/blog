import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { getPosts } from "./postIndex"
import { routesFor } from "./tagRegistry"

/**
 * 文章末尾的延伸阅读（2026-12-23）：按 tagRegistry 里人工编排的阅读路线，
 * 在正文之后、评论与页脚之前给一行「接着读」。路线最后一篇改为「从头读」。
 * 路线只有一篇公开时整块不显示；没有路线的文章不占位置。
 */
const ReadRoute: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
  const slug = fileData.slug ?? ""
  if (!slug.startsWith("刻舟/") || slug.endsWith("/index")) return null

  const routes = routesFor(slug)
  if (!routes.length) return null

  const posts = getPosts(allFiles)
  const bySlug = new Map(posts.map((p) => [p.slug, p]))

  const blocks = routes
    .map((route) => {
      const items = route.slugs
        .map((s) => bySlug.get(s))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
      if (items.length < 2) return null
      const i = items.findIndex((p) => p.slug === slug)
      if (i === -1) return null
      const isLast = i === items.length - 1
      const target = isLast ? items[0] : items[i + 1]
      return { title: route.title, label: isLast ? "从头读" : "接着读", target }
    })
    .filter((b): b is NonNullable<typeof b> => Boolean(b))

  if (!blocks.length) return null

  return (
    <div class="read-on">
      {blocks.map((b) => (
        <p class="ro-row">
          <span class="ro-title">{b.title}</span>
          <span class="ro-go">
            {b.label}
            <a class="ro-link" href={b.target.href}>
              《{b.target.title}》
            </a>
            <span class="ro-arw" aria-hidden="true">
              →
            </span>
          </span>
        </p>
      ))}
    </div>
  )
}

export default (() => ReadRoute) satisfies QuartzComponentConstructor
