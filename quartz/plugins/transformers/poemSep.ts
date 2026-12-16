import { QuartzTransformerPlugin } from "../types"
import { visit } from "unist-util-visit"
import { Root } from "hast"

/**
 * 2026-12-16：《鳃》正文里的四处 `---` 分隔线，在展示层渲染成居中的「·　·　·」。
 * 源稿保留 Markdown 的 ---，不改原文；只对这一个 slug 生效，其他页面样式不动。
 */
const POEM_SLUG = "刻舟/2026-10-14_鳃"

export const PoemSep: QuartzTransformerPlugin = () => {
  return {
    name: "PoemSep",
    htmlPlugins() {
      return [
        () => (tree: Root, file?: any) => {
          const slug = String(file?.data?.slug ?? "")
          if (slug !== POEM_SLUG) return
          visit(tree, "element", (node: any) => {
            if (node.tagName !== "hr") return
            node.tagName = "div"
            node.properties = { className: ["poem-sep"] }
            node.children = [{ type: "text", value: "·　·　·" }]
          })
        },
      ]
    },
  }
}
