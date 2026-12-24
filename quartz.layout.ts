import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"

// 云秋雁 · 刻舟 —— 2026-12 整体改版（依据派工令 2/2 设计令）
//   · 全站单栏，页头为整宽细线一条：名字 + 朱印 + 英文名 + 四项导航 + 三个线描图标
//   · 首页首屏、精选、近几篇由 HomeView 用组件渲染（内容文件正文留空）
//   · 全部文章 / 分类 / 关于 同理，动态内容都在组件里，篇数不写死
//   · 文章页：返回/字号/随机 + 标题 + 日期来源标签 + 正文 + 评论 + 上下篇

const slugOf = (p: { fileData: { slug?: string } }) => p.fileData.slug ?? ""
const isArticle = (p: { fileData: { slug?: string } }) => {
  const s = slugOf(p)
  return s.startsWith("刻舟/") && !s.endsWith("/index")
}

export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [Component.Masthead({ tools: [Component.Search(), Component.Darkmode()] })],
  // 文章页的评论、上下篇，关于页的年终总结都在正文之后：afterBody 只在 SharedLayout 上生效
  afterBody: [
    // 延伸阅读（2026-12-23）：正文之后、评论与页脚之前，按人工阅读路线给一行「接着读」
    Component.ReadRoute(),
    Component.ConditionalRender({
      component: Component.YearEnd(),
      condition: (p) => slugOf(p) === "about",
    }),
    // 作者页（2026-12-24）：小传正文与诗在 content/author.md 里，
    // 正文之后接「行年」（与 /about 同一份年终数据）和「访客簿」（Artalk 独立线程）。
    Component.ConditionalRender({
      component: Component.AuthorYears(),
      condition: (p) => slugOf(p) === "author",
    }),
    Component.ConditionalRender({
      component: Component.Guestbook(),
      condition: (p) => slugOf(p) === "author",
    }),
    Component.ConditionalRender({ component: Component.Artalk(), condition: (p) => isArticle(p) }),
    Component.ConditionalRender({
      component: Component.PrevNext(),
      condition: (p) => isArticle(p),
    }),
    // 阅读深度埋点（2026-12-22）：只在文章页放标记，umami 里就有 read 事件可查
    Component.ConditionalRender({
      component: Component.ReadDepth(),
      condition: (p) => isArticle(p),
    }),
  ],
  footer: Component.SiteFooter(),
}

// 单篇文章
export const defaultContentPageLayout: PageLayout = {
  beforeBody: [
    Component.ConditionalRender({
      component: Component.HomeView(),
      condition: (p) => slugOf(p) === "index",
    }),
    Component.ConditionalRender({
      component: Component.ArchiveView(),
      condition: (p) => slugOf(p) === "全部文章",
    }),
    Component.ConditionalRender({
      component: Component.CategoryView(),
      condition: (p) => slugOf(p) === "分类",
    }),
    Component.ConditionalRender({
      component: Component.ReadTools(),
      condition: (p) => isArticle(p),
    }),
    // 作者小传的署名（云秋雁 / Doub Vaelin）：小传正文前只有这一块，不再另加可见标题
    Component.ConditionalRender({
      component: Component.AuthorView(),
      condition: (p) => slugOf(p) === "author",
    }),
    Component.ConditionalRender({
      component: Component.Title(),
      condition: (p) => isArticle(p) || slugOf(p) === "about",
    }),
    Component.ConditionalRender({
      component: Component.ArticleMeta(),
      condition: (p) => isArticle(p),
    }),
  ],
  left: [],
  right: [],
}

// 列表页（标签页 / 文件夹页）也走同一套页头
export const defaultListPageLayout: PageLayout = {
  beforeBody: [],
  left: [],
  right: [],
}
