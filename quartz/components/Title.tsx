import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

// 文章页标题 / 关于页标题。列表与归档页的标题由各自组件渲染，这里返回空。
const Title: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const slug = fileData.slug ?? ""
  const fm = (fileData.frontmatter ?? {}) as Record<string, unknown>
  const title = fm.title ? String(fm.title) : ""

  if (slug === "about") {
    return (
      <div class="about-head">
        <h1>
          云秋雁<span class="about-en">Doub Vaelin</span>
        </h1>
      </div>
    )
  }

  if (!slug.startsWith("刻舟/") || slug.endsWith("/index")) return null
  return <h1 class="read-h1">{title}</h1>
}

export default (() => Title) satisfies QuartzComponentConstructor
