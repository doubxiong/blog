import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { CATEGORIES, getPosts } from "./postIndex"

const DESC: Record<string, string> = {
  自省: "对着自己看：我是谁、我要成为什么、我哪里不对。",
  旧事: "故乡、家人、小时候，和回不去的那些日子。",
  日常: "某一天发生了什么。琐碎，但是真的。",
  年终: "年末的那篇长文。一年一次，写了十年。",
  读书观影: "看完一本书、一部电影、一场演出之后。",
  记人: "写某个具体的人，和与他相处的那段时间。",
  短章: "不成篇的短句，情绪比道理多。",
}

const CategoryView: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
  if ((fileData.slug ?? "") !== "分类") return null

  const posts = getPosts(allFiles)
  const archive = `/${encodeURI("全部文章")}`

  return (
    <div class="cats">
      <div class="page-head">
        <h1>分类</h1>
      </div>
      <p class="cats-intro">一篇文章常常落在两三个标签里，不是非此即彼。</p>      <div class="cat-rows">
        {CATEGORIES.map((c) => {
          const n = posts.filter((p) => p.tagList.includes(c)).length
          return (
            <a class="cat-row" href={`${archive}#${encodeURIComponent(c)}`}>
              <span class="cat-name">{c}</span>
              <span class="cat-desc">{DESC[c] ?? ""}</span>
              <span class="cat-n">{n}篇</span>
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
