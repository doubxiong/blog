import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { getPosts } from "./postIndex"
import { collectTags, tagHref } from "./tagRegistry"

const CategoryView: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
  if ((fileData.slug ?? "") !== "分类") return null

  const posts = getPosts(allFiles)
  const tags = collectTags(posts)

  return (
    <div class="cats">
      <div class="page-head">
        <h1>分类</h1>
      </div>
      <p class="cats-intro">一篇文章常常落在两三个标签里，不是非此即彼。</p>      <div class="cat-rows">
        {tags.map((t) => {
          return (
            <a class="cat-row" href={tagHref(t.tag)}>
              <span class="cat-name">{t.tag}</span>
              <span class="cat-desc">{t.desc}</span>
              <span class="cat-n">{t.count}篇</span>
              <span class="cat-arrow" aria-hidden="true">
                →
              </span>
            </a>
          )
        })}
      </div>
    </div>
  )
}

export default (() => CategoryView) satisfies QuartzComponentConstructor
