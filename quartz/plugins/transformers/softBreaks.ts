import { QuartzTransformerPlugin } from "../types"
import { visit } from "unist-util-visit"
import { Node } from "unist"

// HardLineBreaks 会把原文里的每个单换行都渲染成 <br>。
// 但旧文是「一行一句」的手写习惯，句子之间本就该连排；
// 这里只在展示层处理：如果断行前一个字符是句读标点（，。、；：！？…”』）》,.;:!?），
// 该断行合并成普通空格；诗歌行不以标点结尾，换行原样保留。
const SENTENCE_END = /[，。、；：！？…”』）》,.;:!?]$/

export const SoftBreaks: QuartzTransformerPlugin = () => {
  return {
    name: "SoftBreaks",
    markdownPlugins() {
      return [
        () => (tree: Node) => {
          visit(tree, "paragraph", (node: any) => {
            const kids: any[] = node.children ?? []
            for (let i = 0; i < kids.length; i++) {
              const child = kids[i]
              if (child.type !== "break") continue
              let prev = i - 1
              while (prev >= 0 && kids[prev].type !== "text") prev--
              if (prev < 0) continue
              const text = String(kids[prev].value ?? "").trimEnd()
              if (SENTENCE_END.test(text)) {
                kids[i] = { type: "text", value: " " }
              }
            }
          })
        },
      ]
    },
  }
}
