import type { Post } from "./postIndex"

/**
 * 标签注册表 —— 全站标签定义的唯一维护来源（2026-12-23 三维重构）。
 *
 * 一个标签在这里声明一次：属于哪个维度（series 连着读 / topic 写什么 / form 怎么写）、
 * 组内顺序、页面文案，以及可选题记。分类页、全部文章筛选条、标签聚合页都读这一份。
 *
 * 文章 frontmatter 的 tags 仍按「系列、题材、文体」排列，文体恰好一种；
 * 系列与题材允许为空，不补「其他」「杂谈」之类的兜底标签。
 */

export type TagDimension = "series" | "topic" | "form"

export const DIMENSIONS: { key: TagDimension; label: string }[] = [
  { key: "series", label: "连着读" },
  { key: "topic", label: "写什么" },
  { key: "form", label: "怎么写" },
]

export type TagDef = {
  name: string
  dim: TagDimension
  order: number
  desc: string
}

/** 顺序即分类页与筛选条的呈现顺序，不按篇数排序。 */
export const TAGS: TagDef[] = [
  // 连着读：创作系列
  {
    name: "旧日回响",
    dim: "series",
    order: 1,
    desc: "当年写日记的时候，总觉得这一天没什么好写的。如今看来，意见很大。",
  },
  { name: "史书无载", dim: "series", order: 2, desc: "古人若有异议，欢迎来信指正。" },
  { name: "聊以成文", dim: "series", order: 3, desc: "当时没能说赢，回来又想了好几天。" },
  { name: "年终", dim: "series", order: 4, desc: "一年到头了，照例要写点东西。" },
  // 写什么：文章题材
  { name: "吃饭", dim: "topic", order: 1, desc: "桌上有些什么，跟谁一道吃的。" },
  { name: "花钱", dim: "topic", order: 2, desc: "买不买，值不值，买回来以后呢？" },
  { name: "上班", dim: "topic", order: 3, desc: "找工作，做工作，工作做完了还有多少工夫。" },
  { name: "闲暇", dim: "topic", order: 4, desc: "放了假，睡着了，或者终于有空去玩。" },
  { name: "相处", dim: "topic", order: 5, desc: "朋友、家人，和有过一面之缘的人。" },
  { name: "少年", dim: "topic", order: 6, desc: "在学校的日子，和急着想要长大的时候。" },
  { name: "故乡", dim: "topic", order: 7, desc: "屋后的树，回家的路。" },
  { name: "在路上", dim: "topic", order: 8, desc: "出门，住店，惦记着回去。" },
  { name: "读书观影", dim: "topic", order: 9, desc: "哪本书、哪部电影，让人想多说几句。" },
  { name: "写作", dim: "topic", order: 10, desc: "为什么写，写给谁看，还有那些没写下来的话。" },
  { name: "生老病死", dim: "topic", order: 11, desc: "身体有恙，日子有尽头。" },
  // 怎么写：文体，每篇恰好一种
  { name: "随笔", dim: "form", order: 1, desc: "从一件事说起。旧日记、书信和短章也收在这里。" },
  { name: "影评", dim: "form", order: 2, desc: "散场以后，接着聊电影。" },
  { name: "寓言", dim: "form", order: 3, desc: "有两条鱼，有两棵树，还有个裁缝。" },
  { name: "诗", dim: "form", order: 4, desc: "分行读。" },
]

export const TAG_BY_NAME: Record<string, TagDef> = Object.fromEntries(
  TAGS.map((t) => [t.name, t]),
)

/** 兼容旧引用：文案表由注册表派生，不再单独维护。 */
export const TAG_DESCRIPTIONS: Record<string, string> = Object.fromEntries(
  TAGS.map((t) => [t.name, t.desc]),
)

/**
 * 标签题记（可选）：登记了才在 /tags/<标签> 里显示，排在文章列表上方。
 * 只放正文句子，不加引号、署名、图标；每个元素是一段。
 */
