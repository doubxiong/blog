import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { getPosts, postsByYear } from "./postIndex"

// 关于页的「那些年写的年终总结」：只读「年终」标签，倒序
const YearEnd: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
  if ((fileData.slug ?? "") !== "about") return null

  const posts = getPosts(allFiles).filter((p) => p.tagList.includes("年终"))
  const groups = postsByYear(posts)

  return (
    <section class="year-end">
      <h2 class="ye-title">那些年写的年终总结</h2>
      {groups.map((g) => (
        <div class="ye-group">
          <span class="ye-year">{g.year}</span>
          <div class="ye-links">
            {g.items.map((p) => (
              <a class="ye-link" href={p.href}>
                {p.title}
              </a>
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}

export default (() => YearEnd) satisfies QuartzComponentConstructor
