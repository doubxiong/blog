import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { getPosts } from "./postIndex"

const PrevNext: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
  const slug = fileData.slug ?? ""
  if (!slug.startsWith("刻舟/") || slug.endsWith("/index")) return null

  const posts = getPosts(allFiles)
  const i = posts.findIndex((p) => p.slug === slug)
  if (i < 0) return null
  const newer = i > 0 ? posts[i - 1] : undefined
  const older = i < posts.length - 1 ? posts[i + 1] : undefined

  return (
    <nav class="prevnext" aria-label="上下篇">
      {older ? (
        <a class="pn pn-prev" href={older.href}>
          <span class="pn-k">上一篇</span>
          <span class="pn-t">{older.title}</span>
        </a>
      ) : (
        <span class="pn pn-empty" />
      )}
      {newer ? (
        <a class="pn pn-next" href={newer.href}>
          <span class="pn-k">下一篇</span>
          <span class="pn-t">{newer.title}</span>
        </a>
      ) : (
        <span class="pn pn-empty" />
      )}
    </nav>
  )
}

export default (() => PrevNext) satisfies QuartzComponentConstructor