export const TAG_EPIGRAPHS: Record<string, string[]> = {
  旧日回响: ["当年写日记的时候，总觉得这一天没什么好写的。", "如今看来，意见很大。"],
  史书无载: ["古书上有些事情，讲到一半便不讲了。", "余下的，姑且容我胡诌几句。"],
}

/**
 * 正文页与普通文章列表里不显示的标签（今天写的几乎都是随笔，写出来只是噪音）。
 * 只影响显示：分类页、聚合页、筛选与统计照常计入。
 */
export const HIDDEN_INLINE_TAGS = ["随笔"]

export function visibleTags(tags: string[]): string[] {
  return tags.filter((t) => t && !HIDDEN_INLINE_TAGS.includes(t.trim()))
}

export function tagDimension(tag: string): TagDimension | undefined {
  return TAG_BY_NAME[tag]?.dim
}

export function tagsInDimension(tagList: string[], dim: TagDimension): string[] {
  const defs = TAGS.filter((t) => t.dim === dim).sort((a, b) => a.order - b.order)
  return defs.filter((d) => tagList.includes(d.name)).map((d) => d.name)
}

/**
 * 旧标签兼容（2026-12-23 拆分与归并；2026-12-23 晚加系列改名）。
 * alias：明确同义、已归并／已更名的新标签；members：迁移前该标签下的公开文章（slug），
 * 由 LegacyTagPage 发射 /tags/<旧标签> 兼容页，不写回文章 tags，也不进新分类导航。
 * redirect：整名替换过的系列（成员一字未动），旧地址直接跳转到新地址，不再列一遍文章。
 */
export const LEGACY_TAGS: Record<
  string,
  { alias: string | null; members: string[]; redirect?: boolean }
> = {
  "朝花夕拾": { alias: "旧日回响", redirect: true, members: ["刻舟/2026-05-07_时差", "刻舟/2026-09-17_为醋包饺", "刻舟/2026-09-18_忆往昔峥嵘岁月稠", "刻舟/2026-09-19_在读", "刻舟/2026-09-21_趁热", "刻舟/2026-11-27_刻舟"] },
  "日常": { alias: null, members: ["刻舟/2014-02-11_初雪", "刻舟/2014-04-18_2014.4.18", "刻舟/2014-12-13_秋意浓", "刻舟/2015-06-10_听雨", "刻舟/2015-06-25_六月落幕", "刻舟/2015-07-01_七月流火-袖寒枕凉", "刻舟/2018-01-01_忙碌一天但又没做什么", "刻舟/2019-06-02_一些闲话／（存活确认）", "刻舟/2026-09-25_忽如远行客", "刻舟/2026-09-29_回去再洗", "刻舟/2026-09-29_插翅难飞", "刻舟/2026-09-29_空白的一页", "刻舟/2026-10-06_点名", "刻舟/2026-10-07_稍安勿躁", "刻舟/2026-10-08_舍不得", "刻舟/2026-10-08_食无求饱", "刻舟/2026-10-10_先下水", "刻舟/2026-12-15_不鼓不气", "刻舟/2026-12-17_一会儿"] },
  "记人": { alias: null, members: ["刻舟/2013-10-02_轨迹", "刻舟/2013-10-04_同学录", "刻舟/2015-06-10_听雨", "刻舟/2016-04-04_翻山越岭", "刻舟/2016-11-12_终不似，少年游", "刻舟/2021-11-21_蜀中来客", "刻舟/2026-08-02_我深怕自己并非美玉"] },
  "短章": { alias: null, members: ["刻舟/2013-10-01_海鱼鸟", "刻舟/2015-02-19_我突然开始疯狂想念~"] },
  "消费主义": { alias: "花钱", members: ["刻舟/2026-09-27_海市蜃楼", "刻舟/2026-10-11_十五块的平替"] },
  "记忆": { alias: null, members: ["刻舟/2026-09-29_空白的一页", "刻舟/2026-10-07_不如吃茶去"] },
  "餐饮": { alias: "吃饭", members: ["刻舟/2026-09-16_人生就是一场盛大的自助餐", "刻舟/2026-10-08_食无求饱"] },
  "现代诗": { alias: "诗", members: ["刻舟/2021-11-21_蜀中来客"] },
  "见闻": { alias: null, members: ["刻舟/2026-09-27_海市蜃楼"] },
  "艺术": { alias: null, members: ["刻舟/2026-10-04_必将腐朽"] },
  "送礼": { alias: null, members: ["刻舟/2026-10-11_十五块的平替"] },
  "生病": { alias: "生老病死", members: ["刻舟/2026-12-17_一会儿"] },
  "独居": { alias: null, members: ["刻舟/2026-12-17_一会儿"] },
  "居家生活": { alias: null, members: ["刻舟/2026-12-17_一会儿"] },
  "工作": { alias: "上班", members: ["刻舟/2026-09-20_最近在忙什么", "刻舟/2026-09-29_插翅难飞", "刻舟/2026-12-15_不鼓不气", "刻舟/2026-12-18_未竟"] },
  "死亡": { alias: "生老病死", members: ["刻舟/2026-09-22_当我们说不想死的时候我们在怕什么", "刻舟/2026-10-04_必将腐朽", "刻舟/2026-12-18_未竟"] },
}

