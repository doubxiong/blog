import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { getPosts, postsByYear } from "./postIndex"

/**
 * 作者页的「行年」：历年的年终总结，倒序。
 *
 * 数据源与 /about 的 YearEnd 完全一致——都读「年终」标签，
 * 所以往后新写一篇年终总结，这里自动多一行，不用维护第二份清单。
 */
const AuthorYears: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
  if ((fileData.slug ?? "") !== "author") return null

  const posts = getPosts(allFiles).filter((p) => p.tagList.includes("年终"))
  if (posts.length === 0) return null
  const groups = postsByYear(posts)

  return (
    <section class="author-years">
      <h2 class="ay-title">行年</h2>
      <p class="ay-lede">历年来给自己写的几份交代。</p>
      <div class="ay-list">
        {groups.map((g) =>
          g.items.map((p, i) => (
            <a class="ay-row" href={p.href}>
              <span class="ay-year">{i === 0 ? g.year : ""}</span>
              <span class="ay-name">{p.title}</span>
            </a>
          )),
        )}
      </div>
    </section>
  )
}

export default (() => AuthorYears) satisfies QuartzComponentConstructor
