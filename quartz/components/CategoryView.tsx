import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { CATEGORIES, getPosts, tagHref } from "./postIndex"

const DESC: Record<string, string> = {
  // 2026-12-20：「自省」拆分（描述为草稿，可随时改词）
  自我: "当下的自我评估：平庸、想要什么、怕什么。",
  少年: "十几岁到大学那几年：看自己不顺眼，也看别人不顺眼。",
  写作: "想说点什么，以及为什么一直没动笔。",
  工作: "读书、考研、上班：下一步往哪走。",
  故乡: "屋后的树、老屋、田和路：长大以前那个地方。",
  日常: "某一天发生了什么。琐碎，但是真的。",
  年终: "年末的那篇长文。一年一次，写了十年。",
  读书观影: "看完一本书、一部电影、一场演出之后。",
  记人: "写某个具体的人，和与他相处的那段时间。",
  短章: "不成篇的短句，情绪比道理多。",
  现代诗: "分行写的。断句即呼吸，句读不收尾。",
  寓言: "借物说事，故事自己把话说完。",
  餐饮: "写吃。一顿饭、一家店、一次没吃到的羊排。",
  // 2026-12-17 新增
  消费主义: "买东西的时候，顺便想了想自己究竟买了些什么。",
  送礼: "关于挑礼物、送礼物，以及那些不大好意思明说的心意。",
  见闻: "出门走走，看看别处的人怎么过日子。",
  记忆: "过了许多年，还记得些什么。",
  // 2026-12-20 新增（描述是草稿，可随时改词）
  死亡: "写已经不在的人，也写自己怕不怕。",
  艺术: "看画、看展、做东西，顺带问一句这算不算艺术。",
  // 2026-12-21 新增
  生病: "身体出问题的时候。疼，检查，和疼过之后的日子。",
  独居: "一个人住。安静、自在，以及偶尔的孤立无援。",
  居家生活: "住处、物件，和把日子安顿下来的那些事。",
}

// 2026-12-17：新标签按要求指向各自的标签页 /tags/<name>；
// 其余既有分类仍走原来的 /全部文章#标签 锚点，不动。
const TAG_PAGE_CATS = new Set([
  "消费主义",
  "送礼",
  "见闻",
  "记忆",
  "死亡",
  "艺术",
  "自我",
  "少年",
  "写作",
  "工作",
  "生病",
  "独居",
  "居家生活",
])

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
          const href = TAG_PAGE_CATS.has(c) ? tagHref(c) : `${archive}#${encodeURIComponent(c)}`
          return (
            <a class="cat-row" href={href}>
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
