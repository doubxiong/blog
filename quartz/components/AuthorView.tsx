import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

/**
 * 作者页（/author）头部：中文名 + 英文名两行。
 *
 * 2026-12-24 派工令：读者点「云秋雁」进来，先见到一个名字，再读到小传。
 * 页面只允许一个 H1，所以正文里不再出现任何可见标题；
 * 小传与诗都由 content/author.md 提供，组件只管署名这一块。
 */
const AuthorView: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  if ((fileData.slug ?? "") !== "author") return null

  return (
    <div class="author-head">
      <h1>云秋雁</h1>
      <p class="author-en">Doub Vaelin</p>
    </div>
  )
}

export default (() => AuthorView) satisfies QuartzComponentConstructor
