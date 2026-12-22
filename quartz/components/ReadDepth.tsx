import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
// @ts-ignore
import script from "./scripts/readdepth.inline"

// 文章页的阅读深度标记（2026-12-22）。
// 只渲染一个隐藏 div；内联脚本见到它才打点，所以非文章页不会产生任何事件。
// 事件与口径说明见 scripts/readdepth.inline.ts 顶部注释。
const ReadDepth: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const slug = fileData.slug ?? ""
  if (!slug.startsWith("刻舟/") || slug.endsWith("/index")) return null
  return <div id="read-depth" hidden data-slug={slug}></div>
}

ReadDepth.afterDOMLoaded = script

export default (() => ReadDepth) satisfies QuartzComponentConstructor
