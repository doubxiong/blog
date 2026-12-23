import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { getPosts } from "./postIndex"
import { LEGACY_TAGS, tagHref, visibleTags } from "./tagRegistry"

/**
 * 旧标签兼容页（2026-12-23 拆分与归并后由 LegacyTagPage 发射）。
 *
 * 这些标签已从新分类导航中退出，也不再写回文章 tags；为了不让旧链接 404，
 * 仍保留 /tags/<旧标签> 这一地址：归并过的给一句跳转，拆散的列出当年收的文章。
 */
const LegacyTagContent: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
  const slug = fileData.slug ?? ""
  if (!slug.startsWith("tags/")) return null

  const tag = decodeURIComponent(slug.slice("tags/".length))
  const info = LEGACY_TAGS[tag]
  if (!info) return null

  const memberSet = new Set(info.members)
  const posts = getPosts(allFiles).filter((p) => memberSet.has(p.slug))

  return (
    <div class="popover-hint legacy-tag">
      <div class="tag-intro">
        <div class="page-head">
          <h1>{tag}</h1>
        </div>
        {info.alias ? (
          <p class="tag-legacy-note">
            这个标签并入了
            <a class="internal" href={tagHref(info.alias)}>
              {info.alias}
            </a>
            。下面是从前归在这里的文章。
          </p>
        ) : (
          <p class="tag-legacy-note">这个标签已经拆进新的分类了。下面是从前归在这里的文章。</p>
        )}
      </div>
      <div class="page-listing">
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
      </div>
    </div>
  )
}

export default (() => LegacyTagContent) satisfies QuartzComponentConstructor
