import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { getPosts } from "./postIndex"
import { tagHref, visibleTags } from "./tagRegistry"

// 文章页标题下的「日期 · 公开来源 · 分类标签」
const ArticleMeta: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
  const slug = fileData.slug ?? ""
  if (!slug.startsWith("刻舟/") || slug.endsWith("/index")) return null

  const post = getPosts(allFiles).find((p) => p.slug === slug)
  if (!post) return null

  return (
    <p class="read-meta">
      <span class="rm-date">{post.dateText}</span>
      {post.source ? (
        <>
          <span class="rm-dot">·</span>
          <span class="rm-src">{post.source}</span>
        </>
      ) : null}
      {visibleTags(post.tagList).length ? (
        <>
          <span class="rm-dot">·</span>
          {visibleTags(post.tagList).map((t) => (
            <a class="rm-tag" href={tagHref(t)}>
              {t}
            </a>
          ))}
        </>
      ) : null}
    </p>
  )
}

export default (() => ArticleMeta) satisfies QuartzComponentConstructor