/**
 * 人工阅读路线（作者编排，按 slug 关联，不做相似度推荐）。
 * 只登记已公开的文章；未公开的文章不写进这里，也不出现在任何公开产物中。
 */
export const READING_ROUTES: { title: string; slugs: string[] }[] = [
  {
    title: "七年以后，还是看不清许嵩的脸",
    slugs: ["刻舟/2019-06-02_一些闲话／（存活确认）", "刻舟/2026-11-27_刻舟", "刻舟/2026-10-06_点名"],
  },
  {
    title: "又到了吃饭的时候",
    slugs: [
      "刻舟/2026-09-16_人生就是一场盛大的自助餐",
      "刻舟/2026-10-08_食无求饱",
      "刻舟/2026-09-21_趁热",
    ],
  },
  {
    title: "别人跟我讲话的时候",
    slugs: [
      "刻舟/2026-08-02_我深怕自己并非美玉",
      "刻舟/2026-10-06_点名",
      "刻舟/2026-09-18_一般来讲",
    ],
  },
  {
    title: "回头去看那一天",
    slugs: ["刻舟/2026-09-17_为醋包饺", "刻舟/2026-09-18_忆往昔峥嵘岁月稠", "刻舟/2026-05-07_时差"],
  },
  {
    title: "病了以后，还有什么事想做",
    slugs: ["刻舟/2026-12-17_一会儿", "刻舟/2026-05-08_支线任务", "刻舟/2026-12-18_未竟"],
  },
]

/** 某篇文章所在的阅读路线（可能不止一条）。 */
export function routesFor(slug: string): { title: string; slugs: string[] }[] {
  return READING_ROUTES.filter((r) => r.slugs.includes(slug))
}

/** 标签页统一入口：/tags/<标签> */
export function tagHref(tag: string): string {
  return "/tags/" + encodeURIComponent(tag)
}

export type TagStat = {
  tag: string
  count: number
  desc: string
  dim: TagDimension
  order: number
}

const DIM_ORDER: TagDimension[] = ["series", "topic", "form"]

/** 从文章本身推导标签清单：出现过的才会列出，篇数实时统计；顺序按注册表。 */
export function collectTags(posts: Post[]): TagStat[] {
  const counts = new Map<string, number>()
  for (const p of posts) {
    for (const t of p.tagList) {
      const tag = t.trim()
      if (!tag) continue
      counts.set(tag, (counts.get(tag) ?? 0) + 1)
    }
  }

  const stats: TagStat[] = [...counts.entries()].map(([tag, count]) => {
    const def = TAG_BY_NAME[tag]
    return {
      tag,
      count,
      desc: def?.desc ?? "",
      dim: def?.dim ?? "topic",
      order: def?.order ?? 99,
    }
  })

  return stats.sort(
    (a, b) =>
      DIM_ORDER.indexOf(a.dim) - DIM_ORDER.indexOf(b.dim) ||
      a.order - b.order ||
      a.tag.localeCompare(b.tag, "zh"),
  )
}
