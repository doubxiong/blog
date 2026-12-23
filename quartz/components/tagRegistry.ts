import type { Post } from "./postIndex"

/**
 * 标签注册表：只登记「文案」与「顺序」，不登记标签本身。
 *
 * 规则（2026-12-21 重构）：
 * - 新增标签不需要改代码：文章 frontmatter 的 tags 里写上一个新词，
 *   它就会自动出现在分类页、全部文章筛选条，并指向 /tags/<标签>。
 * - 这里补一条描述，等于给它定文案，并在篇数相同时定它的先后；
 *   不补则排在已登记标签之后（按拼音）。
 * - 标签在正文里全部消失后，分类页与筛选条上自然不再出现，无需回来删代码。
 */
export const TAG_DESCRIPTIONS: Record<string, string> = {
  日常: "某一天发生了什么。琐碎，但是真的。",
  读书观影: "看完一本书、一部电影、一场演出之后。",
  记人: "写某个具体的人，和与他相处的那段时间。",
  少年: "十几岁到大学那几年：看自己不顺眼，也看别人不顺眼。",
  写作: "想说点什么，以及为什么一直没动笔。",
  工作: "读书、考研、上班：下一步往哪走。",
  年终: "年末的那篇长文。一年一次，写了十年。",
  故乡: "屋后的树、老屋、田和路：长大以前那个地方。",
  短章: "不成篇的短句，情绪比道理多。",
  现代诗: "分行写的。断句即呼吸，句读不收尾。",
  寓言: "借物说事，故事自己把话说完。",
  餐饮: "写吃。一顿饭、一家店、一次没吃到的羊排。",
  消费主义: "买东西的时候，顺便想了想自己究竟买了些什么。",
  送礼: "关于挑礼物、送礼物，以及那些不大好意思明说的心意。",
  见闻: "出门走走，看看别处的人怎么过日子。",
  记忆: "过了许多年，还记得些什么。",
  死亡: "写已经不在的人，也写自己怕不怕。",
  艺术: "看画、看展、做东西，顺带问一句这算不算艺术。",
  生病: "身体出问题的时候。疼，检查，和疼过之后的日子。",
  独居: "一个人住。安静、自在，以及偶尔的孤立无援。",
  居家生活: "住处、物件，和把日子安顿下来的那些事。",
  朝花夕拾: "当年写日记的时候，总觉得这一天没什么好写的。如今看来，意见很大。",
}

/**
 * 标签题记（可选）：登记了才在 /tags/<标签> 里显示，排在文章列表上方。
 * 只放正文句子，不加引号、署名、图标；每个元素是一段。
 */
export const TAG_EPIGRAPHS: Record<string, string[]> = {
  朝花夕拾: ["当年写日记的时候，总觉得这一天没什么好写的。", "如今看来，意见很大。"],
}

/** 标签页统一入口：/tags/<标签> */
export function tagHref(tag: string): string {
  return "/tags/" + encodeURIComponent(tag)
}

export type TagStat = {
  tag: string
  count: number
  desc: string
}

/** 从文章本身推导标签清单：出现过的才会列出，篇数实时统计。 */
export function collectTags(posts: Post[]): TagStat[] {
  const counts = new Map<string, number>()
  for (const p of posts) {
    for (const t of p.tagList) {
      const tag = t.trim()
      if (!tag) continue
      counts.set(tag, (counts.get(tag) ?? 0) + 1)
    }
  }

  const declared = Object.keys(TAG_DESCRIPTIONS)
  const rank = (tag: string) => {
    const i = declared.indexOf(tag)
    return i === -1 ? Number.MAX_SAFE_INTEGER : i
  }

  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count, desc: TAG_DESCRIPTIONS[tag] ?? "" }))
    .sort(
      (a, b) => b.count - a.count || rank(a.tag) - rank(b.tag) || a.tag.localeCompare(b.tag, "zh"),
    )
}
